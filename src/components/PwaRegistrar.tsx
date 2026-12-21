"use client";

import { useEffect } from "react";

const SW_UPDATE_THROTTLE_MS = 5 * 60 * 1000;

export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;

    let registration: ServiceWorkerRegistration | null = null;
    let lastUpdateCheck = 0;

    const warmOfflineShell = (reg: ServiceWorkerRegistration) => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      try {
        reg.active?.postMessage({ type: "WARM_OFFLINE_SHELL" });
      } catch {
        // Ignore SW messaging errors
      }
    };

    const register = () => {
      void navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          registration = reg;
          lastUpdateCheck = Date.now();
          if (reg.active) {
            warmOfflineShell(reg);
          }
        })
        .catch(() => {
          // Ignore registration errors in private browsing or restricted WebViews
        });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible" || !registration) return;
      const now = Date.now();
      if (now - lastUpdateCheck < SW_UPDATE_THROTTLE_MS) return;
      lastUpdateCheck = now;
      void registration.update().catch(() => {
        // Ignore transient offline update check failures
      });
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    if (document.readyState === "complete") {
      register();
      return () => {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    }

    window.addEventListener("load", register, { once: true });
    return () => {
      window.removeEventListener("load", register);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return null;
}
