"use client";

import { useMemo } from "react";
import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import {
  correctionNeedsNote,
  getEssayAspectLabel,
  getEssayCategoryLabel,
  getUnmatchedEssayCorrections,
  resolveEssayCorrectionCategory,
} from "@/lib/essay-annotations";
import type { EssayAspectScores, EssayGradingResult, Language } from "@/types/nook";

export function GradingFeedback({
  language,
  grading,
  essayText,
  isSpokenChat = false,
}: {
  language: Language;
  grading: EssayGradingResult;
  essayText?: string;
  isSpokenChat?: boolean;
}) {
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const isJp = language === "JP";

  const safeCorrections = useMemo(
    () => (Array.isArray(grading.corrections) ? grading.corrections : []),
    [grading.corrections]
  );
  const safePatternsUsed = Array.isArray(grading.patternsUsed) ? grading.patternsUsed : [];
  const safeKanjiUsed = Array.isArray(grading.kanjiUsed) ? grading.kanjiUsed : [];
  const safeKanaForLearnedKanji = Array.isArray(grading.kanaForLearnedKanji)
    ? grading.kanaForLearnedKanji
    : [];
  const safeNaturalnessSummary =
    typeof grading.naturalnessSummary === "string" ? grading.naturalnessSummary : "";
  const safeAccuracyScore =
    typeof grading.accuracyScore === "number" && Number.isFinite(grading.accuracyScore)
      ? Math.max(0, Math.min(100, Math.round(grading.accuracyScore)))
      : 0;

  const visibleCorrections = useMemo(() => {
    if (essayText !== undefined) {
      return getUnmatchedEssayCorrections(essayText, safeCorrections);
    }
    return safeCorrections;
  }, [essayText, safeCorrections]);

  const aspectItems = useMemo(() => {
    if (isSpokenChat || !grading.aspectScores) return [];
    const scores = grading.aspectScores;
    const keys: Array<keyof EssayAspectScores> =
      language === "FR"
        ? ["grammar", "naturalness", "agreement", "spelling", "accents"]
        : ["grammar", "naturalness", "kanji"];
    return keys
      .filter((k) => typeof scores[k] === "number" && Number.isFinite(scores[k]))
      .map((k) => ({
        key: k,
        label: getEssayAspectLabel(k, locale),
        score: scores[k] as number,
      }));
  }, [grading.aspectScores, isSpokenChat, language, locale]);

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-bg)] p-5 text-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="font-semibold text-[var(--nook-ink)]">
          {isPt ? (isSpokenChat ? "Resumo da conversa" : "Comentários") : "Feedback"}
        </div>
        <div className="rounded-lg bg-[var(--nook-accent-soft)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--nook-accent)]">
          {safeAccuracyScore}/100
        </div>
      </div>

      {aspectItems.length > 0 && (
        <div
          className={`grid gap-2 ${
            aspectItems.length === 3
              ? "grid-cols-2 sm:grid-cols-3"
              : aspectItems.length >= 5
                ? "grid-cols-2 sm:grid-cols-5"
                : "grid-cols-2 sm:grid-cols-4"
          }`}
        >
          {aspectItems.map((item) => (
            <div
              key={item.key}
              className="min-w-0 space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-2 text-xs"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate text-[var(--nook-ink-muted)]">{item.label}</span>
                <span className="shrink-0 font-semibold tabular-nums text-[var(--nook-ink)]">
                  {item.score}
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--nook-border)]">
                <div
                  className="h-full rounded-full bg-[var(--nook-accent)]"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <p
        className={`text-xs text-[var(--nook-ink-muted)] ${
          isJp ? "leading-[2]" : "leading-relaxed"
        }`}
      >
        {isJp ? (
          <RubyText text={safeNaturalnessSummary} showAll />
        ) : (
          safeNaturalnessSummary
        )}
      </p>

      {visibleCorrections.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-[var(--nook-ink)]">
            {isPt ? "Sugestões de ajuste" : "Gentle suggestions"}
          </div>
          <div className="space-y-2">
            {visibleCorrections.map((c, idx) => {
              const resolvedCategory = c.category ?? resolveEssayCorrectionCategory(c);
              const category =
                isSpokenChat &&
                (resolvedCategory === "accent" || resolvedCategory === "spelling")
                  ? "grammar"
                  : resolvedCategory;
              const showNote = correctionNeedsNote(category) && Boolean(c.note);
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3 text-xs"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[var(--nook-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-accent)]">
                      {getEssayCategoryLabel(category, locale)}
                    </span>
                  </div>
                  <div
                    className={`text-[var(--nook-ink-muted)] line-through ${
                      isJp ? "leading-[2]" : ""
                    }`}
                  >
                    {isJp ? <RubyText text={c.original} showAll /> : c.original}
                  </div>
                  <div
                    className={`mt-0.5 font-medium text-[var(--nook-accent)] ${
                      isJp ? "leading-[2]" : ""
                    }`}
                  >
                    → {isJp ? <RubyText text={c.suggestion} showAll /> : c.suggestion}
                  </div>
                  {showNote && (
                    <div
                      className={`mt-1 text-[var(--nook-ink-muted)] ${
                        isJp ? "leading-[2]" : ""
                      }`}
                    >
                      {isJp ? <RubyText text={c.note} showAll /> : c.note}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="text-xs font-medium text-[var(--nook-ink)]">
          {isPt ? "Estruturas usadas" : "Grammar patterns used"}
        </div>
        {safePatternsUsed.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {safePatternsUsed.map((pat, i) => (
              <span
                key={i}
                className="max-w-full break-words rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)]"
              >
                {isJp ? <RubyText text={pat} showAll /> : pat}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--nook-ink-subtle)]">
            {isPt
              ? "Nenhuma estrutura identificada desta vez. Tente incluir uma das estruturas sugeridas na próxima."
              : "None tagged specifically. Try weaving in a target pattern next time."}
          </p>
        )}
      </div>

      {language === "JP" && !isSpokenChat && (
        <>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--nook-ink)]">
              {isPt ? "Kanji usados" : "Kanji used"} ({safeKanjiUsed.length})
            </div>
            {safeKanjiUsed.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {safeKanjiUsed.map((k) => (
                  <span
                    key={k}
                    className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-sm text-[var(--nook-ink)]"
                  >
                    {k}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--nook-ink-subtle)]">
                {isPt ? "Nenhum kanji usado." : "No kanji detected."}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--nook-ink)]">
              {isPt
                ? "Kanji já estudados escritos em hiragana"
                : "Kanji you’ve already studied, written in hiragana"}
            </div>
            {safeKanaForLearnedKanji.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {safeKanaForLearnedKanji.map((entry, idx) => (
                  <span
                    key={`${entry.kana}-${idx}`}
                    className="rounded-lg border border-[var(--nook-warn)]/30 bg-[var(--nook-warn-soft)] px-2.5 py-1 text-xs text-[var(--nook-warn)]"
                  >
                    {entry.kana} → <strong className="font-semibold">{entry.kanji}</strong>{" "}
                    <span className="opacity-80">({entry.unitCode})</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Nenhum: você usou todos os kanji estudados direitinho."
                  : "None: you used every studied kanji cleanly."}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
