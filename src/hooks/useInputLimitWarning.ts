"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  wouldKeystrokeOverflow,
  wouldPasteOverflow,
} from "@/lib/ai/input-limits";

export type LimitWarningReason = "paste" | "type";

/**
 * Tracks a quiet, auto-clearing limit warning when a user attempts to type
 * or paste beyond an input's maxLength cap.
 */
export function useInputLimitWarning(
  maxChars: number,
  options?: { autoClearMs?: number }
) {
  const autoClearMs = options?.autoClearMs ?? 5_000;
  const [reason, setReason] = useState<LimitWarningReason | null>(null);
  const reasonRef = useRef<LimitWarningReason | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    reasonRef.current = null;
    setReason(null);
  }, []);

  const trigger = useCallback(
    (nextReason: LimitWarningReason) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      reasonRef.current = nextReason;
      setReason(nextReason);
      if (autoClearMs > 0) {
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          reasonRef.current = null;
          setReason(null);
        }, autoClearMs);
      }
    },
    [autoClearMs]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const pastedText = e.clipboardData.getData("text");
      if (!pastedText) return;
      const el = e.currentTarget;
      const normalizedPaste =
        el.tagName === "INPUT"
          ? pastedText.replace(/[\r\n]+/g, "")
          : pastedText.replace(/\r\n?/g, "\n");
      if (!normalizedPaste) return;
      if (
        wouldPasteOverflow({
          currentValue: el.value,
          selectionStart: el.selectionStart,
          selectionEnd: el.selectionEnd,
          pastedText: normalizedPaste,
          maxChars,
        })
      ) {
        trigger("paste");
      }
    },
    [maxChars, trigger]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const el = e.currentTarget;
      if (
        wouldKeystrokeOverflow({
          currentValue: el.value,
          selectionStart: el.selectionStart,
          selectionEnd: el.selectionEnd,
          key: e.key,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          altKey: e.altKey,
          isComposing: e.nativeEvent.isComposing,
          maxChars,
        })
      ) {
        trigger("type");
      }
    },
    [maxChars, trigger]
  );

  const notifyValueLength = useCallback(
    (length: number) => {
      if (length < maxChars && reasonRef.current !== null) {
        clear();
      }
    },
    [clear, maxChars]
  );

  return {
    reason,
    clear,
    trigger,
    handlePaste,
    handleKeyDown,
    notifyValueLength,
  };
}

export const INPUT_LIMIT_WARNING_CLASS = "text-xs text-[var(--nook-warn)]";

export function formatInputLimitWarning(params: {
  reason: LimitWarningReason;
  maxChars: number;
  isPt: boolean;
}): string {
  const formattedMax = params.maxChars.toLocaleString(
    params.isPt ? "pt-BR" : "en-US"
  );
  if (params.reason === "paste") {
    return params.isPt
      ? `Texto colado limitado a ${formattedMax} caracteres.`
      : `Pasted text was trimmed to ${formattedMax} characters.`;
  }
  return params.isPt
    ? `Limite de ${formattedMax} caracteres atingido.`
    : `Limit of ${formattedMax} characters reached.`;
}
