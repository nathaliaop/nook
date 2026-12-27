"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import {
  VERSION_CHECK_THROTTLE_MS,
  clearStaleAutoReloadGuard,
  fetchServerBuildId,
  getClientBuildId,
  hasAttemptedReloadForBuild,
  hasAutoReloadHolds,
  isNewerBuildAvailable,
  isSafeToAutoReload,
  markAutoReloadAttempted,
} from "@/lib/app-update";
import { isVoiceRecordingActive } from "@/lib/audio/recorder";

const SW_UPDATE_THROTTLE_MS = 5 * 60 * 1000;

export function PwaRegistrar() {
  const pathname = usePathname();
  const { isAdmin } = useNook();
  const { loading: askThreadLoading, hasAnyInFlight: askAnyInFlight } = useAsk();
  const askLoading = askThreadLoading || askAnyInFlight;
  const isAdminRef = useRef(isAdmin);
  const askLoadingRef = useRef(askLoading);
  const pendingBuildIdRef = useRef<string | null>(null);
  const prevPathnameRef = useRef<string | null>(pathname);

  useEffect(() => {
    isAdminRef.current = isAdmin;
    if (!isAdmin) {
      pendingBuildIdRef.current = null;
    }
  }, [isAdmin]);

  useEffect(() => {
    askLoadingRef.current = askLoading;
  }, [askLoading]);

  const tryApplyPendingUpdate = () => {
    if (!isAdminRef.current) return false;
    const targetBuildId = pendingBuildIdRef.current;
    if (!targetBuildId) return false;
    if (typeof window === "undefined" || typeof document === "undefined") return false;
    if (hasAttemptedReloadForBuild(window.sessionStorage, targetBuildId)) return false;
    const safe = isSafeToAutoReload(document, {
      isAdmin: isAdminRef.current,
      online: typeof navigator === "undefined" ? true : navigator.onLine,
      isRecording: isVoiceRecordingActive(),
      isAskLoading: askLoadingRef.current,
      hasHolds: hasAutoReloadHolds(),
    });
    if (!safe) return false;
    markAutoReloadAttempted(window.sessionStorage, targetBuildId);
    window.location.reload();
    return true;
  };

  // If a newer deploy was detected while the user was busy (typing, recording, watching),
  // apply it cleanly on their next top-level route change.
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;
    if (process.env.NODE_ENV !== "production") return;
    tryApplyPendingUpdate();
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.NODE_ENV !== "production") return;

    const clientBuildId = getClientBuildId();
    clearStaleAutoReloadGuard(window.sessionStorage, clientBuildId);

    let registration: ServiceWorkerRegistration | null = null;
    let lastSwUpdateCheck = 0;
    let lastVersionCheck = 0;
    let versionCheckInFlight = false;
    let disposed = false;

    const checkAppVersion = async (force = false) => {
      if (disposed || versionCheckInFlight || !isAdminRef.current) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      if (
        pendingBuildIdRef.current &&
        !hasAttemptedReloadForBuild(window.sessionStorage, pendingBuildIdRef.current)
      ) {
        tryApplyPendingUpdate();
        return;
      }
      if (!clientBuildId || clientBuildId === "dev") return;
      const now = Date.now();
      if (!force && now - lastVersionCheck < VERSION_CHECK_THROTTLE_MS) return;
      lastVersionCheck = now;
      versionCheckInFlight = true;
      try {
        const serverBuildId = await fetchServerBuildId();
        if (disposed || !isAdminRef.current) return;
        if (isNewerBuildAvailable(clientBuildId, serverBuildId) && serverBuildId) {
          pendingBuildIdRef.current = serverBuildId;
          tryApplyPendingUpdate();
        }
      } finally {
        versionCheckInFlight = false;
      }
    };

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
      void checkAppVersion(false);
      if (!registration) return;
      const now = Date.now();
      if (now - lastSwUpdateCheck < SW_UPDATE_THROTTLE_MS) return;
      lastSwUpdateCheck = now;
      void registration.update().catch(() => {
        // Ignore transient offline update check failures
      });
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        void checkAppVersion(true);
      }
    };

    const onOnline = () => {
      void checkAppVersion(false);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("online", onOnline);

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }

    return () => {
      disposed = true;
      window.removeEventListener("load", register);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  return null;
}
