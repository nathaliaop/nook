"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { dispatchDeskActivity } from "@/components/ActiveStudyTimeTracker";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  getDeskEssayPromptThreadKey,
  getDeskEssaysArchiveThreadKey,
} from "@/lib/ask-threads";
import { isOfflineOrNetworkMessage, localizeClientError } from "@/lib/audio/recorder";
import { AiInviteNotice } from "@/components/essays/AiInviteNotice";
import { AnnotatedEssayText } from "@/components/essays/AnnotatedEssayText";
import { CHAT_PROMPT_PREFIX } from "@/components/essays/ChatPracticePanel";
import { GradingFeedback } from "@/components/essays/GradingFeedback";
import { RubyText } from "@/components/study/RubyText";
import {
  getMasteredJapaneseWords,
  getStudiedBkbKanjiSet,
  type MasteredJapaneseWords,
} from "@/lib/furigana";
import { getNextAlternatingLanguage } from "@/lib/garden";
import {
  buildUnlockedCurriculumProfile,
  selectUnlockedGrammarNudges,
} from "@/lib/curriculum-context";
import {
  buildDefiLessonHref,
  findDefiSubLessonIndexByLabel,
} from "@/lib/defi-lessons";
import {
  FR_ESSAY_PROMPTS,
  JP_ESSAY_PROMPTS,
  type StructuredFrEssayPrompt,
  type StructuredJpEssayPrompt,
} from "@/data/essay-prompts";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS, clampToCharLimit } from "@/lib/ai/input-limits";
import { parseEssayGradingApiPayload } from "@/lib/backup";
import { completedPromptSet, pickUncompletedPromptIdx } from "@/lib/essay-prompt-pick";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
} from "@/lib/romaji";
import type { EssayGradingResult, Language, UiLocale } from "@/types/nook";

function jpPromptToPlainText(prompt: StructuredJpEssayPrompt): string {
  return prompt.tokens.map((t) => ("text" in t ? t.text : t.word)).join("");
}

const DRAFT_KEY_PREFIX = "nook_essay_draft_";
const ESSAY_SESSION_KEY = "nook_essay_composer_session";

function InteractiveJpPrompt({
  prompt,
  locale,
  studiedKanji,
  masteredWords,
}: {
  prompt: StructuredJpEssayPrompt;
  locale: UiLocale;
  studiedKanji: Set<string>;
  masteredWords: MasteredJapaneseWords;
}) {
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
    tok: { word: string; reading: string; meaning: string; meaningPt: string },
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
      meaning: locale === "pt" ? tok.meaningPt : tok.meaning,
      top,
      left,
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4"
    >
      <p className="text-sm leading-[2.1] text-[var(--nook-ink)] sm:text-base">
        {prompt.tokens.map((tok, idx) =>
          "text" in tok ? (
            <RubyText
              key={idx}
              text={tok.text}
              studiedKanji={studiedKanji}
              masteredWords={masteredWords}
            />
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
              <RubyText
                text={tok.word}
                reading={tok.reading}
                studiedKanji={studiedKanji}
                masteredWords={masteredWords}
              />
            </button>
          )
        )}
      </p>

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
              aria-label={locale === "pt" ? "Fechar significado" : "Close word gloss"}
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

export function daysUntilCredit(isoDate: string, nowMs: number): number {
  const targetMs = new Date(isoDate).getTime();
  if (!Number.isFinite(targetMs)) return 1;
  const diff = targetMs - nowMs;
  return Math.max(1, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

export function EssaysPanel() {
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const { setPageContext } = useAsk();
  const {
    state,
    units,
    allItems,
    langFilter,
    saveComposition,
    saveEssayDraft,
    aiAllowed,
    aiStatusLoaded,
    cloudUser,
    hydrated,
    nowMs,
  } = useNook();
  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems),
    [state.reviewStates, allItems]
  );
  const [tab, setTab] = useState<"write" | "archive">("write");
  const [urlSynced, setUrlSynced] = useState(false);

  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  useEffect(() => {
    let cancelled = false;
    const syncView = () => {
      const view = new URLSearchParams(window.location.search).get("view");
      setTab(view === "archive" ? "archive" : "write");
      setUrlSynced(true);
    };
    queueMicrotask(() => {
      if (!cancelled) syncView();
    });
    window.addEventListener("popstate", syncView);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", syncView);
    };
  }, [searchKey]);

  const handleSelectMode = (mode: "write" | "archive") => {
    if (mode === tab) return;
    setTab(mode);
    if (mode !== "write") setEssayEngaged(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "essays");
      if (mode === "archive") {
        url.searchParams.set("view", "archive");
      } else {
        url.searchParams.delete("view");
      }
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors
    }
  };
  const [essayEngaged, setEssayEngaged] = useState(false);
  const [selectedEssayLang, setSelectedEssayLang] = useState<Language | null>(null);
  const [promptIdxByLang, setPromptIdxByLang] = useState<Record<Language, number>>({ JP: 0, FR: 0 });
  const [drafts, setDrafts] = useState<Record<Language, string>>({ JP: "", FR: "" });
  const draftsRef = useRef<Record<Language, string>>(drafts);
  const [draftsLoaded, setDraftsLoaded] = useState(false);
  const [submittingByLang, setSubmittingByLang] = useState<Record<Language, boolean>>({
    JP: false,
    FR: false,
  });
  const submittingLangsRef = useRef<Set<Language>>(new Set());
  const [errorByLang, setErrorByLang] = useState<Record<Language, string | null>>({
    JP: null,
    FR: null,
  });
  const [latestResult, setLatestResult] = useState<{
    language: Language;
    essayText: string;
    grading: EssayGradingResult;
  } | null>(null);

  const mountedRef = useRef(true);
  const cloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  const submitAbortMapRef = useRef<Partial<Record<Language, AbortController>>>({});
  useEffect(() => {
    cloudUserIdRef.current = cloudUser?.id ?? null;
  }, [cloudUser?.id]);
  useEffect(() => {
    mountedRef.current = true;
    const abortMap = submitAbortMapRef.current;
    return () => {
      mountedRef.current = false;
      for (const lang of ["JP", "FR"] as const) {
        abortMap[lang]?.abort();
        delete abortMap[lang];
      }
    };
  }, []);

  const draftUpdatedAtRef = useRef<Record<Language, number>>({ JP: -1, FR: -1 });
  const pendingCloudDraftsRef = useRef<
    Partial<Record<Language, { text: string; updatedAt: string; userId: string | null }>>
  >({});
  const cloudSaveTimerRef = useRef<number | null>(null);
  const cloudEssays = state.settings.deskDrafts?.essays;

  const flushPendingCloudDrafts = useCallback(() => {
    if (cloudSaveTimerRef.current !== null) {
      window.clearTimeout(cloudSaveTimerRef.current);
      cloudSaveTimerRef.current = null;
    }
    const pending = pendingCloudDraftsRef.current;
    pendingCloudDraftsRef.current = {};
    for (const lang of ["JP", "FR"] as const) {
      const entry = pending[lang];
      if (entry && entry.userId === cloudUserIdRef.current) {
        saveEssayDraft(lang, entry.text, entry.updatedAt, entry.userId);
      }
    }
  }, [saveEssayDraft]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const nextDrafts: Record<Language, string> = { JP: "", FR: "" };
      for (const lang of ["JP", "FR"] as const) {
        let localText = "";
        let localTsRaw: string | null = null;
        try {
          localText = (window.localStorage.getItem(`${DRAFT_KEY_PREFIX}${lang}`) ?? "").slice(
            0,
            AI_INPUT_LIMITS.essayChars
          );
          localTsRaw = window.localStorage.getItem(`${DRAFT_KEY_PREFIX}${lang}_updated_at`);
        } catch {
          // Ignore storage read errors
        }
        const localTs =
          localTsRaw && Number.isFinite(Date.parse(localTsRaw))
            ? Date.parse(localTsRaw)
            : localText.length > 0
              ? 0
              : -1;

        const cloudEntry = cloudEssays?.[lang];
        const cloudTs =
          cloudEntry && Number.isFinite(Date.parse(cloudEntry.updatedAt))
            ? Date.parse(cloudEntry.updatedAt)
            : -1;

        if (cloudEntry && cloudTs > localTs) {
          const clampedCloud = cloudEntry.text.slice(0, AI_INPUT_LIMITS.essayChars);
          nextDrafts[lang] = clampedCloud;
          draftUpdatedAtRef.current[lang] = cloudTs;
          try {
            window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${lang}`, clampedCloud);
            window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${lang}_updated_at`, cloudEntry.updatedAt);
          } catch {
            // Ignore quota / storage write errors
          }
        } else {
          nextDrafts[lang] = localText;
          draftUpdatedAtRef.current[lang] = localTs;
        }
      }
      draftsRef.current = nextDrafts;
      setDrafts(nextDrafts);

      let restoredSessionLang: Language | null = null;
      try {
        const rawSession = window.sessionStorage.getItem(ESSAY_SESSION_KEY);
        const currentAccountKey = cloudUser?.id ?? "local";
        if (rawSession) {
          const parsed = JSON.parse(rawSession) as {
            accountKey?: unknown;
            lang?: unknown;
            promptIdx?: unknown;
          };
          if (parsed && typeof parsed === "object" && parsed.accountKey === currentAccountKey) {
            if (parsed.lang === "JP" || parsed.lang === "FR") {
              restoredSessionLang = parsed.lang;
              setSelectedEssayLang(parsed.lang);
            }
            if (
              typeof parsed.promptIdx === "number" &&
              Number.isInteger(parsed.promptIdx) &&
              parsed.promptIdx >= 0
            ) {
              const idxLang: Language = restoredSessionLang ?? (langFilter === "FR" ? "FR" : "JP");
              const restoredIdx = parsed.promptIdx;
              setPromptIdxByLang((prev) => ({ ...prev, [idxLang]: restoredIdx }));
            }
          }
        }
      } catch {
        // Ignore malformed session data or storage errors
      }
      if (!restoredSessionLang) {
        if (nextDrafts.FR.trim() && !nextDrafts.JP.trim()) {
          setSelectedEssayLang("FR");
        } else if (nextDrafts.JP.trim() && !nextDrafts.FR.trim()) {
          setSelectedEssayLang("JP");
        }
      }
      setDraftsLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // Initial hydration only; subsequent cloud updates are handled in the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isBothMode = langFilter === "ALL";
  const recommendedEssayLang = useMemo(
    () => getNextAlternatingLanguage(state.compositions, "essay"),
    [state.compositions]
  );
  const activeLang: Language = isBothMode
    ? (selectedEssayLang ?? recommendedEssayLang)
    : langFilter;
  const essayLimitWarning = useInputLimitWarning(AI_INPUT_LIMITS.essayChars);
  const clearEssayLimitWarning = essayLimitWarning.clear;
  const notifyEssayLimitLength = essayLimitWarning.notifyValueLength;

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        clearEssayLimitWarning();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeLang, clearEssayLimitWarning]);

  // Adopt newer cloud essay drafts when syncing from another device
  useEffect(() => {
    if (!draftsLoaded || !cloudEssays) return;
    let changed = false;
    const updates: Partial<Record<Language, string>> = {};
    for (const lang of ["JP", "FR"] as const) {
      if (pendingCloudDraftsRef.current[lang]) continue;
      const cloudEntry = cloudEssays[lang];
      if (!cloudEntry) continue;
      const cloudTs = Date.parse(cloudEntry.updatedAt);
      if (!Number.isFinite(cloudTs) || cloudTs <= draftUpdatedAtRef.current[lang]) continue;
      const clampedCloud = cloudEntry.text.slice(0, AI_INPUT_LIMITS.essayChars);
      draftUpdatedAtRef.current[lang] = cloudTs;
      updates[lang] = clampedCloud;
      changed = true;
      try {
        window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${lang}`, clampedCloud);
        window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${lang}_updated_at`, cloudEntry.updatedAt);
      } catch {
        // Ignore quota errors
      }
    }
    if (changed) {
      draftsRef.current = { ...draftsRef.current, ...updates };
      setDrafts((prev) => ({ ...prev, ...updates }));
      const adoptedActive = updates[activeLang];
      if (adoptedActive !== undefined) {
        let cancelled = false;
        queueMicrotask(() => {
          if (!cancelled) {
            notifyEssayLimitLength(adoptedActive.length);
          }
        });
        return () => {
          cancelled = true;
        };
      }
    }
  }, [activeLang, cloudEssays, draftsLoaded, notifyEssayLimitLength]);

  // Flush any debounced essay draft edits when hiding tab, closing PWA, or unmounting
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushPendingCloudDrafts();
      }
    };
    const handlePageHide = () => {
      flushPendingCloudDrafts();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      flushPendingCloudDrafts();
    };
  }, [flushPendingCloudDrafts]);

  const promptIdx = promptIdxByLang[activeLang];
  const submitting = submittingByLang[activeLang];
  const error = errorByLang[activeLang];
  const essayText = drafts[activeLang];
  const essayTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isComposingRef = useRef(false);

  const updateEssayText = (
    value: string,
    options?: { immediate?: boolean; lang?: Language; expectedUserId?: string | null }
  ) => {
    const targetLang = options?.lang ?? activeLang;
    const ownerUserId =
      options?.expectedUserId !== undefined ? options.expectedUserId : cloudUserIdRef.current;
    if (ownerUserId !== cloudUserIdRef.current) return;
    const clamped = clampToCharLimit(value, AI_INPUT_LIMITS.essayChars);
    const nowIso = new Date().toISOString();
    if (options?.immediate) {
      delete pendingCloudDraftsRef.current[targetLang];
      if (!saveEssayDraft(targetLang, clamped.text, nowIso, ownerUserId)) {
        return;
      }
    }
    const nowMs = Date.parse(nowIso);
    draftUpdatedAtRef.current[targetLang] = nowMs;
    draftsRef.current = { ...draftsRef.current, [targetLang]: clamped.text };
    setDrafts((prev) => ({ ...prev, [targetLang]: clamped.text }));
    if (targetLang === activeLang) {
      essayLimitWarning.notifyValueLength(clamped.text.length);
    }
    try {
      window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${targetLang}`, clamped.text);
      window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${targetLang}_updated_at`, nowIso);
    } catch {
      // Ignore quota errors
    }

    if (options?.immediate) {
      return;
    }

    pendingCloudDraftsRef.current[targetLang] = {
      text: clamped.text,
      updatedAt: nowIso,
      userId: ownerUserId,
    };
    if (cloudSaveTimerRef.current !== null) {
      window.clearTimeout(cloudSaveTimerRef.current);
    }
    cloudSaveTimerRef.current = window.setTimeout(() => {
      flushPendingCloudDrafts();
    }, 1200);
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
        JSON.stringify({
          accountKey: cloudUser?.id ?? "local",
          lang: activeLang,
          promptIdx,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [activeLang, cloudUser?.id, promptIdx, draftsLoaded]);

  const activePromptTexts = useMemo(
    () =>
      activeLang === "JP"
        ? JP_ESSAY_PROMPTS.map(jpPromptToPlainText)
        : FR_ESSAY_PROMPTS.map((p) => p.text),
    [activeLang]
  );
  const completedPrompts = useMemo(
    () => completedPromptSet(state.compositions, activeLang),
    [state.compositions, activeLang]
  );
  const skipCheckedLangRef = useRef<Language | null>(null);
  useEffect(() => {
    if (!draftsLoaded || !hydrated) return;
    if (skipCheckedLangRef.current === activeLang) return;
    skipCheckedLangRef.current = activeLang;
    queueMicrotask(() => {
      setPromptIdxByLang((prev) => ({
        ...prev,
        [activeLang]: pickUncompletedPromptIdx(prev[activeLang], activePromptTexts, completedPrompts),
      }));
    });
  }, [draftsLoaded, hydrated, activeLang, activePromptTexts, completedPrompts]);

  const handleAnotherPrompt = () => {
    setPromptIdxByLang((prev) => ({
      ...prev,
      [activeLang]: pickUncompletedPromptIdx(prev[activeLang] + 1, activePromptTexts, completedPrompts),
    }));
  };

  const safePromptIdx = Number.isInteger(promptIdx) && promptIdx >= 0 ? promptIdx : 0;
  const promptSlot =
    activeLang === "JP"
      ? safePromptIdx % JP_ESSAY_PROMPTS.length
      : safePromptIdx % FR_ESSAY_PROMPTS.length;
  const currentJpPrompt: StructuredJpEssayPrompt =
    JP_ESSAY_PROMPTS[safePromptIdx % JP_ESSAY_PROMPTS.length];
  const currentFrPrompt: StructuredFrEssayPrompt =
    FR_ESSAY_PROMPTS[safePromptIdx % FR_ESSAY_PROMPTS.length];
  const currentPromptText =
    activeLang === "JP" ? jpPromptToPlainText(currentJpPrompt) : currentFrPrompt.text;
  const currentNudges = selectUnlockedGrammarNudges({
    preferredNudges: activeLang === "JP" ? currentJpPrompt.nudges : currentFrPrompt.nudges,
    units,
    unitStates: state.unitStates,
    language: activeLang,
    maxCount: 2,
    defiUnlockedLessons: state.settings.defiUnlockedLessons,
    defiSprintLessons: state.settings.defiSprintLessons,
    defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
  });

  const credits = state.settings.essayCredits;
  const inFlightCount = (submittingByLang.JP ? 1 : 0) + (submittingByLang.FR ? 1 : 0);
  const canSubmit =
    aiAllowed && credits > inFlightCount && essayText.trim().length >= 12 && !submitting;
  const isActivelyWritingEssay =
    tab === "write" &&
    (essayEngaged || submitting || Boolean(latestResult && latestResult.language === activeLang));

  useEffect(() => {
    dispatchDeskActivity(isActivelyWritingEssay ? "essay" : null);
    return () => dispatchDeskActivity(null);
  }, [isActivelyWritingEssay]);

  const visibleArchive = state.compositions.filter(
    (c) =>
      !c.prompt.startsWith(CHAT_PROMPT_PREFIX) &&
      (langFilter === "ALL" || c.language === langFilter)
  );
  const nudgeSummary = currentNudges
    .map((n) => `${isPt && n.labelPt ? n.labelPt : n.label} (${n.unitCode})`)
    .join(", ");
  const latestArchivedPrompt = visibleArchive[0]?.prompt.trim() ?? "";

  useEffect(() => {
    if (tab === "archive") {
      setPageContext({
        label: `${t.nav.desk}: ${t.desk.essays} (${t.desk.archive})`,
        threadKey: getDeskEssaysArchiveThreadKey(langFilter),
        contextText: latestArchivedPrompt
          ? `Desk -> Weekly Essays Archive (${langFilter}). Learner is reviewing graded past essays and feedback. Most recent archived prompt: "${latestArchivedPrompt}".`
          : `Desk -> Weekly Essays Archive (${langFilter}). Learner is reviewing graded past essays and feedback.`,
        language: langFilter,
        quickPrompts: isPt
          ? [
              "Explique uma correção de uma redação anterior",
              "Como deixar essa frase mais natural?",
              "Qual ponto devo observar na próxima redação?",
            ]
          : [
              "Explain a correction from my past essay",
              "How can I make this sentence sound more natural?",
              "What should I watch for in my next essay?",
            ],
      });
      return () => setPageContext(null);
    }

    const contextLines = [
      `Desk -> Weekly Essays (${activeLang}). Learner is drafting a short composition.`,
      `Active essay prompt: "${currentPromptText}"`,
    ];
    if (nudgeSummary) {
      contextLines.push(`Suggested grammar nudges to weave in: ${nudgeSummary}`);
    }

    setPageContext({
      label: `${t.nav.desk}: ${t.desk.essays}`,
      threadKey: getDeskEssayPromptThreadKey(activeLang, promptSlot),
      contextText: contextLines.join("\n").slice(0, 2400),
      language: activeLang,
      quickPrompts: isPt
        ? [
            "Como começar a responder esse tema?",
            "Sugira vocabulário útil para essa redação",
            "Como encaixar uma das estruturas sugeridas?",
          ]
        : [
            "How can I start answering this prompt?",
            "Give me useful vocabulary for this essay",
            "How do I weave in one of the grammar nudges?",
          ],
    });
    return () => setPageContext(null);
  }, [
    activeLang,
    currentPromptText,
    isPt,
    langFilter,
    latestArchivedPrompt,
    nudgeSummary,
    promptSlot,
    setPageContext,
    t.desk.archive,
    t.desk.essays,
    t.nav.desk,
    tab,
  ]);

  const handleSubmit = async () => {
    const submitLang = activeLang;
    if (
      !canSubmit ||
      submittingLangsRef.current.has(submitLang) ||
      credits <= submittingLangsRef.current.size
    ) {
      return;
    }
    const submitUserId = cloudUserIdRef.current;
    submittingLangsRef.current.add(submitLang);
    submitAbortMapRef.current[submitLang]?.abort();
    const controller = new AbortController();
    submitAbortMapRef.current[submitLang] = controller;
    const submitPrompt = currentPromptText;
    const draftSnapshot = essayText;
    const submittedText =
      submitLang === "JP" ? finalizeJapaneseRomaji(essayText.trim()) : essayText.trim();
    setSubmittingByLang((prev) => ({ ...prev, [submitLang]: true }));
    setErrorByLang((prev) => ({ ...prev, [submitLang]: null }));
    try {
      const profile = buildUnlockedCurriculumProfile({
        units,
        unitStates: state.unitStates,
        items: allItems,
        language: submitLang,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      });
      const res = await fetch("/api/ai/grade-essay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          language: submitLang,
          prompt: submitPrompt,
          essayText: submittedText,
          ...(submitLang === "JP"
            ? {
                studiedKanji: profile.studiedKanji,
                studiedKanjiUnitCodes: profile.studiedKanjiUnitCodes,
              }
            : {}),
          unlockedBoundary: profile.summary,
          uiLocale: locale,
        }),
      });
      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        cloudUserIdRef.current !== submitUserId
      ) {
        return;
      }
      if (!res.ok) {
        const rawErr = (await res.json().catch(() => null)) as unknown;
        const errMsg =
          rawErr &&
          typeof rawErr === "object" &&
          !Array.isArray(rawErr) &&
          "error" in rawErr &&
          typeof (rawErr as { error?: unknown }).error === "string" &&
          (rawErr as { error: string }).error.trim()
            ? (rawErr as { error: string }).error.trim()
            : null;
        throw new Error(
          errMsg ??
            (locale === "pt"
              ? "Não foi possível corrigir a redação agora."
              : "Unable to grade essay right now.")
        );
      }
      const rawGrading = (await res.json().catch(() => null)) as unknown;
      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        cloudUserIdRef.current !== submitUserId
      ) {
        return;
      }
      const grading = parseEssayGradingApiPayload(rawGrading, submitLang);
      if (!grading) {
        throw new Error(
          locale === "pt"
            ? "Não foi possível corrigir a redação agora."
            : "Unable to grade essay right now."
        );
      }
      const savedComp = saveComposition(
        {
          language: submitLang,
          prompt: submitPrompt,
          essayText: submittedText,
          grading,
        },
        submitUserId
      );
      if (!savedComp) {
        return;
      }
      setSelectedEssayLang(submitLang);
      setLatestResult({
        language: submitLang,
        essayText: submittedText,
        grading,
      });
      if (draftsRef.current[submitLang] === draftSnapshot) {
        updateEssayText("", { immediate: true, lang: submitLang, expectedUserId: submitUserId });
      }
    } catch (err) {
      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        cloudUserIdRef.current !== submitUserId
      ) {
        return;
      }
      setErrorByLang((prev) => ({
        ...prev,
        [submitLang]: localizeClientError(err, locale, {
          en: "Failed to submit essay.",
          pt: "Não foi possível enviar a redação.",
        }),
      }));
    } finally {
      if (submitAbortMapRef.current[submitLang] === controller) {
        delete submitAbortMapRef.current[submitLang];
      }
      submittingLangsRef.current.delete(submitLang);
      if (mountedRef.current && cloudUserIdRef.current === submitUserId) {
        setSubmittingByLang((prev) => ({ ...prev, [submitLang]: false }));
      }
    }
  };

  if (!urlSynced || !draftsLoaded) {
    return (
      <div
        className="min-h-[260px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Sub-mode: Write | Archive */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3">
          {(["write", "archive"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleSelectMode(mode)}
              className={`transition-colors ${
                tab === mode
                  ? "font-semibold text-[var(--nook-ink)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {mode === "write" ? t.desk.write : `${t.desk.archive} (${visibleArchive.length})`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {credits > 0 ? (
            <span className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 font-medium text-[var(--nook-accent)]">
              {t.desk.creditReady(credits)}
            </span>
          ) : (
            <span className="text-[var(--nook-ink-muted)]">
              {t.desk.nextCreditDays(daysUntilCredit(state.settings.essayNextCreditAt, nowMs))}
            </span>
          )}
        </div>
      </div>

      {tab === "write" ? (
        <div className="space-y-5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-6">
          <div className={`flex items-center gap-2 ${isBothMode ? "justify-between" : "justify-end"}`}>
            {isBothMode && (
              <div
                role="group"
                aria-label={isPt ? "Idioma da redação" : "Essay language"}
                className="inline-flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium"
              >
                {(["JP", "FR"] as const).map((lang) => {
                  const active = activeLang === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (activeLang === lang) return;
                        setSelectedEssayLang(lang);
                        essayLimitWarning.clear();
                      }}
                      className={`rounded-md px-2.5 py-0.5 transition-colors ${
                        active
                          ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                          : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            )}
            <button
              type="button"
              onClick={handleAnotherPrompt}
              className="text-xs text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 hover:text-[var(--nook-ink)]"
            >
              {t.desk.anotherPrompt}
            </button>
          </div>

          {activeLang === "JP" ? (
            <InteractiveJpPrompt
              key={promptIdx}
              prompt={currentJpPrompt}
              locale={locale}
              studiedKanji={studiedKanji}
              masteredWords={masteredWords}
            />
          ) : (
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-sm leading-relaxed text-[var(--nook-ink)]">
              {currentFrPrompt.text}
            </div>
          )}

          {currentNudges.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[var(--nook-ink-muted)]">{t.desk.tryWeavingIn}</span>
              {currentNudges.map((nudge) => {
                const defiLessonIdx = findDefiSubLessonIndexByLabel(nudge.unitId, nudge.label);
                return (
                  <Link
                    key={`${nudge.unitId}-${nudge.label}`}
                    href={buildDefiLessonHref(nudge.unitId, defiLessonIdx, { from: "essays" })}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                  >
                    <span className="truncate font-medium text-[var(--nook-ink)]">
                      {isPt && nudge.labelPt ? nudge.labelPt : nudge.label}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                      {nudge.unitCode}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          <textarea
            ref={essayTextareaRef}
            maxLength={AI_INPUT_LIMITS.essayChars}
            value={essayText}
            onFocus={() => setEssayEngaged(true)}
            onChange={(e) => {
              setEssayEngaged(true);
              handleEssayChange(e);
            }}
            onPaste={essayLimitWarning.handlePaste}
            onKeyDown={essayLimitWarning.handleKeyDown}
            onCompositionStart={() => {
              isComposingRef.current = true;
            }}
            onCompositionEnd={(e) => {
              isComposingRef.current = false;
              updateEssayText(e.currentTarget.value);
            }}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            rows={8}
            placeholder={
              activeLang === "JP"
                ? locale === "pt"
                  ? "Escreva em japonês..."
                  : "Write in Japanese..."
                : locale === "pt"
                  ? "Escreva em francês..."
                  : "Write in French..."
            }
            className="min-h-[220px] w-full resize-y rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />

          {essayLimitWarning.reason && (
            <p className={INPUT_LIMIT_WARNING_CLASS}>
              {formatInputLimitWarning({
                reason: essayLimitWarning.reason,
                maxChars: AI_INPUT_LIMITS.essayChars,
                isPt: locale === "pt",
              })}
            </p>
          )}

          {aiStatusLoaded && !aiAllowed && (
            <AiInviteNotice
              featureName={locale === "pt" ? "Correção com IA" : "AI grading"}
              isSignedIn={Boolean(cloudUser)}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {(() => {
              const isJpEssay = activeLang === "JP";
              const count = isJpEssay
                ? essayText.trim().length
                : essayText.trim()
                  ? essayText.trim().split(/\s+/).length
                  : 0;
              const unitLabel = isJpEssay
                ? count === 1
                  ? isPt
                    ? "caractere"
                    : "character"
                  : t.desk.characters
                : count === 1
                  ? isPt
                    ? "palavra"
                    : "word"
                  : t.desk.words;
              const targetMin = isJpEssay ? 120 : 50;
              const rangeLabel = isJpEssay ? "120–200" : "50–100";
              const reachedTarget = count >= targetMin;

              return (
                <span className="text-xs text-[var(--nook-ink-subtle)]">
                  <span>{`${count} ${unitLabel}`}</span>{" "}
                  <span
                    className={
                      reachedTarget
                        ? "font-medium text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-subtle)]"
                    }
                  >
                    {reachedTarget
                      ? `(${rangeLabel} ✓)`
                      : isPt
                        ? `(meta: ${rangeLabel})`
                        : `(aim for ${rangeLabel})`}
                  </span>
                  {essayText.length >= Math.round(AI_INPUT_LIMITS.essayChars * 0.8)
                    ? ` (${essayText.length.toLocaleString(locale === "pt" ? "pt-BR" : "en-US")} / ${AI_INPUT_LIMITS.essayChars.toLocaleString(locale === "pt" ? "pt-BR" : "en-US")})`
                    : ""}
                  {essayText.trim().length > 0
                    ? `, ${isPt ? t.desk.draftSaved.toLowerCase() : t.desk.draftSaved}`
                    : ""}
                </span>
              );
            })()}

            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="ml-auto rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting
                ? t.desk.grading
                : aiStatusLoaded && !aiAllowed
                  ? t.desk.aiGradingInviteOnly
                  : credits > 0
                    ? t.desk.submitAndGrade
                    : t.desk.waitingCredit}
            </button>
          </div>

          {error && (() => {
            const isOfflineNotice = isOfflineOrNetworkMessage(error);
            return (
              <div
                className={
                  isOfflineNotice
                    ? "flex items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]"
                    : "rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]"
                }
              >
                {isOfflineNotice && (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="shrink-0 opacity-80"
                    aria-hidden="true"
                  >
                    <line x1="2" y1="2" x2="22" y2="22" />
                    <path d="M8.5 16.5a5 5 0 0 1 7 0" />
                    <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
                    <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
                    <line x1="12" y1="20" x2="12.01" y2="20" />
                  </svg>
                )}
                <span>{error}</span>
              </div>
            );
          })()}

          {latestResult && latestResult.language === activeLang && (
            <div className="space-y-4">
              <AnnotatedEssayText
                key={`${latestResult.language}:${latestResult.essayText}`}
                essayText={latestResult.essayText}
                corrections={latestResult.grading.corrections}
                language={latestResult.language}
                heading={locale === "pt" ? "Sua redação" : "Your essay"}
                framed
              />
              <GradingFeedback
                language={latestResult.language}
                grading={latestResult.grading}
                essayText={latestResult.essayText}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleArchive.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
              {t.desk.noArchivedEssays}
            </div>
          ) : (
            visibleArchive.map((entry) => (
              <article
                key={entry.id}
                className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                  <span className="font-mono">
                    {entry.language},{" "}
                    {new Date(entry.createdAt).toLocaleDateString(
                      locale === "pt" ? "pt-BR" : undefined,
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )}
                  </span>
                  <span className="font-medium text-[var(--nook-accent)]">
                    {entry.grading.accuracyScore}/100
                  </span>
                </div>
                <div className="text-xs italic text-[var(--nook-ink-subtle)]">
                  {entry.prompt}
                </div>
                <AnnotatedEssayText
                  essayText={entry.essayText}
                  corrections={entry.grading.corrections}
                  language={entry.language}
                />
                <GradingFeedback
                  language={entry.language}
                  grading={entry.grading}
                  essayText={entry.essayText}
                />
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
