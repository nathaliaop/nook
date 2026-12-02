"use client";

import { useEffect, useRef, useState } from "react";
import { useAsk } from "@/context/AskProvider";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { useMessages } from "@/i18n/useMessages";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";

export function AskDrawer() {
  const {
    askOpen,
    closeAsk,
    pageContext,
    messages,
    loading,
    error,
    sendQuestion,
  } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const limitWarning = useInputLimitWarning(AI_INPUT_LIMITS.askQuestionChars);

  useEffect(() => {
    if (!askOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAsk();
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
  }, [askOpen, closeAsk]);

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
    if (!q || loading) return;
    setDraft("");
    limitWarning.clear();
    void sendQuestion(q);
  };

  const quickPrompts =
    pageContext.quickPrompts && pageContext.quickPrompts.length > 0
      ? pageContext.quickPrompts
      : isPt
        ? ["Explique este ponto", "Dê outro exemplo", "Qual erro comum evitar?"]
        : ["Explain this", "Give another example", "Common mistake to avoid?"];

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
        onClick={closeAsk}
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
            onClick={closeAsk}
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
                    disabled={loading}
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
                  {msg.text}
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

          {error && (
            <div className="rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]">
              {error}
            </div>
          )}
        </div>

        {/* Footer input */}
        <div className="space-y-1.5 border-t border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={2}
              maxLength={AI_INPUT_LIMITS.askQuestionChars}
              value={draft}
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
              className="max-h-32 min-h-[48px] flex-1 resize-none rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
            />
            <button
              type="button"
              disabled={loading || !draft.trim()}
              onClick={handleSubmit}
              className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {loading ? t.common.asking : t.common.send}
            </button>
          </div>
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
