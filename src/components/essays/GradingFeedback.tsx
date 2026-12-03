"use client";

import { useMessages } from "@/i18n/useMessages";
import {
  getEssayCategoryLabel,
  resolveEssayCorrectionCategory,
} from "@/lib/essay-annotations";
import type { EssayGradingResult, Language } from "@/types/nook";

export function GradingFeedback({
  language,
  grading,
  isSpokenChat = false,
}: {
  language: Language;
  grading: EssayGradingResult;
  isSpokenChat?: boolean;
}) {
  const { locale } = useMessages();
  const isPt = locale === "pt";

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-bg)] p-5 text-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="font-semibold text-[var(--nook-ink)]">Feedback</div>
        <div className="rounded-lg bg-[var(--nook-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--nook-accent)]">
          {isPt ? "Naturalidade" : "Naturalness"} {grading.accuracyScore}/100
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
        {grading.naturalnessSummary}
      </p>

      {grading.corrections.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-[var(--nook-ink)]">
            {isPt ? "Sugestões suaves" : "Gentle suggestions"}
          </div>
          <div className="space-y-2">
            {grading.corrections.map((c, idx) => {
              const rawCategory = resolveEssayCorrectionCategory(c);
              const category =
                isSpokenChat &&
                (rawCategory === "accent" || rawCategory === "spelling")
                  ? "grammar"
                  : rawCategory;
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
                  <div className="text-[var(--nook-ink-muted)] line-through">
                    {c.original}
                  </div>
                  <div className="mt-0.5 font-medium text-[var(--nook-accent)]">
                    → {c.suggestion}
                  </div>
                  <div className="mt-1 text-[var(--nook-ink-muted)]">{c.note}</div>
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
        {grading.patternsUsed.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {grading.patternsUsed.map((pat, i) => (
              <span
                key={i}
                className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)]"
              >
                {pat}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--nook-ink-subtle)]">
            {isPt
              ? "Nenhuma estrutura marcada especificamente. Tente incluir um padrão-alvo da próxima vez."
              : "None tagged specifically. Try weaving in a target pattern next time."}
          </p>
        )}
      </div>

      {language === "JP" && !isSpokenChat && (
        <>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--nook-ink)]">
              {isPt ? "Kanji usados" : "Kanji used"} ({grading.kanjiUsed.length})
            </div>
            {grading.kanjiUsed.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {grading.kanjiUsed.map((k) => (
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
                {isPt ? "Nenhum kanji detectado." : "No kanji detected."}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--nook-ink)]">
              {isPt
                ? "Kanji já estudados escritos em hiragana"
                : "Kanji you’ve already studied, written in hiragana"}
            </div>
            {grading.kanaForLearnedKanji.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {grading.kanaForLearnedKanji.map((entry, idx) => (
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
