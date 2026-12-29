"use client";

import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { useAsk } from "@/context/AskProvider";
import { getLessonRecapThreadKey } from "@/lib/ask-threads";
import {
  getLessonRecap,
  type FormationDrillItem,
  type FormationIrregularVerb,
  type GrammarPoint,
} from "@/data/lesson-recaps";
import { speakText, stopSpeaking } from "@/lib/audio/tts";
import { resolveCustomOverrideMeaning } from "@/lib/card-pt-translate";
import {
  checkFormationAnswerWithDetail,
  drawDrillRound,
  FORMATION_DRILL_ROUND_SIZE,
  type JpParticleTypingHint,
} from "@/lib/formation-drill";
import { convertJapaneseRomajiAtCaret, finalizeJapaneseRomaji } from "@/lib/romaji";
import {
  buildDefiLessonHref,
  findDefiSubLessonIndexByLabel,
  formatDefiLessonTitle,
  getDefiSubLessons,
  resolveDefiSubLessonIndex,
} from "@/lib/defi-lessons";
import { isAiOnlyExerciseType } from "@/lib/fsrs";
import {
  getMasteredJapaneseWords,
  getStudiedBkbKanjiSet,
  type MasteredJapaneseWords,
} from "@/lib/furigana";
import { LessonPracticeDeck } from "@/components/lessons/LessonPracticeDeck";
import {
  ClozeFeedbackCard,
  resolveJpClozeInlineCorrection,
} from "@/components/study/ProductionFeedbackCard";
import { RubyText } from "@/components/study/RubyText";
import {
  areLessonRecapPtOverlaysLoaded,
  loadLessonRecapPtOverlays,
  localizeLessonRecap,
} from "@/i18n/localize";
import { useMessages } from "@/i18n/useMessages";
import type { KanjiPayload, Language, UiLocale, VocabPayload } from "@/types/nook";

const LAST_LESSON_STORAGE_KEY = "nook_last_lesson_path";

const BOOK_NAMES: Record<string, string> = {
  mnn: "Minna no Nihongo",
  bkb: "Basic Kanji Book Vol. 1",
  defi: "Défi 1–3",
  kana: "Kana",
  docs: "Class Notes",
};

function getBookName(track: string, locale: UiLocale): string {
  if (track === "docs") return locale === "pt" ? "Notas de aula" : "Class Notes";
  return Object.hasOwn(BOOK_NAMES, track) ? BOOK_NAMES[track] : track;
}

function FormationIrregularsCarousel({
  tables,
  locale,
}: {
  tables: FormationIrregularVerb[];
  locale: UiLocale;
}) {
  const isPt = locale === "pt";
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  if (tables.length === 0) return null;
  const safeIndex = Math.min(index, tables.length - 1);
  const current = tables[safeIndex];
  const hasMultiple = tables.length > 1;

  return (
    <div className="space-y-2 pt-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
      >
        <span>
          {isPt
            ? `Irregulares-chave (${tables.length})`
            : `Key irregulars (${tables.length})`}
        </span>
        <span className="text-[var(--nook-ink-muted)]">{open ? "▴" : "▾"}</span>
      </button>

      {open && (
        <div className="space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-sm font-semibold text-[var(--nook-ink)]">
              {current.verb}
            </span>
            {hasMultiple && (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="mr-0.5 font-mono tabular-nums text-xs text-[var(--nook-ink-muted)]">
                  {safeIndex + 1} / {tables.length}
                </span>
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  aria-label={isPt ? "Verbo irregular anterior" : "Previous irregular verb"}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-[var(--nook-bg)]"
                >
                  ←
                </button>
                <button
                  type="button"
                  disabled={safeIndex === tables.length - 1}
                  onClick={() => setIndex((i) => Math.min(tables.length - 1, i + 1))}
                  aria-label={isPt ? "Próximo verbo irregular" : "Next irregular verb"}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-[var(--nook-bg)]"
                >
                  →
                </button>
              </div>
            )}
          </div>

          <div className="divide-y divide-[var(--nook-border)] rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)]">
            {current.rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-3 px-3 py-1.5"
              >
                <span className="shrink-0 text-[var(--nook-ink-muted)]">{row.label}</span>
                <span className="text-right font-medium text-[var(--nook-ink)]">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FormationQuickDrill({
  drills,
  language,
  studiedKanji,
  masteredWords,
  locale,
}: {
  drills: FormationDrillItem[];
  language: Language;
  studiedKanji: Set<string>;
  masteredWords: MasteredJapaneseWords;
  locale: UiLocale;
}) {
  const isPt = locale === "pt";
  const roundSize = Math.min(FORMATION_DRILL_ROUND_SIZE, drills.length);
  const [open, setOpen] = useState(false);
  const [roundIndices, setRoundIndices] = useState<number[]>([]);
  const [seenIndices, setSeenIndices] = useState<number[]>([]);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [checked, setChecked] = useState<null | { correct: boolean; accentHint?: string }>(null);
  const [particleHint, setParticleHint] = useState<JpParticleTypingHint | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const romajiCaretRafRef = useRef<number | null>(null);
  const cancelRomajiCaretRaf = () => {
    if (romajiCaretRafRef.current !== null) {
      cancelAnimationFrame(romajiCaretRafRef.current);
      romajiCaretRafRef.current = null;
    }
  };
  useEffect(() => () => cancelRomajiCaretRaf(), []);

  const currentIndex = roundIndices[idx];
  const current = currentIndex !== undefined ? drills[currentIndex] : undefined;

  const startNewRound = () => {
    cancelRomajiCaretRaf();
    const indexedPool = drills.map((drill, index) => ({
      index,
      prompt: drill.prompt,
      hint: drill.hint,
    }));
    const { round: nextRound, nextSeenIndices } = drawDrillRound(
      indexedPool,
      roundSize,
      seenIndices,
      Math.random,
      { language }
    );
    setRoundIndices(nextRound.map((entry) => entry.index));
    setSeenIndices(nextSeenIndices);
    setIdx(0);
    setInput("");
    setChecked(null);
    setParticleHint(null);
    setScore(0);
    setDone(false);
  };

  const handleCheck = () => {
    if (!current || !input.trim()) return;
    cancelRomajiCaretRaf();
    const finalInput = language === "JP" ? finalizeJapaneseRomaji(input) : input;
    if (finalInput !== input) setInput(finalInput);
    const res = checkFormationAnswerWithDetail(
      finalInput,
      current.accepted,
      language,
      current.displayAnswer
    );
    if (!res.passed && res.particleTypingHint) {
      setParticleHint(res.particleTypingHint);
      return;
    }
    setParticleHint(null);
    setChecked({ correct: res.passed, accentHint: res.accentHint });
    if (res.passed) setScore((s) => s + 1);
  };

  const handleNext = () => {
    cancelRomajiCaretRaf();
    setInput("");
    setChecked(null);
    setParticleHint(null);
    if (idx + 1 >= roundIndices.length) {
      setDone(true);
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (!open) {
    return (
      <div className="pt-1">
        <button
          type="button"
          onClick={() => {
            startNewRound();
            setOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
        >
          {isPt ? `Treino rápido (${roundSize})` : `Quick drill (${roundSize})`}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-[var(--nook-ink)]">
          {isPt ? "Treino rápido" : "Quick drill"}
        </span>
        <div className="flex items-center gap-2.5">
          {!done && (
            <span className="font-mono text-[var(--nook-ink-subtle)]">
              {idx + 1} / {roundIndices.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              cancelRomajiCaretRaf();
              setOpen(false);
            }}
            className="text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
          >
            {isPt ? "Ocultar" : "Hide"}
          </button>
        </div>
      </div>

      {done ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span className="text-[var(--nook-ink)]">
            {isPt ? "Concluído: " : "Done: "}
            <span className="font-semibold text-[var(--nook-accent)]">
              {score}/{roundIndices.length}
            </span>{" "}
            {isPt ? "acertos" : "right"}
          </span>
          <button
            type="button"
            onClick={startNewRound}
            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
          >
            {drills.length > roundSize
              ? isPt
                ? `Fazer mais ${roundSize}`
                : `Try ${roundSize} new ones`
              : isPt
                ? "Tentar de novo"
                : "Try again"}
          </button>
        </div>
      ) : (
        current && (
          <div className="space-y-2.5">
            <div className="space-y-0.5">
              <div className="text-sm font-medium leading-loose text-[var(--nook-ink)]">
                {current.promptRuby ? (
                  <RubyText
                    text={current.promptRuby}
                    studiedKanji={studiedKanji}
                    masteredWords={masteredWords}
                  />
                ) : language === "JP" ? (
                  <RubyText
                    text={current.prompt}
                    studiedKanji={studiedKanji}
                    masteredWords={masteredWords}
                  />
                ) : (
                  current.prompt
                )}
              </div>
              {current.hint && (
                <div className="text-[11px] leading-relaxed text-[var(--nook-ink-subtle)]">
                  {language === "JP" ? (
                    <RubyText
                      text={current.hint}
                      studiedKanji={studiedKanji}
                      masteredWords={masteredWords}
                    />
                  ) : (
                    current.hint
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={input}
                readOnly={checked !== null}
                onChange={(e) => {
                  if (checked !== null) return;
                  cancelRomajiCaretRaf();
                  if (particleHint) setParticleHint(null);
                  const raw = e.target.value;
                  const isComposing = Boolean(
                    (e.nativeEvent as InputEvent | undefined)?.isComposing
                  );
                  if (language !== "JP" || isComposing) {
                    setInput(raw);
                    return;
                  }
                  const target = e.currentTarget;
                  const caret = target.selectionStart ?? raw.length;
                  const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
                  setInput(value);
                  if (value !== raw) {
                    romajiCaretRafRef.current = requestAnimationFrame(() => {
                      romajiCaretRafRef.current = null;
                      try {
                        if (document.activeElement === target && target.value === value) {
                          const pos = Math.min(nextCaret, value.length);
                          target.setSelectionRange(pos, pos);
                        }
                      } catch {
                        // Ignore selection errors
                      }
                    });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229 || e.repeat) return;
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (checked === null) handleCheck();
                    else handleNext();
                  }
                }}
                placeholder={
                  language === "JP"
                    ? isPt
                      ? "Digite em romaji, hiragana ou kanji..."
                      : "Type in romaji, hiragana, or kanji..."
                    : isPt
                      ? "Digite a forma conjugada..."
                      : "Type the conjugated form..."
                }
                className="min-w-0 flex-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-sm text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none disabled:opacity-75"
              />
              {checked === null ? (
                <button
                  type="button"
                  disabled={!input.trim()}
                  onClick={handleCheck}
                  className="shrink-0 rounded-lg bg-[var(--nook-accent)] px-3.5 py-1.5 font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                >
                  {isPt ? "Verificar" : "Check"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="shrink-0 rounded-lg bg-[var(--nook-accent)] px-3.5 py-1.5 font-semibold text-[var(--nook-accent-ink)]"
                >
                  {idx + 1 >= roundIndices.length
                    ? isPt
                      ? "Finalizar"
                      : "Finish"
                    : isPt
                      ? "Próximo"
                      : "Next"}
                </button>
              )}
            </div>

            {particleHint && checked === null && (
              <div
                role="status"
                className="rounded-lg border border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--nook-ink)]"
              >
                <strong className="font-semibold text-[var(--nook-warn)]">
                  {isPt ? "Dica de digitação:" : "Typing tip:"}
                </strong>{" "}
                {isPt ? (
                  <>
                    Digite{" "}
                    <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                      {particleHint.romajiKey}
                    </code>{" "}
                    para a partícula{" "}
                    <strong className="font-semibold">{particleHint.expectedParticle}</strong> e
                    verifique de novo.
                  </>
                ) : (
                  <>
                    Type{" "}
                    <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                      {particleHint.romajiKey}
                    </code>{" "}
                    for the particle{" "}
                    <strong className="font-semibold">{particleHint.expectedParticle}</strong>, then
                    check again.
                  </>
                )}
              </div>
            )}

            {checked && (
              checked.accentHint ? (
                <ClozeFeedbackCard
                  passed={checked.correct}
                  feedback=""
                  expectedDisplay={current.displayAnswer}
                  acceptedAnswers={current.accepted}
                  typedAnswer={input}
                  accentHint={checked.accentHint}
                  language={language}
                />
              ) : (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    checked.correct
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                      : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
                  }`}
                >
                  {checked.correct ? (
                    <span className="font-medium">
                      {isPt ? "Correto" : "Correct"}:{" "}
                      {language === "JP" ? (
                        <RubyText text={current.displayAnswer} showAll />
                      ) : (
                        current.displayAnswer
                      )}
                    </span>
                  ) : (
                    (() => {
                      const jpExpected =
                        language === "JP"
                          ? resolveJpClozeInlineCorrection(
                              input,
                              current.displayAnswer,
                              current.accepted
                            )
                          : null;
                      return (
                        <span>
                          {isPt ? "Esperado: " : "Expected: "}
                          <strong className="font-semibold text-[var(--nook-ink)]">
                            {jpExpected ? (
                              jpExpected.useRuby ? (
                                <RubyText
                                  text={jpExpected.text}
                                  reading={jpExpected.reading}
                                  showAll
                                />
                              ) : (
                                jpExpected.text
                              )
                            ) : (
                              current.displayAnswer
                            )}
                          </strong>
                        </span>
                      );
                    })()
                  )}
                </div>
              )
            )}
          </div>
        )
      )}
    </div>
  );
}

function GrammarPointCard({
  index,
  showIndex = true,
  point,
  language,
  studiedKanji,
  masteredWords,
  fromEssays,
  locale,
}: {
  index: number;
  showIndex?: boolean;
  point: GrammarPoint;
  language: "JP" | "FR";
  studiedKanji: Set<string>;
  masteredWords: MasteredJapaneseWords;
  fromEssays: boolean;
  locale: UiLocale;
}) {
  const isPt = locale === "pt";
  const [showFormation, setShowFormation] = useState(false);

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-2">
          {showIndex && (
            <span className="font-mono text-xs text-[var(--nook-accent)]">{index + 1}.</span>
          )}
          <h3 className="text-sm font-semibold leading-loose text-[var(--nook-ink)]">
            {language === "JP" ? (
              <RubyText text={point.pattern} showAll />
            ) : (
              point.pattern
            )}
          </h3>
        </div>
        <p className="text-xs leading-loose text-[var(--nook-ink-muted)]">
          {language === "JP" ? (
            <RubyText text={point.summary} showAll />
          ) : (
            point.summary
          )}
        </p>
      </div>

      {/* Expandable step-by-step formation / conjugation guide + quick drill */}
      {point.formation && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowFormation((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
          >
            <span>{isPt ? "Como formar" : "How to form it"}</span>
            <span className="text-[var(--nook-ink-muted)]">{showFormation ? "▴" : "▾"}</span>
          </button>

          {showFormation && (
            <div className="space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-xs">
              <p className="leading-relaxed text-[var(--nook-ink)]">
                {language === "JP" ? (
                  <RubyText text={point.formation.rule} showAll />
                ) : (
                  point.formation.rule
                )}
              </p>
              {point.formation.exampleVerb && (
                <div className="font-mono text-[var(--nook-accent)]">
                  {language === "JP" ? (
                    <RubyText text={point.formation.exampleVerb} showAll />
                  ) : (
                    point.formation.exampleVerb
                  )}
                </div>
              )}
              <div className="divide-y divide-[var(--nook-border)] rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                {point.formation.rows.map((row) => {
                  const isShortRow = row.label.length <= 24 && row.value.length <= 42;
                  return (
                    <div
                      key={row.label}
                      className={
                        isShortRow
                          ? "flex items-baseline justify-between gap-3 px-3 py-1.5"
                          : "flex flex-col gap-0.5 px-3 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                      }
                    >
                      <span className="shrink-0 text-[var(--nook-ink-muted)]">
                        {row.label}
                      </span>
                      <span
                        className={`leading-relaxed font-medium text-[var(--nook-ink)] ${
                          isShortRow ? "text-right" : "sm:text-right"
                        }`}
                      >
                        {language === "JP" ? (
                          <RubyText text={row.value} showAll />
                        ) : (
                          row.value
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
              {point.formation.irregularTables && point.formation.irregularTables.length > 0 ? (
                <FormationIrregularsCarousel
                  tables={point.formation.irregularTables}
                  locale={locale}
                />
              ) : (
                point.formation.irregulars && (
                  <p className="leading-relaxed text-[var(--nook-ink-muted)]">
                    {language === "JP" ? (
                      <RubyText text={point.formation.irregulars} showAll />
                    ) : (
                      point.formation.irregulars
                    )}
                  </p>
                )
              )}
              {point.formation.drills && point.formation.drills.length > 0 && (
                <FormationQuickDrill
                  drills={point.formation.drills}
                  language={language}
                  studiedKanji={studiedKanji}
                  masteredWords={masteredWords}
                  locale={locale}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Example sentences */}
      {point.examples.length > 0 && (
        <div className="space-y-2 border-t border-[var(--nook-border)] pt-3">
          {point.examples.map((ex, i) => (
            <div key={i} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <div className="text-sm leading-loose text-[var(--nook-ink)]">
                  {language === "JP" ? (
                    <RubyText text={ex.text} showAll />
                  ) : (
                    ex.text
                  )}
                </div>
                <div className="text-xs text-[var(--nook-ink-muted)]">{ex.translation}</div>
              </div>
              <button
                type="button"
                onClick={() => speakText(ex.text, language)}
                aria-label={isPt ? "Ouvir exemplo" : "Listen to example"}
                title={isPt ? "Ouvir" : "Listen"}
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Subtle clickable prerequisite / related lesson links (no arrow icon, no blue text hover) */}
      {point.relatedLessons && point.relatedLessons.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--nook-border)] pt-3 text-xs">
          <span className="text-[var(--nook-ink-subtle)]">
            {isPt ? "Baseado em:" : "Built on:"}
          </span>
          {point.relatedLessons.map((rel) => {
            const defiLessonIdx = findDefiSubLessonIndexByLabel(
              rel.unitId,
              rel.sourceLabel ?? rel.label
            );
            const relHref = buildDefiLessonHref(
              rel.unitId,
              defiLessonIdx,
              fromEssays ? { from: "essays" } : undefined
            );
            return (
              <Link
                key={`${rel.unitId}-${rel.sourceLabel ?? rel.label}`}
                href={relHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
              >
                <span className="font-medium text-[var(--nook-ink)]">{rel.label}</span>
                <span className="font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                  {rel.unitCode}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function subscribeLocationPathname(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", onStoreChange);
  return () => {
    window.removeEventListener("popstate", onStoreChange);
  };
}

function getLocationLessonUnitId(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const match = window.location.pathname.match(/^\/lessons\/([^/?#]+)/);
  if (!match) return fallback;
  try {
    return decodeURIComponent(match[1]) || fallback;
  } catch {
    return match[1] || fallback;
  }
}

function LessonRecapContent() {
  const params = useParams<{ unitId: string }>();
  const searchParams = useSearchParams();
  const routeUnitId = params?.unitId ?? "";
  const unitId = useSyncExternalStore(
    subscribeLocationPathname,
    () => getLocationLessonUnitId(routeUnitId),
    () => routeUnitId
  );
  const fromEssays = searchParams.get("from") === "essays";
  const rawLessonParam = searchParams.get("lesson");

  const {
    state,
    hydrated,
    hasLocalCache,
    cloudUser,
    cloudSyncReady,
    units,
    allItems,
    canSpeak,
    snoozeSpeakOneHour,
    canListen,
    aiAllowed,
    getLessonKaiwaAudioUrl,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [practicing, setPracticing] = useState(
    () => searchParams.get("practice") === "1"
  );
  const pushedPracticeRef = useRef(false);
  const [selectedKanjiState, setSelectedKanjiState] = useState<{ unitId: string; idx: number }>({
    unitId,
    idx: 0,
  });
  const [kaiwaAudio, setKaiwaAudio] = useState<{
    unitId: string;
    userId: string;
    url: string | null;
  } | null>(null);

  const practiceParam = searchParams.get("practice");
  useEffect(() => {
    const syncPractice = () => {
      const active = new URLSearchParams(window.location.search).get("practice") === "1";
      setPracticing(active);
      if (!active) pushedPracticeRef.current = false;
    };
    syncPractice();
    window.addEventListener("popstate", syncPractice);
    return () => window.removeEventListener("popstate", syncPractice);
  }, [practiceParam]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [practicing]);

  const enterPractice = () => {
    setPracticing(true);
    window.scrollTo(0, 0);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("practice", "1");
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
      pushedPracticeRef.current = true;
    } catch {
      // Ignore history API errors
    }
  };

  const exitPractice = () => {
    window.scrollTo(0, 0);
    try {
      const hasParam = new URLSearchParams(window.location.search).has("practice");
      if (pushedPracticeRef.current && hasParam) {
        pushedPracticeRef.current = false;
        window.history.back();
        return;
      }
      if (hasParam) {
        const url = new URL(window.location.href);
        url.searchParams.delete("practice");
        window.history.replaceState(null, "", `${url.pathname}${url.search}`);
      }
    } catch {
      // Ignore history API errors
    }
    pushedPracticeRef.current = false;
    setPracticing(false);
  };

  const clearRememberedLesson = () => {
    try {
      window.sessionStorage.removeItem(LAST_LESSON_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const unit = useMemo(
    () => units.find((u) => u.id === unitId) ?? null,
    [units, unitId]
  );

  const allUnitItems = useMemo(
    () => allItems.filter((item) => item.unitId === unitId),
    [allItems, unitId]
  );

  const unitItems = useMemo(
    () =>
      allUnitItems
        .filter((item) => aiAllowed || !isAiOnlyExerciseType(item.exerciseType))
        .map((item) => {
          const overrides = Object.hasOwn(state.reviewStates, item.id)
            ? state.reviewStates[item.id]?.customOverrides
            : undefined;
          if (
            overrides &&
            (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") &&
            item.payload &&
            typeof item.payload === "object"
          ) {
            const p = item.payload as VocabPayload;
            const baseWord = typeof p.word === "string" ? p.word : "";
            const baseMeaning = typeof p.meaning === "string" ? p.meaning : "";
            const overrideFront = overrides.front?.trim();
            const overrideMeaning = resolveCustomOverrideMeaning(overrides, locale);
            const frontChanged = Boolean(overrideFront && overrideFront !== baseWord.trim());
            if (overrideFront || overrideMeaning) {
              const nextPayload: VocabPayload = {
                ...p,
                word: overrideFront || baseWord,
                meaning: overrideMeaning || baseMeaning,
                ...(frontChanged ? { reading: "", kanjiRuby: undefined } : {}),
              };
              return { ...item, payload: nextPayload };
            }
          }
          return item;
        }),
    [allUnitItems, aiAllowed, locale, state.reviewStates]
  );

  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems, studiedKanji),
    [state.reviewStates, allItems, studiedKanji]
  );

  const [ptRecapsReady, setPtRecapsReady] = useState(() =>
    areLessonRecapPtOverlaysLoaded()
  );
  const [ptRecapsVersion, setPtRecapsVersion] = useState(0);

  useEffect(() => {
    if (locale !== "pt" || (ptRecapsReady && areLessonRecapPtOverlaysLoaded())) return;
    let cancelled = false;
    const load = () => {
      void loadLessonRecapPtOverlays()
        .then(() => {
          if (!cancelled) {
            setPtRecapsReady(true);
            setPtRecapsVersion((v) => v + 1);
          }
        })
        .catch(() => {
          if (!cancelled) setPtRecapsReady(true);
        });
    };
    load();
    window.addEventListener("online", load);
    return () => {
      cancelled = true;
      window.removeEventListener("online", load);
    };
  }, [locale, ptRecapsReady, ptRecapsVersion]);

  const recap = useMemo(() => {
    void ptRecapsReady;
    void ptRecapsVersion;
    return unit ? localizeLessonRecap(unit.id, getLessonRecap(unit.id), locale) : null;
  }, [unit, locale, ptRecapsReady, ptRecapsVersion]);

  const isDefi = unit?.track === "defi";
  const unitStatus = unit ? (state.unitStates[unit.id] ?? "locked") : "locked";

  const defiSubLessons = useMemo(
    () => (unit && isDefi ? getDefiSubLessons(unit.id, allUnitItems) : []),
    [unit, isDefi, allUnitItems]
  );

  const activeDefiLessonIdx = useMemo(() => {
    if (!unit || !isDefi) return 0;
    return resolveDefiSubLessonIndex(unit.id, rawLessonParam, {
      unitStatus,
      defiUnlockedLessons: state.settings.defiUnlockedLessons,
      defiSprintLessons: state.settings.defiSprintLessons,
      defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
    });
  }, [
    unit,
    isDefi,
    rawLessonParam,
    unitStatus,
    state.settings.defiUnlockedLessons,
    state.settings.defiSprintLessons,
    state.settings.defiVocabPrepLessons,
  ]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [unitId, activeDefiLessonIdx, practicing]);

  const activeDefiSub = isDefi
    ? (defiSubLessons[activeDefiLessonIdx] ?? defiSubLessons[0] ?? null)
    : null;

  const displayCode =
    unit && isDefi && activeDefiSub
      ? `Défi ${activeDefiSub.code}`
      : (unit?.code ?? "");

  const defiUnitMatch = isDefi && unit ? /^defi-(\d+)-(\d+)$/i.exec(unit.id) : null;
  const recapHeaderCode =
    defiUnitMatch && activeDefiSub
      ? `Défi ${defiUnitMatch[1]} U${defiUnitMatch[2]} ${activeDefiSub.code}`
      : displayCode;

  const displayTitle =
    unit && isDefi && activeDefiSub
      ? formatDefiLessonTitle(unit.title, activeDefiSub, locale)
      : (unit?.title ?? "");

  const visibleGrammarPoints = useMemo(() => {
    const allPoints = recap?.grammarPoints ?? [];
    if (!isDefi || !activeDefiSub) return allPoints;
    const singlePoint = allPoints[activeDefiSub.index];
    return singlePoint ? [singlePoint] : [];
  }, [recap, isDefi, activeDefiSub]);

  // Remember this lesson inside the Lessons tab across tab switches (Essays <-> Lessons, Study <-> Lessons)
  useEffect(() => {
    if (!unit) return;
    try {
      const rememberedPath =
        isDefi && activeDefiSub
          ? buildDefiLessonHref(unit.id, activeDefiSub.index)
          : `/lessons/${unit.id}`;
      window.sessionStorage.setItem(LAST_LESSON_STORAGE_KEY, rememberedPath);
      window.dispatchEvent(
        new CustomEvent("nook:lesson-path-change", { detail: { path: rememberedPath } })
      );
    } catch {
      // Ignore storage errors
    }
  }, [unit, isDefi, activeDefiSub]);

  // For BKB & Kana units: extract every write card and (for BKB) its related compound words
  const bkbKanjiEntries = useMemo(() => {
    if (!unit || (unit.track !== "bkb" && unit.track !== "kana")) return [];
    const kanjiItems = unitItems.filter((i) => i.exerciseType === "kanji");
    const vocabItems = unitItems.filter(
      (i) => i.exerciseType === "vocab" || i.exerciseType === "kanji_read"
    );

    return kanjiItems.map((ki) => {
      const p = ki.payload as Partial<KanjiPayload> | undefined;
      const targetKanji = typeof p?.targetKanji === "string" ? p.targetKanji : "";
      const promptKana = typeof p?.promptKana === "string" ? p.promptKana : "";
      const promptMeaning = typeof p?.promptMeaning === "string" ? p.promptMeaning : "";
      const fullWord = typeof p?.fullWord === "string" ? p.fullWord : "";
      const relatedWords = vocabItems
        .map((v) => v.payload as Partial<VocabPayload> | undefined)
        .filter(
          (vp): vp is VocabPayload =>
            Boolean(
              vp &&
                typeof vp === "object" &&
                typeof vp.word === "string" &&
                targetKanji &&
                vp.word.includes(targetKanji)
            )
        );
      return {
        id: ki.id,
        char: targetKanji,
        promptKana,
        meaning: promptMeaning,
        fullWord,
        strokeCount: typeof p?.strokeCount === "number" ? p.strokeCount : 0,
        words: relatedWords,
      };
    });
  }, [unit, unitItems]);

  // Optional private Kaiwa audio for MNN lessons
  useEffect(() => {
    const userId = cloudUser?.id ?? null;
    if (!unit || unit.track !== "mnn" || !userId) return;
    let cancelled = false;
    void getLessonKaiwaAudioUrl(unit.id)
      .then((url) => {
        if (!cancelled) setKaiwaAudio({ unitId: unit.id, userId, url });
      })
      .catch(() => {
        if (!cancelled) setKaiwaAudio({ unitId: unit.id, userId, url: null });
      });
    return () => {
      cancelled = true;
    };
  }, [unit, cloudUser?.id, getLessonKaiwaAudioUrl]);

  const { setPageContext } = useAsk();

  // Keep global Ask drawer aware of the current Lesson Recap when not inside the practice deck
  useEffect(() => {
    if (!unit || practicing) return;
    const grammarList = visibleGrammarPoints.map((g) => g.pattern);
    setPageContext({
      label: `${t.nav.lessons}: ${displayCode}`,
      threadKey: getLessonRecapThreadKey(
        unit.id,
        isDefi && activeDefiSub ? activeDefiSub.index : undefined
      ),
      contextText: JSON.stringify({
        unit: `${displayCode}: ${displayTitle}`,
        mode: "Lesson recap",
        grammarPoints: grammarList,
      }),
      language: unit.language,
      quickPrompts: isPt
        ? ["Resuma a gramática desta lição", "Dê mais exemplos de uso", "Quais erros comuns evitar aqui?"]
        : ["Summarize this lesson’s grammar", "Give more usage examples", "What common mistakes should I avoid here?"],
    });
    return () => setPageContext(null);
  }, [
    activeDefiSub,
    displayCode,
    displayTitle,
    isDefi,
    isPt,
    practicing,
    setPageContext,
    t.nav.lessons,
    unit,
    visibleGrammarPoints,
  ]);

  const practiceItems = useMemo(() => {
    const base =
      isDefi && activeDefiSub
        ? (() => {
            const allowed = new Set(activeDefiSub.itemIds);
            return unitItems.filter((item) => allowed.has(item.id));
          })()
        : unitItems;
    return base.filter(
      (item) =>
        (canListen || item.exerciseType !== "listen") &&
        (canSpeak || item.exerciseType !== "speak")
    );
  }, [isDefi, activeDefiSub, unitItems, canListen, canSpeak]);

  const kaiwaAudioUrl =
    unit?.track === "mnn" &&
    cloudUser?.id &&
    kaiwaAudio?.unitId === unit.id &&
    kaiwaAudio?.userId === cloudUser.id
      ? kaiwaAudio.url
      : null;

  if (!hydrated || (!hasLocalCache && !cloudSyncReady) || (locale === "pt" && !ptRecapsReady)) {
    return (
      <div className="space-y-5" aria-hidden="true">
        <div className="h-10 w-40 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="min-h-[260px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6" />
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center">
        <div className="text-sm font-semibold text-[var(--nook-ink)]">
          {isPt ? "Lição não encontrada" : "Lesson not found"}
        </div>
        <Link
          href="/lessons"
          onClick={clearRememberedLesson}
          className="inline-flex rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink)]"
        >
          ← {isPt ? "Voltar para Lições" : "Back to Lessons"}
        </Link>
      </div>
    );
  }

  const practiceUnit =
    isDefi && activeDefiSub
      ? { ...unit, code: displayCode, title: displayTitle }
      : unit;

  if (practicing) {
    return (
      <LessonPracticeDeck
        key={`${cloudUser?.id ?? "local"}-${unit.id}-${isDefi && activeDefiSub ? activeDefiSub.index : "all"}`}
        unit={practiceUnit}
        items={practiceItems}
        studiedKanji={studiedKanji}
        masteredWords={masteredWords}
        autoGuidedKanji={state.settings.autoGuidedKanji}
        canListen={canListen}
        autoPlayAudio={Boolean(state.settings.autoPlayAudio)}
        aiAllowed={aiAllowed}
        onCantSpeakNow={snoozeSpeakOneHour}
        onBackToRecap={exitPractice}
      />
    );
  }

  const activeKanjiIdx =
    selectedKanjiState.unitId === unitId && selectedKanjiState.idx < bkbKanjiEntries.length
      ? selectedKanjiState.idx
      : 0;
  const selectedKanji = bkbKanjiEntries[activeKanjiIdx] ?? null;

  return (
    <div className="space-y-6">
      {/* Top breadcrumb */}
      <div className="space-y-3">
        <div className="text-xs">
          <Link
            href={fromEssays ? "/desk?tab=essays" : "/lessons"}
            onClick={() => {
              if (!fromEssays) clearRememberedLesson();
            }}
            className="font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
          >
            {fromEssays
              ? `← ${t.lessons.backToEssays}`
              : `← ${t.lessons.backToLessons} (${getBookName(unit.track, locale)})`}
          </Link>
        </div>

        <div className="space-y-1">
          <div className="font-mono text-xs text-[var(--nook-ink-muted)]">
            {recapHeaderCode} {t.lessons.recap}
          </div>
          <h1 className="text-lg font-semibold leading-snug text-[var(--nook-ink)]">
            {displayTitle}
          </h1>
        </div>
      </div>

      {/* Optional MNN Kaiwa audio player */}
      {kaiwaAudioUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-3">
          <span className="text-xs font-medium text-[var(--nook-ink-muted)]">
            {unit.code}: {isPt ? "Áudio do Kaiwa" : "Kaiwa dialogue audio"}
          </span>
          <audio
            controls
            preload="none"
            src={kaiwaAudioUrl}
            onError={() => setKaiwaAudio(null)}
            className="h-8 max-w-full"
          />
        </div>
      )}

      {/* BKB Kanji & Kana Grid Recap */}
      {unit.track === "bkb" || unit.track === "kana" ? (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <h2 className="font-semibold text-[var(--nook-ink)]">
              {unit.track === "kana"
                ? isPt
                  ? `Kana em ${unit.code} (${bkbKanjiEntries.length})`
                  : `Kana in ${unit.code} (${bkbKanjiEntries.length})`
                : isPt
                  ? `Kanjis em ${unit.code} (${bkbKanjiEntries.length})`
                  : `Kanji in ${unit.code} (${bkbKanjiEntries.length})`}
            </h2>
            <span className="text-[var(--nook-ink-subtle)]">
              {unit.track === "kana"
                ? isPt
                  ? "Toque em um caractere para ver o número de traços"
                  : "Tap a character to see its stroke count"
                : isPt
                  ? "Toque em um kanji para ver palavras com ele"
                  : "Tap a kanji to see its words"}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {bkbKanjiEntries.map((k, i) => {
              const active = i === activeKanjiIdx;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKanjiState({ unitId, idx: i })}
                  className={`flex min-w-0 flex-col items-center rounded-xl border p-2.5 text-center transition-colors ${
                    active
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                      : "border-[var(--nook-border)] bg-[var(--nook-surface)] hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                  }`}
                >
                  <span className="text-2xl font-semibold leading-tight text-[var(--nook-ink)]">
                    {k.char}
                  </span>
                  <span className="mt-1 max-w-full truncate text-[11px] text-[var(--nook-ink-muted)]">
                    {k.meaning.trim() ? k.meaning.split(",")[0] : k.promptKana}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedKanji && (
            <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-3xl font-semibold text-[var(--nook-ink)]">
                    {selectedKanji.char}
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[var(--nook-ink)]">
                      {selectedKanji.meaning.trim()
                        ? `${selectedKanji.fullWord} (${selectedKanji.meaning})`
                        : selectedKanji.fullWord}
                    </div>
                    <div className="text-xs text-[var(--nook-accent)]">
                      {selectedKanji.promptKana}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-0.5 text-xs text-[var(--nook-ink-muted)]">
                  {selectedKanji.strokeCount}{" "}
                  {isPt
                    ? selectedKanji.strokeCount === 1
                      ? "traço"
                      : "traços"
                    : selectedKanji.strokeCount === 1
                      ? "stroke"
                      : "strokes"}
                </span>
              </div>

              {selectedKanji.words.length > 0 && (
                <div className="space-y-1.5 border-t border-[var(--nook-border)] pt-3">
                  <div className="text-xs font-medium text-[var(--nook-ink-subtle)]">
                    {isPt ? "Palavras desta lição" : "Words in this lesson"}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {selectedKanji.words.slice(0, 12).map((w, idx) => (
                      <div
                        key={`${w.word}-${idx}`}
                        className="flex items-baseline justify-between gap-2 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-[var(--nook-ink)]">{w.word}</span>
                          {w.reading && (
                            <span className="ml-1.5 text-[var(--nook-accent)]">{w.reading}</span>
                          )}
                        </div>
                        <span className="truncate text-[var(--nook-ink-muted)]">{w.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        /* MNN and Défi Grammar Recap */
        <section className="space-y-3">
          {visibleGrammarPoints.length > 0 ? (
            visibleGrammarPoints.map((pt, idx) => (
              <GrammarPointCard
                key={`${cloudUser?.id ?? "local"}-${unit.id}-${isDefi && activeDefiSub ? activeDefiSub.index : idx}`}
                index={idx}
                showIndex={visibleGrammarPoints.length > 1}
                point={pt}
                language={unit.language}
                studiedKanji={studiedKanji}
                masteredWords={masteredWords}
                fromEssays={fromEssays}
                locale={locale}
              />
            ))
          ) : (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 text-xs text-[var(--nook-ink-muted)]">
              {isPt
                ? `Resumo gramatical em breve para ${displayCode}.`
                : `Grammar summary coming soon for ${displayCode}.`}
            </div>
          )}
        </section>
      )}

      {/* Bottom Study button (stays inside Lessons tab) */}
      {practiceItems.length > 0 && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              {isPt ? `Cartões de ${displayCode}` : `${displayCode} cards`}
            </div>
            <div className="text-xs text-[var(--nook-ink-muted)]">
              {isPt
                ? `${practiceItems.length} ${practiceItems.length === 1 ? "cartão pronto" : "cartões prontos"} para praticar`
                : `${practiceItems.length} ${practiceItems.length === 1 ? "card" : "cards"} ready to practice`}
            </div>
          </div>

          <button
            type="button"
            onClick={enterPractice}
            className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {t.lessons.practiceLesson}
          </button>
        </section>
      )}
    </div>
  );
}

export default function LessonRecapPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 text-xs text-[var(--nook-ink-muted)]">
          ...
        </div>
      }
    >
      <LessonRecapContent />
    </Suspense>
  );
}
