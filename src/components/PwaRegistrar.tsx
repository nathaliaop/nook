"use client";

import { useEffect } from "react";

const SW_UPDATE_THROTTLE_MS = 5 * 60 * 1000;

/**
 * Registers the lightweight offline Service Worker and passively checks for SW updates
 * on tab return without ever triggering automatic page reloads (for any account,
 * including admins). New deployments take effect naturally on the user's next manual
 * reload or fresh app launch.
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.NODE_ENV !== "production") return;

    let registration: ServiceWorkerRegistration | null = null;
    let lastSwUpdateCheck = 0;

    const warmOfflineShell = (reg: ServiceWorkerRegistration) => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      try {
        reg.active?.postMessage({ type: "WARM_OFFLINE_SHELL" });
      } catch {
        // Ignore SW messaging errors
      }
    };

    const register = () => {
      if (!("serviceWorker" in navigator)) return;
      void navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          registration = reg;
          lastSwUpdateCheck = Date.now();
          if (reg.active) {
            warmOfflineShell(reg);
          }
        })
        .catch(() => {
          // Ignore registration errors in private browsing or restricted WebViews
        });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (!registration) return;
      const now = Date.now();
      if (now - lastSwUpdateCheck < SW_UPDATE_THROTTLE_MS) return;
      lastSwUpdateCheck = now;
      void registration.update().catch(() => {
        // Ignore transient offline update check failures
      });
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }

    return () => {
      window.removeEventListener("load", register);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return null;
}
