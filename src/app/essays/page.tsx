"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import {
  CHAT_PROMPT_PREFIX,
  ChatPracticePanel,
} from "@/components/essays/ChatPracticePanel";
import { getStudiedBkbKanjiSet } from "@/lib/furigana";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
} from "@/lib/romaji";
import type { EssayGradingResult, Language } from "@/types/nook";

type PromptToken =
  | { text: string }
  | { word: string; reading: string; meaning: string };

interface GrammarNudgeLink {
  label: string;
  unitId: string;
  unitCode: string;
}

interface StructuredJpEssayPrompt {
  tokens: PromptToken[];
  nudges: GrammarNudgeLink[];
}

interface StructuredFrEssayPrompt {
  text: string;
  nudges: GrammarNudgeLink[];
}

const JP_ESSAY_PROMPTS: StructuredJpEssayPrompt[] = [
  {
    tokens: [
      { word: "最近", reading: "さいきん", meaning: "recently, lately" },
      { text: "あった" },
      { word: "少し", reading: "すこし", meaning: "a little, slightly" },
      { word: "困った", reading: "こまった", meaning: "troubling, difficult (from 困る)" },
      { word: "出来事", reading: "できごと", meaning: "incident, event, happening" },
      { text: "と、どう" },
      { word: "解決", reading: "かいけつ", meaning: "solution, resolution (〜する: to solve)" },
      { text: "したかについて" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜てしまいました", unitId: "mnn-29", unitCode: "MNN L29" },
      { label: "〜たほうがいいです", unitId: "mnn-32", unitCode: "MNN L32" },
    ],
  },
  {
    tokens: [
      { word: "休み", reading: "やすみ", meaning: "holiday, day off" },
      { text: "の" },
      { word: "日", reading: "ひ", meaning: "day" },
      { text: "に" },
      { word: "友達", reading: "ともだち", meaning: "friend" },
      { text: "や" },
      { word: "家族", reading: "かぞく", meaning: "family" },
      { text: "とどこへ" },
      { word: "行きたい", reading: "いきたい", meaning: "want to go (from 行く)" },
      { text: "ですか。" },
      { word: "予定", reading: "よてい", meaning: "plan, schedule" },
      { text: "や" },
      { word: "理由", reading: "りゆう", meaning: "reason" },
      { text: "を" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜ようと思っています", unitId: "mnn-31", unitCode: "MNN L31" },
      { label: "もし〜たら", unitId: "mnn-25", unitCode: "MNN L25" },
    ],
  },
  {
    tokens: [
      { word: "毎日", reading: "まいにち", meaning: "every day" },
      { word: "続けている", reading: "つづけている", meaning: "continuing, keeping up (from 続ける)" },
      { word: "小さな", reading: "ちいさな", meaning: "small, little" },
      { word: "習慣", reading: "しゅうかん", meaning: "habit, custom" },
      { text: "について" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜ようにしています", unitId: "mnn-36", unitCode: "MNN L36" },
      { label: "〜ながら", unitId: "mnn-28", unitCode: "MNN L28" },
    ],
  },
  {
    tokens: [
      { word: "最近", reading: "さいきん", meaning: "recently, lately" },
      { word: "見た", reading: "みた", meaning: "watched, saw (from 見る)" },
      { word: "映画", reading: "えいが", meaning: "movie, film" },
      { text: "や" },
      { word: "読んだ", reading: "よんだ", meaning: "read (past of 読む)" },
      { word: "本", reading: "ほん", meaning: "book" },
      { text: "について" },
      { word: "紹介", reading: "しょうかい", meaning: "introduction (〜する: to introduce)" },
      { text: "してください。" },
    ],
    nudges: [
      { label: "〜と思います", unitId: "mnn-21", unitCode: "MNN L21" },
      { label: "〜ので", unitId: "mnn-39", unitCode: "MNN L39" },
    ],
  },
  {
    tokens: [
      { word: "将来", reading: "しょうらい", meaning: "future" },
      { text: "の" },
      { word: "夢", reading: "ゆめ", meaning: "dream" },
      { text: "や、これから" },
      { word: "挑戦", reading: "ちょうせん", meaning: "challenge (〜する: to try / take on)" },
      { text: "したいことについて" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜つもりです・予定です", unitId: "mnn-31", unitCode: "MNN L31" },
      { label: "〜ために", unitId: "mnn-42", unitCode: "MNN L42" },
    ],
  },
];

const FR_ESSAY_PROMPTS: StructuredFrEssayPrompt[] = [
  {
    text: "Le journalisme lent ou la déconnexion numérique : qu’en pensez-vous ?",
    nudges: [
      { label: "bien que + subjonctif", unitId: "defi-3-5", unitCode: "Défi 3 U5" },
      { label: "en + gérondif", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
    ],
  },
  {
    text: "Racontez un changement récent dans votre routine et ce qu’il vous a apporté.",
    nudges: [
      { label: "imparfait vs passé composé", unitId: "defi-3-1", unitCode: "Défi 3 U1" },
      { label: "plus-que-parfait", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
    ],
  },
  {
    text: "Pensez-vous qu’il vaut mieux vivre dans une grande ville ou près de la nature ? Nuancez votre réponse.",
    nudges: [
      { label: "la mise en relief", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
      { label: "si + imparfait → conditionnel", unitId: "defi-3-3", unitCode: "Défi 3 U3" },
    ],
  },
];

function jpPromptToPlainText(prompt: StructuredJpEssayPrompt): string {
  return prompt.tokens.map((t) => ("text" in t ? t.text : t.word)).join("");
}

const DRAFT_KEY_PREFIX = "nook_essay_draft_";
const ESSAY_SESSION_KEY = "nook_essay_composer_session";

function InteractiveJpPrompt({ prompt }: { prompt: StructuredJpEssayPrompt }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState<{
    idx: number;
    word: string;
    reading: string;
    meaning: string;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!active) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActive(null);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [active]);

  const handleToggleWord = (
    idx: number,
    tok: { word: string; reading: string; meaning: string },
    target: HTMLButtonElement
  ) => {
    if (active?.idx === idx) {
      setActive(null);
      return;
    }
    const box = containerRef.current?.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const top = box ? rect.bottom - box.top + 6 : 44;
    const rawLeft = box ? rect.left - box.left : 12;
    const maxLeft = box ? Math.max(12, box.width - 252) : 12;
    const left = Math.max(12, Math.min(rawLeft, maxLeft));

    setActive({
      idx,
      word: tok.word,
      reading: tok.reading,
      meaning: tok.meaning,
      top,
      left,
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4"
    >
      <p className="text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
        {prompt.tokens.map((tok, idx) =>
          "text" in tok ? (
            <span key={idx}>{tok.text}</span>
          ) : (
            <button
              key={idx}
              type="button"
              onClick={(e) => handleToggleWord(idx, tok, e.currentTarget)}
              className={`cursor-pointer rounded px-0.5 underline decoration-dotted underline-offset-4 transition-colors ${
                active?.idx === idx
                  ? "bg-[var(--nook-accent-soft)] text-[var(--nook-ink)] decoration-[var(--nook-accent)]"
                  : "decoration-[var(--nook-ink-muted)] hover:bg-[var(--nook-accent-soft)] hover:decoration-[var(--nook-accent)]"
              }`}
            >
              {tok.word}
            </button>
          )
        )}
      </p>

      <div className="text-[11px] text-[var(--nook-ink-subtle)]">
        Tap any dotted kanji word for its reading &amp; meaning
      </div>

      {active && (
        <div
          style={{ top: active.top, left: active.left }}
          className="absolute z-20 w-60 max-w-[calc(100%-24px)] rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface-2)] px-3 py-2 text-xs shadow-xl"
        >
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-sm font-semibold text-[var(--nook-ink)]">{active.word}</span>
              <span className="font-medium text-[var(--nook-accent)]">{active.reading}</span>
            </div>
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close word gloss"
              className="text-sm leading-none text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            >
              ×
            </button>
          </div>
          <div className="mt-0.5 leading-relaxed text-[var(--nook-ink-muted)]">
            {active.meaning}
          </div>
        </div>
      )}
    </div>
  );
}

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

function startOfCurrentWeekMs(nowMs: number): number {
  const d = new Date(nowMs);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? 6 : day - 1;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - diffToMonday);
  return d.getTime();
}

export default function EssaysPage() {
  const {
    state,
    nowMs,
    langFilter,
    weakSpots,
    saveComposition,
    aiAllowed,
    aiStatusLoaded,
    cloudUser,
  } = useNook();
  const [tab, setTab] = useState<"essay" | "chat" | "archive">("essay");
  const [selectedLang, setSelectedLang] = useState<Language>(
    langFilter === "FR" ? "FR" : "JP"
  );
  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates),
    [state.unitStates]
  );
  const chatsThisWeek = useMemo(() => {
    const weekStart = startOfCurrentWeekMs(nowMs);
    return state.compositions.filter(
      (c) =>
        c.prompt.startsWith(CHAT_PROMPT_PREFIX) &&
        new Date(c.createdAt).getTime() >= weekStart
    ).length;
  }, [state.compositions, nowMs]);
  const [promptIdx, setPromptIdx] = useState(0);
  const [drafts, setDrafts] = useState<Record<Language, string>>({ JP: "", FR: "" });
  const [draftsLoaded, setDraftsLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<{
    language: Language;
    grading: EssayGradingResult;
  } | null>(null);

  // Restore saved drafts & prompt position on mount so visiting a Lesson recap never loses work
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const jpDraft = window.localStorage.getItem(`${DRAFT_KEY_PREFIX}JP`) ?? "";
        const frDraft = window.localStorage.getItem(`${DRAFT_KEY_PREFIX}FR`) ?? "";
        setDrafts({ JP: jpDraft, FR: frDraft });

        const rawSession = window.sessionStorage.getItem(ESSAY_SESSION_KEY);
        if (rawSession) {
          const parsed = JSON.parse(rawSession) as { lang?: Language; promptIdx?: number };
          if (parsed.lang === "JP" || parsed.lang === "FR") setSelectedLang(parsed.lang);
          if (typeof parsed.promptIdx === "number") setPromptIdx(parsed.promptIdx);
        }
      } catch {
        // Ignore storage errors
      }
      setDraftsLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeLang: Language = langFilter === "ALL" ? selectedLang : langFilter;
  const essayText = drafts[activeLang];
  const essayTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isComposingRef = useRef(false);

  const updateEssayText = (value: string) => {
    setDrafts((prev) => ({ ...prev, [activeLang]: value }));
    try {
      window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${activeLang}`, value);
    } catch {
      // Ignore quota errors
    }
  };

  const handleEssayChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const raw = e.target.value;
    if (activeLang !== "JP" || isComposingRef.current) {
      updateEssayText(raw);
      return;
    }

    const caret = e.target.selectionStart ?? raw.length;
    const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
    updateEssayText(value);

    if (value !== raw) {
      requestAnimationFrame(() => {
        const el = essayTextareaRef.current;
        if (el) {
          el.setSelectionRange(nextCaret, nextCaret);
        }
      });
    }
  };

  useEffect(() => {
    if (!draftsLoaded) return;
    try {
      window.sessionStorage.setItem(
        ESSAY_SESSION_KEY,
        JSON.stringify({ lang: activeLang, promptIdx })
      );
    } catch {
      // Ignore storage errors
    }
  }, [activeLang, promptIdx, draftsLoaded]);

  const currentJpPrompt = JP_ESSAY_PROMPTS[promptIdx % JP_ESSAY_PROMPTS.length];
  const currentFrPrompt = FR_ESSAY_PROMPTS[promptIdx % FR_ESSAY_PROMPTS.length];
  const currentPromptText =
    activeLang === "JP" ? jpPromptToPlainText(currentJpPrompt) : currentFrPrompt.text;
  const currentNudges =
    activeLang === "JP" ? currentJpPrompt.nudges : currentFrPrompt.nudges;

  const credits = state.settings.essayCredits;
  const canSubmit = aiAllowed && credits > 0 && essayText.trim().length >= 12 && !submitting;

  const langWeakSpots = weakSpots.filter((w) => w.item.language === activeLang).slice(0, 3);
  const visibleArchive = state.compositions.filter(
    (c) => langFilter === "ALL" || c.language === langFilter
  );

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const submittedText =
      activeLang === "JP" ? finalizeJapaneseRomaji(essayText.trim()) : essayText.trim();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/grade-essay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: activeLang,
          prompt: currentPromptText,
          essayText: submittedText,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Unable to grade essay right now.");
      }
      const grading = (await res.json()) as EssayGradingResult;
      saveComposition({
        language: activeLang,
        prompt: currentPromptText,
        essayText: submittedText,
        grading,
      });
      setLatestResult({ language: activeLang, grading });
      updateEssayText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit essay.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top controls: Essay | Chat | Archive + quiet weekly status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs font-medium">
          {(["essay", "chat", "archive"] as const).map((mode) => (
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
          {tab === "chat" ? (
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                {[0, 1].map((pip) => (
                  <span
                    key={pip}
                    className={`h-2 w-2 rounded-full ${
                      pip < chatsThisWeek
                        ? "bg-[var(--nook-accent)]"
                        : "border border-[var(--nook-border-strong)] bg-transparent"
                    }`}
                  />
                ))}
              </span>
              <span className={chatsThisWeek >= 2 ? "font-medium text-[var(--nook-accent)]" : ""}>
                {chatsThisWeek > 2
                  ? `${chatsThisWeek} this week`
                  : `${chatsThisWeek} of 2 this week`}
              </span>
            </div>
          ) : credits > 0 ? (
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

      {tab === "essay" ? (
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

          {activeLang === "JP" ? (
            <InteractiveJpPrompt key={promptIdx} prompt={currentJpPrompt} />
          ) : (
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-sm leading-relaxed text-[var(--nook-ink)]">
              {currentFrPrompt.text}
            </div>
          )}

          {/* Clickable Grammar Nudges -> Lesson Recap (no arrow icon, subtle surface shift on hover) */}
          {currentNudges.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[var(--nook-ink-muted)]">Try weaving in:</span>
              {currentNudges.map((nudge) => (
                <Link
                  key={`${nudge.unitId}-${nudge.label}`}
                  href={`/lessons/${nudge.unitId}?from=essays`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                >
                  <span className="font-medium text-[var(--nook-ink)]">{nudge.label}</span>
                  <span className="font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                    {nudge.unitCode}
                  </span>
                </Link>
              ))}
            </div>
          )}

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
            ref={essayTextareaRef}
            value={essayText}
            onChange={handleEssayChange}
            onCompositionStart={() => {
              isComposingRef.current = true;
            }}
            onCompositionEnd={(e) => {
              isComposingRef.current = false;
              updateEssayText(e.currentTarget.value);
            }}
            autoCapitalize="none"
            autoCorrect="off"
            rows={8}
            placeholder={
              activeLang === "JP"
                ? "Write freely in Japanese (romaji auto-converts to hiragana)..."
                : "Write freely in French..."
            }
            className="min-h-[220px] w-full resize-y rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />

          {aiStatusLoaded && !aiAllowed && (
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              <span className="font-medium text-[var(--nook-ink)]">AI essay grading is invite-only on this instance.</span>{" "}
              {cloudUser
                ? "Your account isn’t on the AI allowlist, so drafts save locally here without automated grading."
                : "Sign in via Settings with an approved account to grade essays — or use the prompts and grammar nudges here as a quiet scratchpad."}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--nook-ink-subtle)]">
              {activeLang === "JP"
                ? `${essayText.trim().length} characters`
                : `${essayText.trim() ? essayText.trim().split(/\s+/).length : 0} words`}
              {essayText.trim().length > 0 ? " · Draft saved" : ""}
            </span>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting
                ? "Grading..."
                : aiStatusLoaded && !aiAllowed
                  ? "AI grading is invite-only"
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
      ) : tab === "chat" ? (
        <ChatPracticePanel
          language={activeLang}
          langFilter={langFilter}
          onSelectLang={(l) => setSelectedLang(l)}
          studiedKanji={studiedKanji}
          aiAllowed={aiAllowed}
          aiStatusLoaded={aiStatusLoaded}
          isSignedIn={Boolean(cloudUser)}
          onSaveCompletedChat={(entry) =>
            saveComposition({ ...entry, kind: "chat" })
          }
          renderFeedback={(lang, grading) => (
            <GradingFeedback language={lang} grading={grading} />
          )}
        />
      ) : (
        <div className="space-y-4">
          {visibleArchive.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
              No archived essays or chats yet for this language filter.
            </div>
          ) : (
            visibleArchive.map((entry) => {
              const isChat = entry.prompt.startsWith(CHAT_PROMPT_PREFIX);
              const displayPrompt = isChat
                ? entry.prompt.slice(CHAT_PROMPT_PREFIX.length)
                : entry.prompt;
              return (
                <article
                  key={entry.id}
                  className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          isChat
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                            : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)]"
                        }`}
                      >
                        {isChat ? "Chat" : "Essay"}
                      </span>
                      <span className="font-mono">
                        {entry.language} ·{" "}
                        {new Date(entry.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <span className="font-medium text-[var(--nook-accent)]">
                      {entry.grading.accuracyScore}/100
                    </span>
                  </div>
                  <div className="text-xs italic text-[var(--nook-ink-subtle)]">
                    {displayPrompt}
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--nook-ink)]">
                    {entry.essayText}
                  </p>
                  <GradingFeedback language={entry.language} grading={entry.grading} />
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
