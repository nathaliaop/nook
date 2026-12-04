"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import type { StudyTimeCategory } from "@/types/nook";

const TICK_MS = 5_000;
const FLUSH_THRESHOLD_SECONDS = 30;
const IDLE_LIMIT_MS = 120_000; // 2 minutes idle pause
const WATCH_IDLE_LIMIT_MS = 300_000; // 5 minutes for passive video watching

function resolveCategory(
  pathname: string | null,
  tabParam: string | null
): StudyTimeCategory | null {
  if (!pathname) return null;
  if (
    pathname === "/" ||
    pathname === "/lessons" ||
    pathname.startsWith("/lessons/") ||
    pathname === "/weak-spots"
  ) {
    return "study";
  }
  if (pathname === "/chat") return "chat";
  if (pathname === "/essays") return "essay";
  if (pathname === "/desk") {
    if (tabParam === "watch") return "watch";
    if (tabParam === "chat") return "chat";
    if (tabParam === "essays") return "essay";
    return "read";
  }
  return null;
}

/**
 * Quiet background active-time tracker.
 * Counts active seconds across Study, Read, Watch, Chat, and Essays,
 * pausing automatically when the tab is hidden or the learner is idle.
 */
export function ActiveStudyTimeTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const { hydrated, recordStudyTime } = useNook();

  const category = resolveCategory(pathname, tabParam);
  const categoryRef = useRef<StudyTimeCategory | null>(category);
  const recordRef = useRef(recordStudyTime);
  const lastInteractionRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  const pendingRef = useRef<{ category: StudyTimeCategory | null; seconds: number }>({
    category: null,
    seconds: 0,
  });

  useEffect(() => {
    recordRef.current = recordStudyTime;
  }, [recordStudyTime]);

  useEffect(() => {
    if (!hydrated) return;

    const flushPending = () => {
      const pending = pendingRef.current;
      if (pending.category && pending.seconds >= 1) {
        const secs = Math.round(pending.seconds);
        const cat = pending.category;
        pendingRef.current = { category: categoryRef.current, seconds: 0 };
        recordRef.current(cat, secs);
      } else {
        pendingRef.current = { category: categoryRef.current, seconds: 0 };
      }
    };

    // Flush previous category before switching
    if (categoryRef.current !== category) {
      flushPending();
      categoryRef.current = category;
    }

    const now = Date.now();
    lastInteractionRef.current = now;
    lastTickRef.current = now;

    if (!category) return;

    const markActive = () => {
      lastInteractionRef.current = Date.now();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushPending();
      } else {
        const t = Date.now();
        lastInteractionRef.current = t;
        lastTickRef.current = t;
      }
    };

    const handlePageHide = () => {
      flushPending();
    };

    const activityEvents = [
      "pointerdown",
      "keydown",
      "touchstart",
      "scroll",
      "wheel",
      "focus",
    ] as const;

    for (const ev of activityEvents) {
      window.addEventListener(ev, markActive, { passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", handlePageHide);

    const timer = window.setInterval(() => {
      const t = Date.now();
      const elapsedSec = Math.min(30, (t - lastTickRef.current) / 1000);
      lastTickRef.current = t;

      if (document.visibilityState !== "visible") return;
      const activeCat = categoryRef.current;
      if (!activeCat) return;

      const idleLimit = activeCat === "watch" ? WATCH_IDLE_LIMIT_MS : IDLE_LIMIT_MS;
      if (t - lastInteractionRef.current > idleLimit) return;

      if (pendingRef.current.category !== activeCat) {
        flushPending();
        pendingRef.current = { category: activeCat, seconds: 0 };
      }
      pendingRef.current.seconds += elapsedSec;

      if (pendingRef.current.seconds >= FLUSH_THRESHOLD_SECONDS) {
        flushPending();
      }
    }, TICK_MS);

    return () => {
      window.clearInterval(timer);
      for (const ev of activityEvents) {
        window.removeEventListener(ev, markActive);
      }
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", handlePageHide);
      flushPending();
    };
  }, [hydrated, category]);

  return null;
}
