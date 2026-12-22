"use client";

import type { WordDefinitionEntry } from "@/lib/reading-helpers";
import { normalizeWatchVocabKey } from "@/lib/watch-subtitles";
import type { CurriculumUnit, StudyItem } from "@/types/nook";

export interface ActiveWatchWordLookup {
  key: string;
  entry: WordDefinitionEntry;
  contextSentence: string;
  loading?: boolean;
  failed?: boolean;
  addedVocabId?: string | null;
  /** Desktop anchor coordinates relative to the video container. */
  anchorLeft?: number;
  anchorBottom?: number;
  /** True when opened by click/tap rather than transient hover. */
  pinned?: boolean;
}

interface WatchWordPopupProps {
  active: ActiveWatchWordLookup | null;
  isPt: boolean;
  canSaveToStudy: boolean;
  canAsk: boolean;
  matchingStudyItem: StudyItem | null;
  units: CurriculumUnit[];
  /** When true, renders as a floating desktop card anchored to the video container; otherwise renders as a mobile bottom sheet. */
  mode: "desktop" | "mobile";
  /** When rendered inside a native fullscreen container, use absolute positioning instead of fixed + sm:hidden. */
  insideFullscreen?: boolean;
  onSaveToStudy: (studyWord: string, entry: WordDefinitionEntry, contextSentence: string) => void;
  onUndoSave: (createdId: string) => void;
  onAskNook: (word: string, contextSentence: string) => void;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

function resolveLessonBadge(item: StudyItem | null, units: CurriculumUnit[]): string | null {
  if (!item) return null;
  const unit = units.find((u) => u.id === item.unitId);
  if (!unit) return null;
  if (unit.id === "reader-vocab" || unit.id === "koreader-vocab") return null;
  return unit.code || unit.title || null;
}

export function WatchWordPopup({
  active,
  isPt,
  canSaveToStudy,
  canAsk,
  matchingStudyItem,
  units,
  mode,
  insideFullscreen = false,
  onSaveToStudy,
  onUndoSave,
  onAskNook,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: WatchWordPopupProps) {
  if (!active) return null;

  const { entry, contextSentence, loading, failed, addedVocabId } = active;
  const studyWord = entry.baseWord?.trim() || entry.word.trim();
  const hasDistinctLemma =
    Boolean(entry.baseWord) &&
    normalizeWatchVocabKey(studyWord) !== normalizeWatchVocabKey(entry.word);
  const lessonBadge = resolveLessonBadge(matchingStudyItem, units);

  const innerContent = (
    <div className="space-y-2.5 text-left">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-sm font-semibold text-[var(--nook-ink)]">
              {entry.word}
            </span>
            {entry.reading && entry.reading !== entry.word && (
              <span className="text-xs text-[var(--nook-ink-muted)]">
                ({entry.reading})
              </span>
            )}
            {entry.level && (
              <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--nook-ink-muted)]">
                {entry.level}
              </span>
            )}
          </div>
          {hasDistinctLemma && (
            <div className="mt-0.5 text-[11px] text-[var(--nook-ink-muted)]">
              {isPt ? "Forma base:" : "Dictionary form:"}{" "}
              <span className="font-medium text-[var(--nook-ink)]">{studyWord}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={isPt ? "Fechar" : "Close"}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
        >
          ×
        </button>
      </div>

      <p
        className={`text-xs leading-relaxed ${
          loading
            ? "animate-pulse text-[var(--nook-ink-subtle)]"
            : failed
              ? "text-[var(--nook-ink-muted)]"
              : "text-[var(--nook-ink)]"
        }`}
      >
        {entry.meaning}
      </p>

      {contextSentence && (
        <div className="rounded-lg bg-[var(--nook-bg)] px-2.5 py-1.5 text-[11.5px] leading-snug text-[var(--nook-ink-muted)]">
          {contextSentence}
        </div>
      )}

      {!loading && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-2">
          <div className="flex min-w-0 items-center gap-2 text-[11.5px]">
            {addedVocabId ? (
              <>
                <span className="font-medium text-[var(--nook-accent)]">
                  {isPt ? "Adicionado ao Estudo ✓" : "Added to Study ✓"}
                </span>
                <button
                  type="button"
                  onClick={() => onUndoSave(addedVocabId)}
                  className="text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
                >
                  {isPt ? "Desfazer" : "Undo"}
                </button>
              </>
            ) : matchingStudyItem ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[var(--nook-ink-subtle)]">
                  {isPt ? "Já está no Estudo ✓" : "Already in Study ✓"}
                </span>
                {lessonBadge && (
                  <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--nook-accent)]">
                    {lessonBadge}
                  </span>
                )}
              </div>
            ) : !failed && canSaveToStudy ? (
              <button
                type="button"
                onClick={() => onSaveToStudy(studyWord, entry, contextSentence)}
                className="rounded-lg bg-[var(--nook-accent)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                {hasDistinctLemma
                  ? isPt
                    ? `+ Adicionar "${studyWord}"`
                    : `+ Save "${studyWord}"`
                  : isPt
                    ? "+ Adicionar ao Estudo"
                    : "+ Save to Study"}
              </button>
            ) : null}
          </div>

          {canAsk && (
            <button
              type="button"
              onClick={() => onAskNook(studyWord || entry.word, contextSentence)}
              className="shrink-0 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
            >
              {isPt ? "Perguntar ao nook" : "Ask nook"}
            </button>
          )}
        </div>
      )}
    </div>
  );

  if (mode === "desktop") {
    return (
      <div
        role="dialog"
        aria-label={entry.word}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{
          left: `${active.anchorLeft ?? 16}px`,
          bottom: `${active.anchorBottom ?? 92}px`,
        }}
        className="pointer-events-auto absolute z-30 w-[290px] max-w-[calc(100%-24px)] rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-3.5 shadow-2xl"
      >
        {innerContent}
      </div>
    );
  }

  // Mobile bottom sheet (also works inside Android landscape fullscreen)
  return (
    <div
      className={
        insideFullscreen
          ? "pointer-events-auto absolute inset-0 z-40 flex items-end justify-center p-2"
          : "fixed inset-0 z-50 flex items-end justify-center sm:hidden"
      }
    >
      <button
        type="button"
        aria-label={isPt ? "Fechar definição" : "Close definition"}
        onClick={onClose}
        className="absolute inset-0 bg-black/45"
      />
      <div
        role="dialog"
        aria-label={entry.word}
        className={`relative z-10 w-full max-w-lg border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-4 shadow-2xl ${
          insideFullscreen
            ? "max-h-[82%] overflow-y-auto rounded-2xl py-3"
            : "rounded-t-2xl border-b-0 pb-6 pt-3"
        }`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--nook-border-strong)]"
        />
        {innerContent}
      </div>
    </div>
  );
}
