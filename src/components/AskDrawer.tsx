"use client";

import { useEffect, useRef, useState } from "react";
import { useAsk } from "@/context/AskProvider";
import { useMessages } from "@/i18n/useMessages";

export function AskDrawer() {
  const {
    askOpen,
    closeAsk,
    pageContext,
    messages,
    loading,
    error,
    sendQuestion,
    clearConversation,
  } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!askOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAsk();
    };
    window.addEventListener("keydown", onKeyDown);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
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
    const q = draft.trim();
    if (!q || loading) return;
    setDraft("");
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
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.study.askNookTitle}
    >
      {/* Subtle backdrop */}
      <button
        type="button"
        aria-label={t.common.close}
        onClick={closeAsk}
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity"
      />

      {/* Right slide-over panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--nook-border)] bg-[var(--nook-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--nook-border)] px-5 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--nook-ink)]">
                {t.study.askNookTitle}
              </span>
            </div>
            <div className="truncate text-xs text-[var(--nook-ink-muted)]">
              {isPt ? "Contexto:" : "Context:"}{" "}
              <span className="text-[var(--nook-accent)]">{pageContext.label}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={clearConversation}
                className="rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
              >
                {isPt ? "Limpar" : "Clear"}
              </button>
            )}
            <button
              type="button"
              onClick={closeAsk}
              aria-label={t.common.close}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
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
        </div>

        {/* Conversation thread */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {messages.length === 0 ? (
            <div className="space-y-4 py-2">
              <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Tire dúvidas de gramática, nuance, vocabulário ou exemplos sobre o que você está estudando. A conversa fica salva enquanto você continuar nesta página."
                  : "Ask about grammar, nuance, vocabulary, or examples for whatever you’re studying. Your follow-up conversation stays open while you’re on this page."}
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
        <div className="border-t border-[var(--nook-border)] bg-[var(--nook-surface)] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === "Enter" && !e.shiftKey && draft.trim()) {
                  e.preventDefault();
                  handleSubmit();
                }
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
        </div>
      </aside>
    </div>
  );
}
