"use client";

import { useState } from "react";
import { useNook } from "@/context/NookProvider";
import type { EssayGradingResult, Language } from "@/types/nook";

const ESSAY_PROMPTS: Record<Language, string[]> = {
  JP: [
    "最近あった少し困った出来事と、どう解決したかについて書いてください。(Try 〜てしまいました or 〜たほうがいいです)",
    "休みの日に友達や家族とどこへ行きたいですか。予定や理由を書いてください。(Try 〜ようと思っています or もし〜たら)",
    "毎日続けている小さな習慣について書いてください。(Try 〜ようにしています)",
  ],
  FR: [
    "Le journalisme lent ou la déconnexion numérique : qu’en pensez-vous ? (Try bien que + subjonctif, en + gérondif)",
    "Racontez un changement récent dans votre routine et ce qu’il vous a apporté.",
    "Pensez-vous qu’il vaut mieux vivre dans une grande ville ou près de la nature ? Nuancez votre réponse.",
  ],
};

function daysUntil(isoDate: string, nowMs: number): number {
  const diff = new Date(isoDate).getTime() - nowMs;
  return Math.max(1, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

function GradingFeedback({
  language,
  grading,
}: {
  language: Language;
  grading: EssayGradingResult;
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-bg)] p-5 text-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="font-semibold text-[var(--nook-ink)]">Feedback</div>
        <div className="rounded-lg bg-[var(--nook-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--nook-accent)]">
          Naturalness {grading.accuracyScore}/100
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
        {grading.naturalnessSummary}
      </p>

      {grading.corrections.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-[var(--nook-ink)]">
            Gentle suggestions
          </div>
          <div className="space-y-2">
            {grading.corrections.map((c, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3 text-xs"
              >
                <div className="text-[var(--nook-danger)] line-through">{c.original}</div>
                <div className="mt-0.5 font-medium text-[var(--nook-accent)]">
                  → {c.suggestion}
                </div>
                <div className="mt-1 text-[var(--nook-ink-muted)]">{c.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explicit Grammar patterns used */}
      <div className="space-y-1.5">
        <div className="text-xs font-medium text-[var(--nook-ink)]">
          Grammar patterns used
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
            None tagged specifically — try weaving in a target pattern next time.
          </p>
        )}
      </div>

      {/* Explicit JP Kanji breakdown */}
      {language === "JP" && (
        <>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--nook-ink)]">
              Kanji used ({grading.kanjiUsed.length})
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
              <p className="text-xs text-[var(--nook-ink-subtle)]">No kanji detected.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--nook-ink)]">
              Kanji you’ve already studied, written in hiragana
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
                None — you used every studied kanji cleanly.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function EssaysPage() {
  const { state, nowMs, langFilter, weakSpots, saveComposition } = useNook();
  const [tab, setTab] = useState<"write" | "archive">("write");
  const [selectedLang, setSelectedLang] = useState<Language>(
    langFilter === "FR" ? "FR" : "JP"
  );
  const [promptIdx, setPromptIdx] = useState(0);
  const [essayText, setEssayText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<{
    language: Language;
    grading: EssayGradingResult;
  } | null>(null);

  const activeLang: Language = langFilter === "ALL" ? selectedLang : langFilter;
  const prompts = ESSAY_PROMPTS[activeLang];
  const currentPrompt = prompts[promptIdx % prompts.length];

  const credits = state.settings.essayCredits;
  const canSubmit = credits > 0 && essayText.trim().length >= 12 && !submitting;

  const langWeakSpots = weakSpots.filter((w) => w.item.language === activeLang).slice(0, 3);
  const visibleArchive = state.compositions.filter(
    (c) => langFilter === "ALL" || c.language === langFilter
  );

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/grade-essay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: activeLang,
          prompt: currentPrompt,
          essayText: essayText.trim(),
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Unable to grade essay right now.");
      }
      const grading = (await res.json()) as EssayGradingResult;
      saveComposition({
        language: activeLang,
        prompt: currentPrompt,
        essayText: essayText.trim(),
        grading,
      });
      setLatestResult({ language: activeLang, grading });
      setEssayText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit essay.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top controls: Write | Archive + Weekly credit status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs font-medium">
          {(["write", "archive"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTab(mode)}
              className={`rounded-md px-3 py-1.5 capitalize transition-colors ${
                tab === mode
                  ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {mode}
              {mode === "archive" ? ` (${visibleArchive.length})` : ""}
            </button>
          ))}
        </div>

        <div className="text-xs text-[var(--nook-ink-muted)]">
          {credits > 0 ? (
            <span className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 font-medium text-[var(--nook-accent)]">
              {credits} {credits === 1 ? "credit" : "credits"} ready
            </span>
          ) : (
            <span>
              Next unlocks in {daysUntil(state.settings.essayNextCreditAt, nowMs)} days
            </span>
          )}
        </div>
      </div>

      {tab === "write" ? (
        <div className="space-y-5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {langFilter === "ALL" && (
                <div className="flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium">
                  {(["JP", "FR"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => {
                        setSelectedLang(l);
                        setPromptIdx(0);
                      }}
                      className={`rounded-md px-2.5 py-1 transition-colors ${
                        activeLang === l
                          ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                          : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              )}
              <span className="text-xs text-[var(--nook-ink-muted)]">
                Weekly composition · completes today’s goal
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPromptIdx((i) => i + 1)}
              className="text-xs text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 hover:text-[var(--nook-ink)]"
            >
              Another prompt
            </button>
          </div>

          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-sm leading-relaxed text-[var(--nook-ink)]">
            {currentPrompt}
          </div>

          {langWeakSpots.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--nook-ink-muted)]">
              <span>Optional weak-spot nudges:</span>
              {langWeakSpots.map(({ item }) => {
                const label =
                  item.exerciseType === "kanji"
                    ? (item.payload as { fullWord: string }).fullWord
                    : item.exerciseType === "vocab"
                      ? (item.payload as { word: string }).word
                      : item.unitId.toUpperCase();
                return (
                  <span
                    key={item.id}
                    className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[var(--nook-ink)]"
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          )}

          <textarea
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            rows={8}
            placeholder={
              activeLang === "JP"
                ? "Write a short paragraph in Japanese (aim for 3–5 sentences)..."
                : "Write a short paragraph in French (aim for 4–6 sentences)..."
            }
            className="min-h-[220px] w-full resize-y rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--nook-ink-subtle)]">
              {activeLang === "JP"
                ? `${essayText.trim().length} characters`
                : `${essayText.trim() ? essayText.trim().split(/\s+/).length : 0} words`}
            </span>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting
                ? "Grading..."
                : credits > 0
                  ? "Submit & grade"
                  : "Waiting for next weekly credit"}
            </button>
          </div>

          {error && (
            <p className="text-xs text-[var(--nook-danger)]">{error}</p>
          )}

          {latestResult && (
            <GradingFeedback
              language={latestResult.language}
              grading={latestResult.grading}
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleArchive.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
              No archived compositions yet.
            </div>
          ) : (
            visibleArchive.map((comp) => (
              <article
                key={comp.id}
                className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                  <span>
                    {comp.language} ·{" "}
                    {new Date(comp.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span className="font-medium text-[var(--nook-accent)]">
                    {comp.grading.accuracyScore}/100
                  </span>
                </div>

                <div className="text-xs font-medium text-[var(--nook-ink-muted)]">
                  {comp.prompt}
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--nook-ink)]">
                  {comp.essayText}
                </p>

                <GradingFeedback language={comp.language} grading={comp.grading} />
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
