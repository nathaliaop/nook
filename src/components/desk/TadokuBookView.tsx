"use client";

import { useEffect, useMemo, useState } from "react";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import type { TadokuBookItem } from "@/data/tadoku-books";
import { useMessages } from "@/i18n/useMessages";
import { getDeskStoryThreadKey } from "@/lib/ask-threads";
import { getMasteredJapaneseWords, getStudiedBkbKanjiSet } from "@/lib/furigana";
import { ReadingComprehensionPanel } from "./ReadingComprehensionPanel";

interface TadokuBookViewProps {
  book: TadokuBookItem;
  isCompleted: boolean;
  onBack: () => void;
}

export function TadokuBookView({
  book,
  isCompleted,
  onBack,
}: TadokuBookViewProps) {
  const { allItems, state, toggleReadingCompleted } = useNook();
  const { setPageContext } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [leavingModalOpen, setLeavingModalOpen] = useState(false);
  const [hasOpenedExternal, setHasOpenedExternal] = useState(false);

  const studiedBkbKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems, studiedBkbKanji),
    [state.reviewStates, allItems, studiedBkbKanji]
  );

  const subtitle = isPt ? book.portugueseTitle : book.englishTitle;
  const levelText = isPt ? book.levelLabelPt : book.levelLabel;

  // Register story-scoped Ask Nook context
  useEffect(() => {
    setPageContext({
      label: `${t.desk.read}: ${book.title}`,
      threadKey: getDeskStoryThreadKey(book.id),
      contextText: [
        `Desk -> Read (JP, Tadoku ${book.levelLabel}).`,
        `Book: "${book.title}" (${book.englishTitle})`,
        `External reader: ${book.tadokuUrl} (NPO多言語多読)`,
      ].join("\n"),
      language: "JP",
      quickPrompts: isPt
        ? [
            "Explique uma palavra que vi neste livro",
            "Qual a gramática principal do título?",
            "Dê exemplos simples com esse vocabulário",
          ]
        : [
            "Explain a word I saw in this book",
            "Break down the grammar in the title",
            "Give simple examples with this vocabulary",
          ],
    });
    return () => setPageContext(null);
  }, [book.englishTitle, book.id, book.levelLabel, book.tadokuUrl, book.title, isPt, setPageContext, t.desk.read]);

  // Close popup on Escape key
  useEffect(() => {
    if (!leavingModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLeavingModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [leavingModalOpen]);

  const handleConfirmExternal = () => {
    setLeavingModalOpen(false);
    setHasOpenedExternal(true);
    window.open(book.tadokuUrl, "_blank", "noopener,noreferrer");
  };

  const handleToggleRead = () => {
    toggleReadingCompleted(book.id, !isCompleted, {
      title: book.title,
      language: "JP",
    });
    if (!isCompleted) {
      onBack();
    }
  };

  return (
    <div className="space-y-4">
      {/* Top navigation bar */}
      <div className="flex items-center text-xs">
        <button
          type="button"
          onClick={onBack}
          className="font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ← {t.desk.read}
        </button>
      </div>

      {/* Main companion article card */}
      <article className="space-y-5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-6">
        {/* Title + Minimal hairline handoff row */}
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[var(--nook-accent)]">
                {isPt ? "Livro Tadoku" : "Tadoku book"}
              </span>
              <span className="text-[var(--nook-ink-muted)]">{levelText}</span>
            </div>
            <h2 className="text-base font-semibold leading-snug text-[var(--nook-ink)]">
              {book.title}
            </h2>
            <p className="text-xs text-[var(--nook-ink-muted)]">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--nook-border)] py-3 text-xs">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-[var(--nook-ink)]">
                {isPt ? (
                  <>
                    Livro ilustrado em{" "}
                    <span className="font-mono">tadoku.org</span>
                  </>
                ) : (
                  <>
                    Illustrated book hosted on{" "}
                    <span className="font-mono">tadoku.org</span>
                  </>
                )}
              </div>
              <div className="text-[var(--nook-ink-muted)]">
                {isPt
                  ? `Livro gratuito de nível ${book.levelNumber} da NPO多言語多読. Abre em uma nova aba.`
                  : `Free Level ${book.levelNumber} reader by NPO多言語多読. Opens in a new tab.`}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLeavingModalOpen(true)}
              className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {hasOpenedExternal
                ? isPt
                  ? "Abrir novamente"
                  : "Open again"
                : isPt
                  ? "Abrir no Tadoku"
                  : "Open on Tadoku"}
            </button>
          </div>
        </div>

        {/* Verified comprehension check */}
        <ReadingComprehensionPanel
          questions={book.comprehension}
          language="JP"
          studiedKanji={studiedBkbKanji}
          masteredWords={masteredWords}
          locale={locale}
          noTopBorder
        />

        {/* Standard Nook bottom footer (Mark as read on the right) */}
        <footer className="flex items-center justify-end border-t border-[var(--nook-border)] pt-4">
          {isCompleted ? (
            <button
              type="button"
              onClick={handleToggleRead}
              title={t.desk.moveBackToUnread}
              className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.desk.readBadge}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleToggleRead}
              className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
            >
              {t.desk.markAsRead}
            </button>
          )}
        </footer>
      </article>

      {/* Leaving Nook confirmation popup (clean tadoku.org copy, zero arrows) */}
      {leavingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isPt ? "Saindo do nook" : "Leaving nook"}
          onClick={() => setLeavingModalOpen(false)}
        >
          <div
            className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--nook-ink)]">
                  {isPt ? "Saindo do nook" : "Leaving nook"}
                </span>
                <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--nook-ink-muted)]">
                  tadoku.org
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                {isPt ? (
                  <>
                    <span className="font-medium text-[var(--nook-ink)]">
                      {book.title}
                    </span>{" "}
                    abre em <span className="font-mono text-[var(--nook-ink)]">tadoku.org</span> em uma nova aba. Volte aqui quando terminar a leitura.
                  </>
                ) : (
                  <>
                    <span className="font-medium text-[var(--nook-ink)]">
                      {book.title}
                    </span>{" "}
                    opens on <span className="font-mono text-[var(--nook-ink)]">tadoku.org</span> in a new tab. Come back here when you finish reading.
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setLeavingModalOpen(false)}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
              >
                {isPt ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleConfirmExternal}
                className="rounded-xl bg-[var(--nook-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                {isPt ? "Continuar para o Tadoku" : "Continue to Tadoku"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
