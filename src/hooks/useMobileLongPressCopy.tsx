"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface ActiveCopySelection {
  key: string;
  text: string;
  top: number;
  left: number;
}

/**
 * Mobile-only (pointer: coarse) long-press highlight + single floating Copy icon.
 * Suppresses the native Android/iOS teardrop & Copy/Cut/Share menu on touch devices
 * while leaving desktop mouse drag-to-select completely untouched.
 */
export function useMobileLongPressCopy() {
  const [isTouch, setIsTouch] = useState(false);
  const [selection, setSelection] = useState<ActiveCopySelection | null>(null);
  const [copied, setCopied] = useState(false);

  const longPressRef = useRef<{
    timer: number;
    startX: number;
    startY: number;
  } | null>(null);
  const suppressNextClickRef = useRef(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setIsTouch(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  const cancelLongPress = useCallback(() => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current.timer);
      longPressRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    setSelection(null);
    setCopied(false);
    if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!selection) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-nook-copy-pill]")) return;
      dismiss();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    const onScroll = () => dismiss();
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [dismiss, selection]);

  useEffect(() => {
    return () => {
      cancelLongPress();
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, [cancelLongPress]);

  const handleCopy = useCallback(() => {
    if (!selection) return;
    const textToCopy = selection.text;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(textToCopy).then(() => {
        setCopied(true);
        if (copiedTimerRef.current !== null) {
          window.clearTimeout(copiedTimerRef.current);
        }
        copiedTimerRef.current = window.setTimeout(() => {
          copiedTimerRef.current = null;
          dismiss();
        }, 850);
      });
    } else {
      dismiss();
    }
  }, [dismiss, selection]);

  const wasJustLongPressed = useCallback(() => suppressNextClickRef.current, []);

  const containerProps = isTouch
    ? {
        style: { WebkitTouchCallout: "none" } as React.CSSProperties,
        onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
      }
    : {};

  const getTargetProps = (key: string, text: string) => {
    if (!isTouch || !text.trim()) {
      return {};
    }
    return {
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse") return;
        const el = e.currentTarget;
        cancelLongPress();
        const startX = e.clientX;
        const startY = e.clientY;
        const timer = window.setTimeout(() => {
          longPressRef.current = null;
          suppressNextClickRef.current = true;
          window.setTimeout(() => {
            suppressNextClickRef.current = false;
          }, 450);

          if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
            try {
              navigator.vibrate(12);
            } catch {
              // Ignore vibrate errors
            }
          }

          const rect = el.getBoundingClientRect();
          const pillW = 40;
          const pillH = 36;
          const preferAbove = rect.top > pillH + 16;
          const top = preferAbove
            ? Math.max(8, rect.top - pillH - 8)
            : Math.min(window.innerHeight - pillH - 8, rect.bottom + 8);
          const rawLeft = rect.left + rect.width / 2 - pillW / 2;
          const left = Math.max(8, Math.min(window.innerWidth - pillW - 8, rawLeft));

          setCopied(false);
          setSelection({ key, text: text.trim(), top, left });
        }, 360);
        longPressRef.current = { timer, startX, startY };
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (!longPressRef.current) return;
        const dx = Math.abs(e.clientX - longPressRef.current.startX);
        const dy = Math.abs(e.clientY - longPressRef.current.startY);
        if (dx > 10 || dy > 10) {
          cancelLongPress();
        }
      },
      onPointerUp: cancelLongPress,
      onPointerCancel: cancelLongPress,
    };
  };

  return {
    isTouch,
    activeKey: selection?.key ?? null,
    selection,
    copied,
    containerProps,
    getTargetProps,
    handleCopy,
    dismiss,
    wasJustLongPressed,
  };
}

export function MobileCopyPill({
  selection,
  copied,
  isPt,
  onCopy,
}: {
  selection: ActiveCopySelection | null;
  copied: boolean;
  isPt: boolean;
  onCopy: () => void;
}) {
  if (!selection) return null;
  return (
    <div
      data-nook-copy-pill
      style={{ top: selection.top, left: selection.left }}
      className="fixed z-50 inline-flex items-center overflow-hidden rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-surface-2)] shadow-lg"
    >
      <button
        type="button"
        onClick={onCopy}
        title={copied ? (isPt ? "Copiado" : "Copied") : isPt ? "Copiar" : "Copy"}
        aria-label={copied ? (isPt ? "Copiado" : "Copied") : isPt ? "Copiar" : "Copy"}
        className="inline-flex h-9 w-10 items-center justify-center text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
      >
        {copied ? (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--nook-accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        )}
      </button>
    </div>
  );
}
