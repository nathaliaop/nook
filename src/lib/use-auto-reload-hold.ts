"use client";

import { useEffect, useId } from "react";
import { setAutoReloadHold } from "@/lib/app-update";

/**
 * Blocks PWA auto-reload (see PwaRegistrar) while `active` is true, e.g. while a component
 * holds recorded audio, an in-flight AI grading request, or a playing video that exists only
 * in memory and would be lost by window.location.reload().
 */
export function useAutoReloadHold(active: boolean): void {
  const key = useId();
  useEffect(() => {
    setAutoReloadHold(key, active);
    return () => setAutoReloadHold(key, false);
  }, [key, active]);
}
