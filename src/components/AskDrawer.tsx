"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAsk } from "@/context/AskProvider";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { useMessages } from "@/i18n/useMessages";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import {
  isVoiceRecordingSupported,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";

const MAX_ASK_VOICE_SECONDS = 30;

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.min(MAX_ASK_VOICE_SECONDS, Math.floor(seconds)));
  return `0:${String(clamped).padStart(2, "0")}`;
}

export function AskDrawer() {
  const {
    askOpen,
    closeAsk,
    pageContext,
    messages,
    loading,
    error,
    sendQuestion,
    sendVoiceQuestion,
  } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [draft, setDraft] = useState("");
  const [recording, setRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [encodingAudio, setEncodingAudio] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const recorderRef = useRef<VoiceRecordingHandle | null>(null);
  const recordStartRef = useRef<number>(0);
  const autoStoppingRef = useRef(false);
  const limitWarning = useInputLimitWarning(AI_INPUT_LIMITS.askQuestionChars);

  const cancelActiveRecording = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.cancel();
      recorderRef.current = null;
    }
    autoStoppingRef.current = false;
    setRecording(false);
    setRecordingSec(0);
    setEncodingAudio(false);
  }, []);

  const stopAndSendRecording = useCallback(async () => {
    const handle = recorderRef.current;
    if (!handle || autoStoppingRef.current) return;
    autoStoppingRef.current = true;
    recorderRef.current = null;
    setRecording(false);
    setRecordingSec(0);
    setEncodingAudio(true);
    setMicError(null);
    try {
      const { base64Wav } = await handle.stop();
      setEncodingAudio(false);
      autoStoppingRef.current = false;
      await sendVoiceQuestion(base64Wav);
    } catch (err) {
      setEncodingAudio(false);
      autoStoppingRef.current = false;
      setMicError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Não foi possível gravar o áudio. Tente novamente."
            : "Could not capture audio. Please try again."
      );
    }
  }, [isPt, sendVoiceQuestion]);

  const startRecording = useCallback(async () => {
    if (loading || recording || encodingAudio) return;
    setMicError(null);
    if (!isVoiceRecordingSupported()) {
      setMicError(
        isPt
          ? "Gravação pelo microfone não é suportada neste navegador."
          : "Microphone recording is not supported in this browser."
      );
      return;
    }
    try {
      const handle = await startVoiceRecording();
      recorderRef.current = handle;
      recordStartRef.current = Date.now();
      autoStoppingRef.current = false;
      setRecordingSec(0);
      setRecording(true);
    } catch (err) {
      setMicError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Não foi possível acessar o microfone. Verifique a permissão do navegador."
            : "Could not access microphone. Please check browser permissions."
      );
    }
  }, [encodingAudio, isPt, loading, recording]);

  // Live timer + automatic stop at the 30-second cap
  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - recordStartRef.current) / 1000);
      setRecordingSec(Math.min(MAX_ASK_VOICE_SECONDS, elapsed));
      if (elapsed >= MAX_ASK_VOICE_SECONDS) {
        window.clearInterval(id);
        void stopAndSendRecording();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [recording, stopAndSendRecording]);

  // Ensure mic is released if the drawer closes or unmounts while recording
  useEffect(() => {
    if (!askOpen && recorderRef.current) {
      recorderRef.current.cancel();
      recorderRef.current = null;
      autoStoppingRef.current = false;
    }
    return () => {
      if (recorderRef.current) {
        recorderRef.current.cancel();
        recorderRef.current = null;
      }
    };
  }, [askOpen]);

  const handleClose = useCallback(() => {
    cancelActiveRecording();
    setMicError(null);
    closeAsk();
  }, [cancelActiveRecording, closeAsk]);

  useEffect(() => {
    if (!askOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const timer = window.setTimeout(() => {
      if (window.matchMedia("(min-width: 640px)").matches) {
        inputRef.current?.focus();
      }
    }, 60);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(timer);
    };
  }, [askOpen, handleClose]);

  useEffect(() => {
    if (!askOpen) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [askOpen, messages, loading]);

  if (!askOpen) return null;

  const handleSubmit = () => {
    const q = draft.trim().slice(0, AI_INPUT_LIMITS.askQuestionChars);
    if (!q || loading || recording || encodingAudio) return;
    setDraft("");
    setMicError(null);
    limitWarning.clear();
    void sendQuestion(q);
  };

  const quickPrompts =
    pageContext.quickPrompts && pageContext.quickPrompts.length > 0
      ? pageContext.quickPrompts
      : isPt
        ? ["Explique este ponto", "Dê outro exemplo", "Qual erro comum evitar?"]
        : ["Explain this", "Give another example", "Common mistake to avoid?"];

  const isNearCap = recordingSec >= MAX_ASK_VOICE_SECONDS - 5;
  const recordingPct = Math.min(100, (recordingSec / MAX_ASK_VOICE_SECONDS) * 100);
  const busy = loading || encodingAudio;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end px-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-stretch sm:p-0"
      role="dialog"
      aria-modal="true"
      aria-label={t.study.askNookTitle}
    >
      {/* Subtle backdrop (no blur so the Study card or article above stays crisp) */}
      <button
        type="button"
        aria-label={t.common.close}
        onClick={handleClose}
        className="fixed inset-0 bg-black/20 transition-opacity sm:bg-black/35"
      />

      {/* Mobile floating card / Desktop right slide-over panel */}
      <aside className="relative z-10 flex h-[56dvh] max-h-[82dvh] w-full flex-col overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:border-0 sm:border-l">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--nook-border)] px-4 py-3 sm:px-5 sm:py-3.5">
          <span className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.study.askNookTitle}
          </span>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.common.close}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Conversation thread */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-3.5 sm:py-4">
          {messages.length === 0 ? (
            <div className="space-y-4 py-2">
              <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Tire dúvidas de gramática, nuance, vocabulário ou exemplos sobre o que você está estudando."
                  : "Ask about grammar, nuance, vocabulary, or examples for whatever you’re working on."}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={busy || recording}
                    onClick={() => void sendQuestion(prompt)}
                    className="rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)] disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                    msg.role === "user"
                      ? "border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                      : "border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)]"
                  }`}
                >
                  {msg.transcribing ? (
                    <span className="inline-flex items-center gap-2 text-[var(--nook-ink-muted)]">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--nook-accent)]" />
                      <span>{msg.text}</span>
                    </span>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                {t.study.thinking}
              </div>
            </div>
          )}

          {(error || micError) && (
            <div className="rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]">
              {micError ?? error}
            </div>
          )}
        </div>

        {/* Footer input */}
        <div className="space-y-1.5 border-t border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5">
          {recording ? (
            <div className="overflow-hidden rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-bg)]">
              <div className="h-0.5 w-full bg-[var(--nook-border)]">
                <div
                  className={`h-full transition-all duration-200 ${
                    isNearCap ? "bg-[var(--nook-warn)]" : "bg-[var(--nook-accent)]"
                  }`}
                  style={{ width: `${recordingPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--nook-danger)]" />
                  <span className="font-medium text-[var(--nook-ink)]">
                    {isPt ? "Gravando" : "Recording"}
                  </span>
                  <span
                    className={`font-mono tabular-nums ${
                      isNearCap
                        ? "font-semibold text-[var(--nook-warn)]"
                        : "text-[var(--nook-ink-muted)]"
                    }`}
                  >
                    {formatTimer(recordingSec)} / 0:30
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={cancelActiveRecording}
                    className="rounded-lg px-2.5 py-1.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                  >
                    {isPt ? "Cancelar" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void stopAndSendRecording()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--nook-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                  >
                    <svg
                      className="h-2.5 w-2.5 fill-current"
                      viewBox="0 0 12 12"
                      aria-hidden="true"
                    >
                      <rect x="2" y="2" width="8" height="8" rx="1.5" />
                    </svg>
                    <span>{isPt ? "Enviar" : "Send"}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={2}
                maxLength={AI_INPUT_LIMITS.askQuestionChars}
                value={draft}
                disabled={busy}
                onChange={(e) => {
                  const next = e.target.value.slice(0, AI_INPUT_LIMITS.askQuestionChars);
                  setDraft(next);
                  limitWarning.notifyValueLength(next.length);
                }}
                onPaste={limitWarning.handlePaste}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === "Enter" && !e.shiftKey && draft.trim()) {
                    e.preventDefault();
                    handleSubmit();
                    return;
                  }
                  limitWarning.handleKeyDown(e);
                }}
                placeholder={
                  messages.length > 0
                    ? isPt
                      ? "Faça uma pergunta de acompanhamento…"
                      : "Ask a follow-up question…"
                    : t.study.askPlaceholder
                }
                className="max-h-32 min-h-[48px] flex-1 resize-none rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none disabled:opacity-50"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => void startRecording()}
                aria-label={isPt ? "Perguntar por voz (máx. 30s)" : "Ask by voice (30s max)"}
                title={isPt ? "Perguntar por voz (máx. 30s)" : "Ask by voice (30s max)"}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)] disabled:opacity-40"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </button>
              <button
                type="button"
                disabled={busy || !draft.trim()}
                onClick={handleSubmit}
                className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {busy ? t.common.asking : t.common.send}
              </button>
            </div>
          )}
          {limitWarning.reason && (
            <p className={INPUT_LIMIT_WARNING_CLASS}>
              {formatInputLimitWarning({
                reason: limitWarning.reason,
                maxChars: AI_INPUT_LIMITS.askQuestionChars,
                isPt,
              })}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
