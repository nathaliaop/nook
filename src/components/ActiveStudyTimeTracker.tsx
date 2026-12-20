"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import { useStudyTimePaused } from "@/lib/study-time-pause";
import type { StudyTimeCategory } from "@/types/nook";

const TICK_MS = 5_000;
const FLUSH_THRESHOLD_SECONDS = 30;
const IDLE_LIMIT_MS = 120_000; // 2 minutes idle pause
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
 * When the Ask nook drawer is open on a page/state that counts toward study time,
 * active time is attributed to "ask" separately from the underlying activity.
 * On Study, only counts while an active card is on screen (not on empty caught-up screens).
 * On Lessons, only counts inside /lessons/[unitId] (not while browsing the /lessons index).
 * On Desk, only counts once the learner opens a story/video, starts a chat,
 * or begins writing/reviewing an essay (not while browsing shelves/pickers).
 * For Watch, listens to exact YouTube iframe play/pause state so long videos
 * count every playing second and stop immediately on pause or end.
 */
export function ActiveStudyTimeTracker() {
  const pathname = usePathname();
  const { hydrated, state, recordStudyTime, cloudUser, nowMs } = useNook();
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
  const timePaused = useStudyTimePaused() || devTimerActive;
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
  const prevCloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  const lastInteractionRef = useRef<number>(0);
  const watchPlayingRef = useRef<boolean>(false);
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
    }
  }, [cloudUser?.id]);

  useEffect(() => {
    recordRef.current = recordStudyTime;
  }, [recordStudyTime]);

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

  const flushPending = (options?: { allowPreDevFlush?: boolean }) => {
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
        recordRef.current(cat, secs, dateKey, ownerUserId, options);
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
      } else if (!playing && watchPlayingRef.current) {
        // Credit the playing slice (or the active Ask slice) while watchPlaying is still true
        creditSlice();
        watchPlayingRef.current = false;
        flushPendingRef.current();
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

    if (!category) return;

    // Credit the time since the last tick to the active category. Called by the interval and
    // right before any flush that ends a counting period so partial ticks are never dropped.
    const accrueElapsed = (t: number, requireVisible: boolean) => {
      const elapsedSec = Math.min(30, Math.max(0, (t - lastTickRef.current) / 1000));
      lastTickRef.current = t;

      if (requireVisible && document.visibilityState !== "visible") return;
      const activeCat = categoryRef.current;
      if (!activeCat || elapsedSec <= 0) return;

      const isPlayingVideo = activeCat === "watch" && watchPlayingRef.current;
      const isActivelyEngaged =
        lastInteractionRef.current > 0 &&
        t - lastInteractionRef.current <= IDLE_LIMIT_MS;

      if (!isPlayingVideo && !isActivelyEngaged) return;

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

    const markActive = () => {
      const t = Date.now();
      const wasIdle =
        !watchPlayingRef.current &&
        (lastInteractionRef.current === 0 ||
          t - lastInteractionRef.current > IDLE_LIMIT_MS);
      if (wasIdle) {
        // Start counting cleanly from the moment the learner actually engages
        lastTickRef.current = t;
      }
      lastInteractionRef.current = t;
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        // visibilityState is already "hidden" here, so credit the last visible slice explicitly
        accrueElapsed(Date.now(), false);
        flushPendingRef.current();
        lastInteractionRef.current = 0;
      } else {
        // Wait for real interaction (or active video playback) after returning
        lastInteractionRef.current = 0;
        lastTickRef.current = Date.now();
      }
    };

    const handlePageHide = () => {
      // Only credit when still visible: if visibilitychange(hidden) already fired, that handler
      // credited the last visible slice, and hidden background playback must not count.
      accrueElapsed(Date.now(), true);
      flushPendingRef.current();
      lastInteractionRef.current = 0;
      watchPlayingRef.current = false;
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
      accrueElapsed(Date.now(), true);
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
      // Every second buffered by this effect was accumulated while category !== null
      // (devTimerActive === false), so preserve it if teardown was triggered by Dev mode.
      flushPendingRef.current({ allowPreDevFlush: true });
    };
  }, [hydrated, category]);

  return null;
}
