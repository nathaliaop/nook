"use client";

import { useSyncExternalStore } from "react";

/**
 * Device-local switch that pauses the background study time counter.
 * While paused, ActiveStudyTimeTracker records nothing. When resumed it behaves
 * exactly as before (waits for real interaction, idle and hidden-tab pauses).
 */
const STORAGE_KEY = "nook_study_time_paused";
const CHANGE_EVENT = "nook:study-time-paused";

export function isStudyTimePaused(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setStudyTimePaused(paused: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (paused) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode): still notify listeners for this session.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { paused } }));
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStudyTimePaused(): boolean {
  return useSyncExternalStore(subscribe, isStudyTimePaused, () => false);
}
