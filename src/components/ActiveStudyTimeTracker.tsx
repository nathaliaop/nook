"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import { DEV_AWAY_TIMEOUT_SECONDS } from "@/lib/study-calendar";
import { useStudyTimePaused } from "@/lib/study-time-pause";
import type { StudyTimeCategory } from "@/types/nook";

const TICK_MS = 5_000;
const FLUSH_THRESHOLD_SECONDS = 30;
const IDLE_LIMIT_MS = 120_000; // 2 minutes idle pause
const DEV_AWAY_LIMIT_MS = DEV_AWAY_TIMEOUT_SECONDS * 1000;
const DEV_EXPIRY_CHECK_MS = 30_000;
const DEV_HEARTBEAT_THROTTLE_MS = 5_000;
const LESSON_PRACTICE_EVENT = "nook:lesson-practice";
const DESK_ACTIVITY_EVENT = "nook:desk-activity";
const STUDY_CARD_ACTIVE_EVENT = "nook:study-card-active";

export type DeskActivityCategory = "read" | "watch" | "chat" | "essay" | null;

export function dispatchLessonPracticeActive(active: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(LESSON_PRACTICE_EVENT, { detail: { active } }));
}

export function dispatchDeskActivity(category: DeskActivityCategory) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(DESK_ACTIVITY_EVENT, { detail: { category } }));
}

export function dispatchStudyCardActive(active: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STUDY_CARD_ACTIVE_EVENT, { detail: { active } }));
}

function isDevToggleEventTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("[data-dev-timer-toggle]"));
}

function resolveBaseCategory(
  pathname: string | null,
  dailyGoalDone: boolean,
  studyCardActive: boolean,
  lessonPracticeActive: boolean,
  deskActivity: DeskActivityCategory
): StudyTimeCategory | null {
  if (!pathname) return null;
  if (pathname === "/") {
    if (!studyCardActive) return null;
    return dailyGoalDone ? "extra_study" : "study";
  }
  if (pathname === "/weak-spots") return "weak_spots";
  if (pathname.startsWith("/lessons/")) {
    return lessonPracticeActive ? "lesson_practice" : "lesson_recap";
  }
  if (pathname === "/chat" || pathname === "/essays" || pathname === "/desk") {
    return deskActivity;
  }
  return null;
}

function resolveCategory(
  pathname: string | null,
  dailyGoalDone: boolean,
  studyCardActive: boolean,
  lessonPracticeActive: boolean,
  deskActivity: DeskActivityCategory,
  askOpen: boolean
): StudyTimeCategory | null {
  const baseCategory = resolveBaseCategory(
    pathname,
    dailyGoalDone,
    studyCardActive,
    lessonPracticeActive,
    deskActivity
  );
  if (!baseCategory) return null;
  if (askOpen) return "ask";
  return baseCategory;
}

/**
 * Quiet background active-time tracker.
 * Counts active seconds across Study, Extra study, Lessons (granularly stored as
 * lesson_recap, lesson_practice, and weak_spots), Read, Watch, Chat, Essays, and Ask nook,
 * waiting for real interaction before counting and pausing when idle or hidden.
 * Study time always takes priority over Dev time: when active studying begins,
 * an active Dev timer auto-pauses and auto-resumes once studying pauses.
 * While Dev time is running (not auto-paused), unconfirmed away stretches longer
 * than 60 minutes are discarded and Dev mode automatically turns off.
 */
export function ActiveStudyTimeTracker() {
  const pathname = usePathname();
  const {
    hydrated,
    cloudSyncReady,
    syncStatus,
    state,
    recordStudyTime,
    devAutoPaused,
    pauseDevTimerForStudy,
    resumeDevTimerFromStudy,
    heartbeatDevTimer,
    expireDevTimerIfStale,
    cloudUser,
    nowMs,
  } = useNook();
  const { askOpen } = useAsk();
  const [studyCardActive, setStudyCardActive] = useState(false);
  const [lessonPracticeActive, setLessonPracticeActive] = useState(false);
  const [deskActivity, setDeskActivity] = useState<DeskActivityCategory>(null);

  useEffect(() => {
    const onStudyCardActive = (event: Event) => {
      const active = Boolean(
        (event as CustomEvent<{ active?: boolean }>).detail?.active
      );
      setStudyCardActive(active);
    };
    const onLessonPractice = (event: Event) => {
      const active = Boolean(
        (event as CustomEvent<{ active?: boolean }>).detail?.active
      );
      setLessonPracticeActive(active);
    };
    const onDeskActivity = (event: Event) => {
      const next = (event as CustomEvent<{ category?: DeskActivityCategory }>).detail?.category ?? null;
      setDeskActivity(next);
    };
    window.addEventListener(STUDY_CARD_ACTIVE_EVENT, onStudyCardActive);
    window.addEventListener(LESSON_PRACTICE_EVENT, onLessonPractice);
    window.addEventListener(DESK_ACTIVITY_EVENT, onDeskActivity);
    return () => {
      window.removeEventListener(STUDY_CARD_ACTIVE_EVENT, onStudyCardActive);
      window.removeEventListener(LESSON_PRACTICE_EVENT, onLessonPractice);
      window.removeEventListener(DESK_ACTIVITY_EVENT, onDeskActivity);
    };
  }, []);

  const todayKey = resolveEffectiveStudyDate(state.dailyEffort, new Date(nowMs));
  const dailyGoalDone =
    state.dailyEffort.studyDate === todayKey && state.dailyEffort.dailyStageAwarded;

  const devTimerActive = Boolean(state.settings.devTimerStartedAt);
  const timePaused = useStudyTimePaused();
  const category = timePaused
    ? null
    : resolveCategory(
        pathname,
        dailyGoalDone,
        studyCardActive,
        lessonPracticeActive,
        deskActivity,
        askOpen
      );
  const categoryRef = useRef<StudyTimeCategory | null>(category);
  const dailyEffortRef = useRef(state.dailyEffort);
  const recordRef = useRef(recordStudyTime);
  const devAutoPausedRef = useRef(devAutoPaused);
  const pauseDevRef = useRef(pauseDevTimerForStudy);
  const resumeDevRef = useRef(resumeDevTimerFromStudy);
  const heartbeatDevRef = useRef(heartbeatDevTimer);
  const expireDevRef = useRef(expireDevTimerIfStale);
  const prevCloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  const cloudSyncReadyRef = useRef<boolean>(cloudSyncReady);
  const lastInteractionRef = useRef<number>(0);
  const watchPlayingRef = useRef<boolean>(false);
  const studyEngagedRef = useRef<boolean>(false);
  const lastDevHeartbeatCheckRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  // Set by the main counting effect so the Watch playback listener can credit partial slices.
  const accrueElapsedRef = useRef<((t: number, requireVisible: boolean) => void) | null>(null);
  const pendingRef = useRef<{
    category: StudyTimeCategory | null;
    seconds: number;
    studyDate: string;
    userId: string | null;
  }>({
    category: null,
    seconds: 0,
    studyDate: todayKey,
    userId: cloudUser?.id ?? null,
  });

  useEffect(() => {
    const nextUserId = cloudUser?.id ?? null;
    const prevUserId = prevCloudUserIdRef.current;
    prevCloudUserIdRef.current = nextUserId;
    if (prevUserId !== nextUserId) {
      pendingRef.current = {
        category: categoryRef.current,
        seconds: 0,
        studyDate: resolveEffectiveStudyDate(dailyEffortRef.current, new Date()),
        userId: nextUserId,
      };
      lastInteractionRef.current = 0;
      lastTickRef.current = Date.now();
      watchPlayingRef.current = false;
      studyEngagedRef.current = false;
      lastDevHeartbeatCheckRef.current = 0;
    }
  }, [cloudUser?.id]);

  useEffect(() => {
    recordRef.current = recordStudyTime;
    devAutoPausedRef.current = devAutoPaused;
    pauseDevRef.current = pauseDevTimerForStudy;
    resumeDevRef.current = resumeDevTimerFromStudy;
    heartbeatDevRef.current = heartbeatDevTimer;
    expireDevRef.current = expireDevTimerIfStale;
    cloudSyncReadyRef.current = cloudSyncReady;
  }, [
    recordStudyTime,
    devAutoPaused,
    pauseDevTimerForStudy,
    resumeDevTimerFromStudy,
    heartbeatDevTimer,
    expireDevTimerIfStale,
    cloudSyncReady,
  ]);

  useEffect(() => {
    dailyEffortRef.current = state.dailyEffort;
  }, [state.dailyEffort]);

  // Clear watchPlaying only when leaving routes that can host a Watch player (not when opening Ask drawer)
  useEffect(() => {
    const canHostWatch =
      pathname === "/desk" || pathname === "/chat" || pathname === "/essays";
    if (!canHostWatch) {
      watchPlayingRef.current = false;
    }
  }, [pathname]);

  const flushPending = () => {
    const pending = pendingRef.current;
    const nextDate = resolveEffectiveStudyDate(dailyEffortRef.current, new Date());
    const ownerUserId = pending.userId;
    const activeUserId = prevCloudUserIdRef.current;
    if (pending.category && pending.seconds >= 1) {
      const secs = Math.round(pending.seconds);
      const cat = pending.category;
      const dateKey = pending.studyDate || nextDate;
      pendingRef.current = {
        category: categoryRef.current,
        seconds: 0,
        studyDate: nextDate,
        userId: activeUserId,
      };
      if (ownerUserId === activeUserId) {
        recordRef.current(cat, secs, dateKey, ownerUserId);
      }
    } else {
      pendingRef.current = {
        category: categoryRef.current,
        seconds: 0,
        studyDate: nextDate,
        userId: activeUserId,
      };
    }
  };
  const flushPendingRef = useRef(flushPending);
  useEffect(() => {
    flushPendingRef.current = flushPending;
  });

  // Listen to YouTube playback state for the lifetime of the tracker so toggling Ask drawer
  // or pausing study time does not drop active playback state.
  useEffect(() => {
    const handleWatchPlayback = (event: Event) => {
      const playing = Boolean(
        (event as CustomEvent<{ playing?: boolean }>).detail?.playing
      );
      const t = Date.now();
      const creditSlice = () => {
        if (accrueElapsedRef.current) {
          accrueElapsedRef.current(t, true);
        } else {
          lastTickRef.current = t;
        }
      };
      if (playing && !watchPlayingRef.current) {
        // Credit any engaged time before playback started, then count from now
        creditSlice();
        watchPlayingRef.current = true;
        if (categoryRef.current === "watch" && document.visibilityState === "visible") {
          studyEngagedRef.current = true;
          pauseDevRef.current(prevCloudUserIdRef.current);
        }
      } else if (!playing && watchPlayingRef.current) {
        const prevTick = lastTickRef.current;
        const tickGapMs = prevTick > 0 ? t - prevTick : 0;
        if (tickGapMs > DEV_AWAY_LIMIT_MS) {
          // Device slept > 60m during playback: never credit fake sleep seconds or refresh Dev.
          watchPlayingRef.current = false;
          lastTickRef.current = t;
          if (studyEngagedRef.current) {
            studyEngagedRef.current = false;
            expireDevRef.current(prevCloudUserIdRef.current, {
              force: true,
              awayStartedAtMs: prevTick,
            });
          }
          flushPendingRef.current();
          return;
        }
        // Credit the playing slice (or the active Ask slice) while watchPlaying is still true
        creditSlice();
        watchPlayingRef.current = false;
        flushPendingRef.current();
        const stillInteracting =
          categoryRef.current !== null &&
          document.visibilityState === "visible" &&
          lastInteractionRef.current > 0 &&
          t - lastInteractionRef.current <= IDLE_LIMIT_MS;
        if (!stillInteracting && studyEngagedRef.current) {
          lastInteractionRef.current = 0;
          studyEngagedRef.current = false;
          resumeDevRef.current(prevCloudUserIdRef.current);
        }
      }
    };
    window.addEventListener("nook:watch-playback", handleWatchPlayback);
    return () => {
      window.removeEventListener("nook:watch-playback", handleWatchPlayback);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const prevCategory = categoryRef.current;
    const isSeamlessTransition =
      (prevCategory === "study" && category === "extra_study") ||
      (prevCategory === "extra_study" && category === "study") ||
      (prevCategory === "lesson_recap" && category === "lesson_practice") ||
      (prevCategory === "lesson_practice" && category === "lesson_recap") ||
      (prevCategory !== null && category === "ask") ||
      (prevCategory === "ask" && category !== null);

    // Flush previous category before switching
    if (prevCategory !== category) {
      flushPendingRef.current();
      categoryRef.current = category;
    }

    const now = Date.now();
    // Preserve active session seamlessly when crossing between Study and Extra study
    // (either direction, e.g. goal reached, midnight rollover, or undoing the goal rep)
    // or toggling between a lesson recap and its practice deck; otherwise wait for
    // real interaction before counting on a new route.
    if (!isSeamlessTransition) {
      lastInteractionRef.current = 0;
    }
    lastTickRef.current = now;

    const resumeDevIfIdle = () => {
      if (studyEngagedRef.current) {
        studyEngagedRef.current = false;
        resumeDevRef.current(prevCloudUserIdRef.current);
      }
    };

    if (!category) {
      resumeDevIfIdle();
      return;
    }

    if (category === "watch" && watchPlayingRef.current && document.visibilityState === "visible") {
      studyEngagedRef.current = true;
      pauseDevRef.current(prevCloudUserIdRef.current);
    } else if (!isSeamlessTransition) {
      resumeDevIfIdle();
    }

    // Credit the time since the last tick to the active category. Called by the interval and
    // right before any flush that ends a counting period so partial ticks are never dropped.
    const accrueElapsed = (t: number, requireVisible: boolean, reengageWatch = false) => {
      if (requireVisible && document.visibilityState !== "visible") return;
      const prevLastTick = lastTickRef.current;
      const rawGapMs = prevLastTick > 0 ? t - prevLastTick : 0;
      const elapsedSec = Math.min(30, Math.max(0, rawGapMs / 1000));
      lastTickRef.current = t;

      // OS sleep/suspend > 60m during any study/watch/ask session: never log fake sleep seconds
      // and force-expire any Dev timer that predated the sleep stretch.
      if (rawGapMs > DEV_AWAY_LIMIT_MS) {
        if (studyEngagedRef.current) {
          studyEngagedRef.current = false;
          const awayStartedAtMs =
            categoryRef.current === "watch" && watchPlayingRef.current
              ? prevLastTick
              : lastInteractionRef.current > 0
                ? lastInteractionRef.current + IDLE_LIMIT_MS
                : prevLastTick;
          expireDevRef.current(prevCloudUserIdRef.current, {
            force: true,
            awayStartedAtMs,
          });
        }
        watchPlayingRef.current = false;
        flushPendingRef.current();
        return;
      }

      const activeCat = categoryRef.current;
      if (!activeCat || elapsedSec <= 0) return;

      const isPlayingVideo = activeCat === "watch" && watchPlayingRef.current;
      const isActivelyEngaged =
        lastInteractionRef.current > 0 &&
        t - lastInteractionRef.current <= IDLE_LIMIT_MS;

      if (!isPlayingVideo && !isActivelyEngaged) {
        if (studyEngagedRef.current) {
          studyEngagedRef.current = false;
          const awayMs =
            lastInteractionRef.current > 0
              ? t - (lastInteractionRef.current + IDLE_LIMIT_MS)
              : prevLastTick > 0
                ? t - prevLastTick
                : 0;
          if (awayMs > DEV_AWAY_LIMIT_MS) {
            const awayStartedAtMs =
              lastInteractionRef.current > 0
                ? lastInteractionRef.current + IDLE_LIMIT_MS
                : prevLastTick;
            expireDevRef.current(prevCloudUserIdRef.current, {
              force: true,
              awayStartedAtMs,
            });
            flushPendingRef.current();
          } else {
            flushPendingRef.current();
            resumeDevRef.current(prevCloudUserIdRef.current);
          }
        }
        return;
      }

      if (
        reengageWatch &&
        isPlayingVideo &&
        !studyEngagedRef.current &&
        document.visibilityState === "visible"
      ) {
        studyEngagedRef.current = true;
        pauseDevRef.current(prevCloudUserIdRef.current);
      }

      const currentDate = resolveEffectiveStudyDate(dailyEffortRef.current, new Date(t));
      const effectiveCat: StudyTimeCategory =
        activeCat === "extra_study" &&
        !(
          dailyEffortRef.current.studyDate === currentDate &&
          dailyEffortRef.current.dailyStageAwarded
        )
          ? "study"
          : activeCat;
      const activeUserId = prevCloudUserIdRef.current;
      if (
        pendingRef.current.category !== effectiveCat ||
        pendingRef.current.studyDate !== currentDate ||
        pendingRef.current.userId !== activeUserId
      ) {
        flushPendingRef.current();
        pendingRef.current = {
          category: effectiveCat,
          seconds: 0,
          studyDate: currentDate,
          userId: activeUserId,
        };
      }
      pendingRef.current.seconds += elapsedSec;
    };
    accrueElapsedRef.current = accrueElapsed;

    const markActive = (ev: Event) => {
      if (isDevToggleEventTarget(ev.target)) return;
      const t = Date.now();
      const isPlayingWatch = categoryRef.current === "watch" && watchPlayingRef.current;
      const prevTick = lastTickRef.current;
      const tickSleepExceeded = prevTick > 0 && t - prevTick > DEV_AWAY_LIMIT_MS;
      const interactionSleepExceeded =
        !isPlayingWatch &&
        lastInteractionRef.current > 0 &&
        t - (lastInteractionRef.current + IDLE_LIMIT_MS) > DEV_AWAY_LIMIT_MS;
      const wasAsleepBeyondDevAway =
        studyEngagedRef.current && (tickSleepExceeded || interactionSleepExceeded);
      if (wasAsleepBeyondDevAway) {
        const awayStartedAtMs = isPlayingWatch
          ? prevTick
          : interactionSleepExceeded
            ? lastInteractionRef.current + IDLE_LIMIT_MS
            : prevTick;
        expireDevRef.current(prevCloudUserIdRef.current, {
          force: true,
          awayStartedAtMs,
        });
      }
      if (tickSleepExceeded) {
        watchPlayingRef.current = false;
      }
      const wasIdle =
        tickSleepExceeded ||
        wasAsleepBeyondDevAway ||
        (!isPlayingWatch &&
          (lastInteractionRef.current === 0 ||
            t - lastInteractionRef.current > IDLE_LIMIT_MS));
      if (wasIdle) {
        // Start counting cleanly from the moment the learner actually engages
        lastTickRef.current = t;
      }
      lastInteractionRef.current = t;
      studyEngagedRef.current = true;
      pauseDevRef.current(prevCloudUserIdRef.current);
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        // visibilityState is already "hidden" here, so credit the last visible slice explicitly
        accrueElapsed(Date.now(), false);
        flushPendingRef.current();
        lastInteractionRef.current = 0;
        resumeDevIfIdle();
      } else {
        // Wait for real interaction (or active video playback) after returning
        const now = Date.now();
        const prevTick = lastTickRef.current;
        if (prevTick > 0 && now - prevTick > DEV_AWAY_LIMIT_MS) {
          watchPlayingRef.current = false;
        }
        lastInteractionRef.current = 0;
        lastTickRef.current = now;
        if (categoryRef.current === "watch" && watchPlayingRef.current) {
          studyEngagedRef.current = true;
          pauseDevRef.current(prevCloudUserIdRef.current);
        }
      }
    };

    const handlePageHide = () => {
      // Only credit when still visible: if visibilitychange(hidden) already fired, that handler
      // credited the last visible slice, and hidden background playback must not count.
      accrueElapsed(Date.now(), true);
      flushPendingRef.current();
      lastInteractionRef.current = 0;
      watchPlayingRef.current = false;
      resumeDevIfIdle();
    };

    const activityEvents = [
      "pointerdown",
      "keydown",
      "touchstart",
      "scroll",
      "wheel",
    ] as const;

    for (const ev of activityEvents) {
      window.addEventListener(ev, markActive, { passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", handlePageHide, { capture: true });

    const timer = window.setInterval(() => {
      accrueElapsed(Date.now(), true, true);
      if (pendingRef.current.seconds >= FLUSH_THRESHOLD_SECONDS) {
        flushPendingRef.current();
      }
    }, TICK_MS);

    return () => {
      window.clearInterval(timer);
      for (const ev of activityEvents) {
        window.removeEventListener(ev, markActive);
      }
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", handlePageHide, { capture: true });
      // categoryRef still holds the outgoing category here (the next effect body updates it),
      // so credit the partial slice since the last tick before flushing.
      accrueElapsed(Date.now(), true);
      if (accrueElapsedRef.current === accrueElapsed) {
        accrueElapsedRef.current = null;
      }
      flushPendingRef.current();
    };
  }, [hydrated, category]);

  // Monitor active Dev timer: enforce 60-minute away discard + auto-off,
  // auto-pause if turned on while actively studying, and bank confirmed Dev time on non-study interactions.
  useEffect(() => {
    if (!hydrated || !devTimerActive) return;

    const isStudyCurrentlyEngaged = () => {
      if (!studyEngagedRef.current) return false;
      const now = Date.now();
      const watchLive =
        categoryRef.current === "watch" &&
        watchPlayingRef.current &&
        lastTickRef.current > 0 &&
        now - lastTickRef.current <= DEV_AWAY_LIMIT_MS;
      const interactionLive =
        lastInteractionRef.current > 0 &&
        now - lastInteractionRef.current <= IDLE_LIMIT_MS;
      return watchLive || interactionLive;
    };

    const checkExpiry = () => {
      if (document.visibilityState !== "visible") return;
      if (prevCloudUserIdRef.current && !cloudSyncReadyRef.current) return;
      if (!devAutoPausedRef.current && !isStudyCurrentlyEngaged()) {
        expireDevRef.current(prevCloudUserIdRef.current);
      }
    };

    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const uid = prevCloudUserIdRef.current;
      if (isStudyCurrentlyEngaged()) {
        pauseDevRef.current(uid);
      } else if (devAutoPausedRef.current) {
        // Study engagement already lapsed (idle > 2m or OS sleep > 60m) before the 5s tick:
        // never strand devAutoPaused or buffered pending Study seconds.
        const now = Date.now();
        const prevTick = lastTickRef.current;
        const tickGapMs = prevTick > 0 ? now - prevTick : 0;
        const interactionAwayMs =
          lastInteractionRef.current > 0
            ? now - (lastInteractionRef.current + IDLE_LIMIT_MS)
            : tickGapMs;
        studyEngagedRef.current = false;
        if (tickGapMs > DEV_AWAY_LIMIT_MS) {
          watchPlayingRef.current = false;
        }
        if (tickGapMs > DEV_AWAY_LIMIT_MS || interactionAwayMs > DEV_AWAY_LIMIT_MS) {
          expireDevRef.current(uid, { force: true });
          flushPendingRef.current();
        } else {
          flushPendingRef.current();
          resumeDevRef.current(uid);
        }
      } else {
        const wasStudyEngaged = studyEngagedRef.current;
        if (wasStudyEngaged) {
          studyEngagedRef.current = false;
          if (lastTickRef.current > 0 && Date.now() - lastTickRef.current > DEV_AWAY_LIMIT_MS) {
            watchPlayingRef.current = false;
          }
        }
        checkExpiry();
        if (wasStudyEngaged) {
          flushPendingRef.current();
        }
      }
    });

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        checkExpiry();
      }
    };

    const onFocus = () => {
      checkExpiry();
    };

    const onDevActivity = (ev: Event) => {
      if (isDevToggleEventTarget(ev.target)) return;
      if (prevCloudUserIdRef.current && !cloudSyncReadyRef.current) return;
      if (categoryRef.current !== null || studyEngagedRef.current || devAutoPausedRef.current) {
        return;
      }
      const now = Date.now();
      if (now - lastDevHeartbeatCheckRef.current < DEV_HEARTBEAT_THROTTLE_MS) return;
      lastDevHeartbeatCheckRef.current = now;
      heartbeatDevRef.current(prevCloudUserIdRef.current);
    };

    const activityEvents = [
      "pointerdown",
      "keydown",
      "touchstart",
      "scroll",
      "wheel",
    ] as const;

    for (const ev of activityEvents) {
      window.addEventListener(ev, onDevActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);

    const expiryTimer = window.setInterval(checkExpiry, DEV_EXPIRY_CHECK_MS);

    return () => {
      cancelled = true;
      window.clearInterval(expiryTimer);
      for (const ev of activityEvents) {
        window.removeEventListener(ev, onDevActivity);
      }
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, [hydrated, cloudSyncReady, devTimerActive, syncStatus]);

  return null;
}
