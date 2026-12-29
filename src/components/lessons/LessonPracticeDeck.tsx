"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { dispatchLessonPracticeActive } from "@/components/ActiveStudyTimeTracker";
import { useAsk } from "@/context/AskProvider";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { getLessonPracticeThreadKey } from "@/lib/ask-threads";
import {
  checkClozeAnswer,
  matchesSampleAnswerExactly,
  type JpParticleTypingHint,
} from "@/lib/formation-drill";
import { convertJapaneseRomajiAtCaret, finalizeJapaneseRomaji } from "@/lib/romaji";
import {
  combineNuanceWrongExplanation,
  computeNuanceOptionSegments,
  getNuanceDiffRanges,
  stripLeadingCorrectPraise,
} from "@/lib/nuance-diff";
import { stopAllAudio } from "@/lib/audio/cached-audio";
import { resolveExerciseVariant } from "@/lib/exercise-variants";
import {
  resolveVocabExampleSpeechText,
  resolveVocabSpeechText,
  speakText,
} from "@/lib/audio/tts";
import {
  hasUnstudiedKanji,
  isRubyTokenMastered,
  type MasteredJapaneseWords,
} from "@/lib/furigana";
import { normalizeCardDefinition } from "@/lib/typography";
import { KanjiCanvas } from "@/components/study/KanjiCanvas";
import { LinkedCueText } from "@/components/study/LinkedCueText";
import { ListenCard } from "@/components/study/ListenCard";
import {
  ClozeFeedbackCard,
  ClozeSlippedInline,
  ProductionFeedbackCard,
  resolveJapaneseModelKana,
  SlippedAnswerPreview,
  WrongAnswerInlineDiff,
} from "@/components/study/ProductionFeedbackCard";
import { computeInlineSentenceDiff, type MinorSlip } from "@/lib/minor-slips";
import { RubyText } from "@/components/study/RubyText";
import { SpeakCard } from "@/components/study/SpeakCard";
import { useMessages } from "@/i18n/useMessages";
import type {
  ClozePayload,
  CurriculumUnit,
  KanjiPayload,
  ListenPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  SpeakPayload,
  StudyItem,
  TransformPayload,
  VocabPayload,
} from "@/types/nook";

function isTouchPointerDevice(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    Boolean(window.matchMedia("(pointer: coarse)")?.matches)
  );
}

type PracticeFilter = "all" | "vocab" | "kanji_read" | "kanji" | "grammar";

interface DeckEntry {
  entryKey: number;
  id: string;
}

let nextPracticeEntryKey = 1;
function makeDeckEntry(id: string): DeckEntry {
  return { entryKey: nextPracticeEntryKey++, id };
}

function classifyItem(item: StudyItem): Exclude<PracticeFilter, "all"> {
  if (item.exerciseType === "vocab") return "vocab";
  if (item.exerciseType === "kanji_read") return "kanji_read";
  if (item.exerciseType === "kanji") return "kanji";
  return "grammar";
}

function shuffleItems<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function ListenChip({
  text,
  language,
  label = "Listen",
}: {
  text: string;
  language: "JP" | "FR";
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakText(text, language);
      }}
      className="inline-flex items-center gap-1 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

interface LessonPracticeDeckProps {
  unit?: CurriculumUnit;
  unitById?: Map<string, CurriculumUnit>;
  items: StudyItem[];
  studiedKanji: Set<string>;
  masteredWords?: MasteredJapaneseWords;
  autoGuidedKanji: boolean;
  canListen?: boolean;
  autoPlayAudio?: boolean;
  aiAllowed?: boolean;
  backLabel?: string;
  completeTitle?: string;
  emptyTitle?: string;
  modeLabel?: string;
  onCantSpeakNow?: () => void;
  onBackToRecap: () => void;
}

/**
 * In-place practice deck used inside Lessons and Weak Spots.
 * Completely independent of FSRS review states, Weak Spots, and Garden effort.
 */
export function LessonPracticeDeck({
  unit,
  unitById,
  items,
  studiedKanji,
  masteredWords,
  autoGuidedKanji,
  canListen = true,
  autoPlayAudio = false,
  aiAllowed = true,
  backLabel,
  completeTitle,
  emptyTitle,
  modeLabel,
  onCantSpeakNow,
  onBackToRecap,
}: LessonPracticeDeckProps) {
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const audioAutoPlayActive = canListen && autoPlayAudio;
  const lastVocabAutoPlayedRef = useRef<string | null>(null);

  useEffect(() => {
    dispatchLessonPracticeActive(true);
    return () => {
      dispatchLessonPracticeActive(false);
    };
  }, []);

  const availableFilters = useMemo(() => {
    const groups = new Set(items.map(classifyItem));
    const list: Array<{ key: PracticeFilter; label: string }> = [
      { key: "all", label: `${t.lessons.all} (${items.length})` },
    ];
    if (groups.has("vocab")) {
      list.push({
        key: "vocab",
        label: `${t.exerciseTypes.vocab} (${items.filter((i) => classifyItem(i) === "vocab").length})`,
      });
    }
    if (groups.has("kanji_read")) {
      list.push({
        key: "kanji_read",
        label: `${t.exerciseTypes.kanji_read} (${items.filter((i) => classifyItem(i) === "kanji_read").length})`,
      });
    }
    if (groups.has("kanji")) {
      list.push({
        key: "kanji",
        label: `${t.exerciseTypes.kanji} (${items.filter((i) => classifyItem(i) === "kanji").length})`,
      });
    }
    if (groups.has("grammar")) {
      list.push({
        key: "grammar",
        label: `${t.lessons.grammar} (${items.filter((i) => classifyItem(i) === "grammar").length})`,
      });
    }
    return list;
  }, [
    items,
    t.exerciseTypes.kanji,
    t.exerciseTypes.kanji_read,
    t.exerciseTypes.vocab,
    t.lessons.all,
    t.lessons.grammar,
  ]);

  const [filter, setFilter] = useState<PracticeFilter>("all");
  const [deckEntries, setDeckEntries] = useState<DeckEntry[]>(() =>
    items.map((i) => makeDeckEntry(i.id))
  );
  const [index, setIndex] = useState(0);
  const [deckRevision, setDeckRevision] = useState(0);
  const [completed, setCompleted] = useState(false);

  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const deck = useMemo(
    () =>
      deckEntries.flatMap((entry) => {
        const item = itemsById.get(entry.id);
        return item ? [{ entryKey: entry.entryKey, item }] : [];
      }),
    [deckEntries, itemsById]
  );
  const completedKeptCount = useMemo(
    () => deckEntries.slice(0, index).filter((entry) => itemsById.has(entry.id)).length,
    [deckEntries, index, itemsById]
  );
  const effectiveCompleted = deck.length > 0 && (completed || completedKeptCount >= deck.length);
  const effectiveIndex =
    deck.length === 0 ? 0 : effectiveCompleted ? deck.length - 1 : completedKeptCount;

  // Reconcile deck order when incoming item IDs change (e.g. async aiAllowed hydration or canSpeak/canListen toggle)
  const itemsSig = useMemo(() => items.map((i) => i.id).join("|"), [items]);
  const prevItemsSigRef = useRef(itemsSig);
  const deckEntriesRef = useRef<DeckEntry[]>(deckEntries);
  const indexRef = useRef<number>(index);
  const completedRef = useRef<boolean>(completed);
  useEffect(() => {
    deckEntriesRef.current = deckEntries;
  }, [deckEntries]);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => {
    completedRef.current = completed;
  }, [completed]);

  useEffect(() => {
    if (prevItemsSigRef.current === itemsSig) return;
    const effectiveFilter =
      filter !== "all" && !items.some((i) => classifyItem(i) === filter) ? "all" : filter;
    const allowed =
      effectiveFilter === "all" ? items : items.filter((i) => classifyItem(i) === effectiveFilter);
    const allowedIdSet = new Set(allowed.map((i) => i.id));
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      prevItemsSigRef.current = itemsSig;
      if (effectiveFilter !== filter) {
        setFilter(effectiveFilter);
      }
      const prevEntries = deckEntriesRef.current;
      const prevIdx = indexRef.current;
      const wasCompleted = completedRef.current;
      const kept = prevEntries.filter((entry) => allowedIdSet.has(entry.id));
      const keptIdSet = new Set(kept.map((entry) => entry.id));
      const added = Array.from(allowedIdSet)
        .filter((id) => !keptIdSet.has(id))
        .map((id) => makeDeckEntry(id));
      const nextEntries = [...kept, ...added];
      const nextCompletedKeptCount = prevEntries
        .slice(0, prevIdx)
        .filter((entry) => allowedIdSet.has(entry.id)).length;
      setDeckEntries(nextEntries);
      if (nextEntries.length === 0) {
        setCompleted(false);
        setIndex(0);
      } else if (wasCompleted) {
        if (added.length > 0) {
          setCompleted(false);
          setIndex(kept.length);
        } else {
          setIndex(nextEntries.length - 1);
        }
      } else if (nextCompletedKeptCount >= nextEntries.length) {
        setCompleted(true);
        setIndex(nextEntries.length - 1);
      } else {
        setIndex(nextCompletedKeptCount);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [filter, items, itemsSig]);

  // Per-card local UI state
  const [revealed, setRevealed] = useState(false);
  const [contextPeeked, setContextPeeked] = useState(false);
  const [selectedNuance, setSelectedNuance] = useState<number | null>(null);
  const [textInput, setTextInput] = useState("");
  const answerLimitWarning = useInputLimitWarning(AI_INPUT_LIMITS.exerciseAnswerChars);
  const clearAnswerLimitWarningRef = useRef(answerLimitWarning.clear);
  useEffect(() => {
    clearAnswerLimitWarningRef.current = answerLimitWarning.clear;
  }, [answerLimitWarning.clear]);
  const [evalResult, setEvalResult] = useState<{
    passed: boolean;
    feedback: string;
    mistakeHint?: string;
    modelAnswer?: string;
    modelAnswerKana?: string;
    accentHint?: string;
    minorSlips?: MinorSlip[];
  } | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [particleHint, setParticleHint] = useState<JpParticleTypingHint | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [shownFurigana, setShownFurigana] = useState<Record<number, boolean>>({});
  const { askOpen, setPageContext, clearThread } = useAsk();

  const evalAbortRef = useRef<AbortController | null>(null);
  const romajiCaretRafRef = useRef<number | null>(null);
  const cancelRomajiCaretRaf = () => {
    if (romajiCaretRafRef.current !== null) {
      cancelAnimationFrame(romajiCaretRafRef.current);
      romajiCaretRafRef.current = null;
    }
  };
  useEffect(() => {
    return () => {
      evalAbortRef.current?.abort();
      cancelRomajiCaretRaf();
      stopAllAudio();
    };
  }, []);

  const resetCardUi = () => {
    evalAbortRef.current?.abort();
    evalAbortRef.current = null;
    cancelRomajiCaretRaf();
    setEvaluating(false);
    stopAllAudio();
    setRevealed(false);
    setContextPeeked(false);
    setSelectedNuance(null);
    setTextInput("");
    clearAnswerLimitWarningRef.current();
    setEvalResult(null);
    setEvalError(null);
    setParticleHint(null);
    setShownFurigana({});
  };

  const currentEntry = deck[effectiveIndex] ?? null;
  const currentEntryKey = currentEntry?.entryKey ?? null;
  const rawCurrentItem = currentEntry?.item ?? null;
  const currentItem = useMemo(
    () => (rawCurrentItem ? resolveExerciseVariant(rawCurrentItem, undefined, 0) : null),
    [rawCurrentItem]
  );

  const [uiEntryKey, setUiEntryKey] = useState<number | null>(currentEntryKey);
  if (uiEntryKey !== currentEntryKey) {
    setUiEntryKey(currentEntryKey);
    setEvaluating(false);
    setRevealed(false);
    setContextPeeked(false);
    setSelectedNuance(null);
    setTextInput("");
    setEvalResult(null);
    setEvalError(null);
    setParticleHint(null);
    setShownFurigana({});
  }

  const prevCurrentEntryKeyRef = useRef<number | null>(currentEntryKey);
  useEffect(() => {
    if (prevCurrentEntryKeyRef.current !== currentEntryKey) {
      prevCurrentEntryKeyRef.current = currentEntryKey;
      evalAbortRef.current?.abort();
      evalAbortRef.current = null;
      cancelRomajiCaretRaf();
      stopAllAudio();
      clearAnswerLimitWarningRef.current();
    }
  }, [currentEntryKey]);

  const currentUnit = (currentItem ? unitById?.get(currentItem.unitId) : undefined) ?? unit;
  const currentUnitId = currentUnit?.id ?? currentItem?.unitId ?? "practice";
  const currentUnitCode = currentUnit?.code ?? currentItem?.unitId ?? "";
  const currentUnitTitle = currentUnit?.title ?? "";

  const applyFilter = (nextFilter: PracticeFilter, doShuffle = false) => {
    if (currentItem) {
      clearThread(getLessonPracticeThreadKey(currentUnitId, currentItem.id));
    }
    const filtered =
      nextFilter === "all"
        ? [...items]
        : items.filter((i) => classifyItem(i) === nextFilter);
    lastVocabAutoPlayedRef.current = null;
    setFilter(nextFilter);
    setDeckEntries((doShuffle ? shuffleItems(filtered) : filtered).map((i) => makeDeckEntry(i.id)));
    setIndex(0);
    setDeckRevision((r) => r + 1);
    setCompleted(false);
    resetCardUi();
  };

  // Auto-play Vocab audio on Reveal (back of card) only when "Play audio by default"
  // is checked in Settings and "Can listen" is enabled.
  // Listen and Speak cards never autoplay. They always wait for you to tap Listen.
  const autoPlayExerciseType = currentItem?.exerciseType ?? null;
  const autoPlayLanguage = currentItem?.language ?? null;
  const autoPlayPayload =
    currentItem && (currentItem.exerciseType === "vocab" || currentItem.exerciseType === "kanji_read")
      ? (currentItem.payload as Partial<VocabPayload> | undefined)
      : undefined;
  const autoPlayWord = typeof autoPlayPayload?.word === "string" ? autoPlayPayload.word : "";
  const autoPlayReading =
    typeof autoPlayPayload?.reading === "string" ? autoPlayPayload.reading : undefined;

  useEffect(() => {
    if (
      !audioAutoPlayActive ||
      !revealed ||
      currentEntryKey === null ||
      effectiveCompleted ||
      !autoPlayLanguage ||
      (autoPlayExerciseType !== "vocab" && autoPlayExerciseType !== "kanji_read") ||
      !autoPlayWord
    ) {
      return;
    }
    const cardKey = `${currentEntryKey}:${deckRevision}`;
    if (lastVocabAutoPlayedRef.current === cardKey) return;
    const spoken = resolveVocabSpeechText(autoPlayWord, autoPlayReading, autoPlayLanguage);
    const timer = window.setTimeout(() => {
      lastVocabAutoPlayedRef.current = cardKey;
      speakText(spoken, autoPlayLanguage);
    }, 120);
    return () => {
      window.clearTimeout(timer);
      stopAllAudio();
    };
  }, [
    audioAutoPlayActive,
    autoPlayExerciseType,
    autoPlayLanguage,
    autoPlayReading,
    autoPlayWord,
    currentEntryKey,
    deckRevision,
    effectiveCompleted,
    revealed,
  ]);

  const revealedUserAnswer = revealed ? textInput.trim() : "";

  useEffect(() => {
    if (!currentItem || effectiveCompleted) {
      setPageContext(null);
      return;
    }
    const rawPayload: unknown = currentItem.payload;
    const payloadObj =
      rawPayload && typeof rawPayload === "object" && !Array.isArray(rawPayload)
        ? (rawPayload as Record<string, unknown>)
        : null;
    const defaultHint =
      payloadObj && typeof payloadObj.askHint === "string" ? payloadObj.askHint : undefined;
    const shortHead =
      payloadObj && typeof payloadObj.word === "string" && payloadObj.word
        ? payloadObj.word
        : payloadObj && typeof payloadObj.targetKanji === "string" && payloadObj.targetKanji
          ? payloadObj.targetKanji
          : t.exerciseTypes[currentItem.exerciseType];
    const instructionNote = revealed
      ? "Card is already revealed. Explain freely. If learnerEvaluation is present, align with the exact correctedSentence and graderFeedback shown on screen (noting when the card's stored sampleAnswer uses a different valid phrasing)."
      : "Card is NOT revealed yet. Answer only what the learner asked (for example, the meaning of a word). Do NOT volunteer hints on how to solve the card unless the learner asks for a hint, and never spoil the answer unless the learner explicitly asks for it.";
    const combinedGraderFeedback = evalResult
      ? [evalResult.mistakeHint, evalResult.feedback].filter(Boolean).join(" ")
      : "";
    const learnerEvaluation =
      revealed && (revealedUserAnswer || evalResult)
        ? {
            ...(revealedUserAnswer ? { userAnswer: revealedUserAnswer } : {}),
            ...(evalResult
              ? {
                  passed: evalResult.passed,
                  ...(evalResult.modelAnswer ? { correctedSentence: evalResult.modelAnswer } : {}),
                  ...(combinedGraderFeedback ? { graderFeedback: combinedGraderFeedback } : {}),
                }
              : {}),
          }
        : undefined;
    const practiceThreadKey = getLessonPracticeThreadKey(currentUnitId, currentItem.id);
    setPageContext({
      label: currentUnitCode ? `${currentUnitCode}: ${shortHead}` : shortHead,
      threadKey: practiceThreadKey,
      contextText: JSON.stringify({
        unit: currentUnitTitle ? `${currentUnitCode}: ${currentUnitTitle}` : currentUnitCode,
        mode: modeLabel ?? "Lesson practice deck",
        exerciseType: currentItem.exerciseType,
        revealed,
        instructionNote,
        card: payloadObj ?? {},
        ...(learnerEvaluation ? { learnerEvaluation } : {}),
      }),
      language: currentItem.language,
      defaultHint,
      quickPrompts: isPt
        ? revealed
          ? ["Explique este cartão", "Me dê outros exemplos"]
          : ["Me dê uma dica sem revelar a resposta", "Explique o padrão gramatical", "Como usar em outra frase?"]
        : revealed
          ? ["Explain this card", "Give me other examples"]
          : ["Give me a hint without spoiling it", "Explain the grammar pattern", "How is this used in context?"],
    });
    return () => setPageContext(null);
  }, [
    currentItem,
    currentUnitCode,
    currentUnitId,
    currentUnitTitle,
    effectiveCompleted,
    evalResult,
    isPt,
    modeLabel,
    revealed,
    revealedUserAnswer,
    setPageContext,
    t.exerciseTypes,
  ]);

  const handleAdvance = (requeueAgain: boolean) => {
    if (currentItem) {
      clearThread(getLessonPracticeThreadKey(currentUnitId, currentItem.id));
    }
    resetCardUi();
    const curPos = currentEntry
      ? deckEntries.findIndex((entry) => entry.entryKey === currentEntry.entryKey)
      : -1;
    if (requeueAgain && currentItem) {
      setDeckEntries((prev) => {
        const next = [...prev];
        const prevCurPos = currentEntry
          ? prev.findIndex((entry) => entry.entryKey === currentEntry.entryKey)
          : -1;
        const insertAt = Math.min(next.length, (prevCurPos >= 0 ? prevCurPos : index) + 3);
        next.splice(insertAt, 0, makeDeckEntry(currentItem.id));
        return next;
      });
    }
    if (effectiveIndex + 1 >= deck.length && !requeueAgain) {
      setCompleted(true);
      return;
    }
    setIndex(curPos >= 0 ? curPos + 1 : index + 1);
  };

  const handleTypedInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (revealed || evaluating) return;
    cancelRomajiCaretRaf();
    const raw = e.target.value.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
    if (evalError) setEvalError(null);
    if (particleHint) setParticleHint(null);
    const isComposing = Boolean((e.nativeEvent as InputEvent | undefined)?.isComposing);
    if (currentItem?.language !== "JP" || isComposing) {
      setTextInput(raw);
      answerLimitWarning.notifyValueLength(raw.length);
      return;
    }
    const target = e.currentTarget;
    const caret = target.selectionStart ?? raw.length;
    const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
    const clamped = value.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
    setTextInput(clamped);
    answerLimitWarning.notifyValueLength(clamped.length);
    if (clamped !== raw) {
      romajiCaretRafRef.current = requestAnimationFrame(() => {
        romajiCaretRafRef.current = null;
        try {
          if (document.activeElement === target && target.value === clamped) {
            const pos = Math.min(nextCaret, clamped.length);
            target.setSelectionRange(pos, pos);
          }
        } catch {
          // Ignore selection errors
        }
      });
    }
  };

  const checkTypedCard = async () => {
    if (!currentItem) return;
    const finalInput =
      currentItem.language === "JP" ? finalizeJapaneseRomaji(textInput) : textInput;
    if (finalInput !== textInput) {
      setTextInput(finalInput);
      answerLimitWarning.notifyValueLength(finalInput.length);
    }
    const isBlank = !finalInput.trim();

    if (currentItem.exerciseType === "cloze") {
      const p = currentItem.payload as Partial<ClozePayload> | undefined;
      const acceptedAnswers = Array.isArray(p?.acceptedAnswers)
        ? p.acceptedAnswers.filter((a): a is string => typeof a === "string")
        : [];
      const answerDisplay = typeof p?.answerDisplay === "string" ? p.answerDisplay : "";
      const before = typeof p?.before === "string" ? p.before : "";
      const after = typeof p?.after === "string" ? p.after : "";
      const baseVerb = typeof p?.baseVerb === "string" ? p.baseVerb : "";
      const explanation = typeof p?.explanation === "string" ? p.explanation : "";
      if (isBlank) {
        setParticleHint(null);
        setEvalError(null);
        setEvalResult({
          passed: false,
          feedback: explanation,
        });
        answerLimitWarning.clear();
        setRevealed(true);
        return;
      }
      const match = checkClozeAnswer({
        userInput: finalInput,
        acceptedAnswers,
        language: currentItem.language,
        answerDisplay,
        before,
        after,
        baseVerb,
      });
      if (!match.passed && match.particleTypingHint) {
        setEvalError(null);
        setParticleHint(match.particleTypingHint);
        return;
      }
      const mistakeHint =
        !match.passed && match.mistakeHint
          ? locale === "pt"
            ? match.mistakeHint.pt
            : match.mistakeHint.en
          : undefined;
      setParticleHint(null);
      setEvalError(null);
      setEvalResult({
        passed: match.passed,
        feedback: explanation,
        mistakeHint,
        accentHint: match.accentHint,
      });
      answerLimitWarning.clear();
      setRevealed(true);
      return;
    }

    if (currentItem.exerciseType === "transform" || currentItem.exerciseType === "produce") {
      const p = currentItem.payload as Partial<TransformPayload & ProducePayload> | undefined;
      const cue = typeof p?.cue === "string" ? p.cue : "";
      const sampleAnswer = typeof p?.sampleAnswer === "string" ? p.sampleAnswer : "";
      const explanation = typeof p?.explanation === "string" ? p.explanation : "";
      const requiredKeywords = Array.isArray(p?.requiredKeywords)
        ? p.requiredKeywords.filter((k): k is string => typeof k === "string")
        : undefined;
      if (isBlank) {
        setEvalError(null);
        setEvalResult({
          passed: false,
          feedback: explanation,
          modelAnswer: sampleAnswer,
        });
        answerLimitWarning.clear();
        setRevealed(true);
        return;
      }
      if (
        sampleAnswer &&
        matchesSampleAnswerExactly({
          userInput: finalInput,
          sampleAnswer,
          language: currentItem.language,
        })
      ) {
        setEvalError(null);
        setEvalResult({
          passed: true,
          feedback: currentItem.language === "JP" ? "よくできました！" : "Bien joué !",
          modelAnswer: sampleAnswer,
        });
        answerLimitWarning.clear();
        setRevealed(true);
        return;
      }
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setEvalError(
          isPt
            ? "Erro de rede ao verificar sua resposta. Toque em Tentar novamente."
            : "Network error while checking your answer. Tap Retry."
        );
        return;
      }
      evalAbortRef.current?.abort();
      const controller = new AbortController();
      evalAbortRef.current = controller;
      setEvaluating(true);
      try {
        const res = await fetch("/api/ai/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            language: currentItem.language,
            exerciseType: currentItem.exerciseType,
            cue,
            userAnswer: finalInput,
            sampleAnswer,
            requiredKeywords,
            explanation,
            uiLocale: locale,
          }),
        });
        if (controller.signal.aborted || evalAbortRef.current !== controller) return;
        const rawData = (await res.json().catch(() => null)) as unknown;
        const data = (
          rawData && typeof rawData === "object" && !Array.isArray(rawData) ? rawData : {}
        ) as {
          passed?: boolean;
          feedback?: string;
          modelAnswer?: string;
          modelAnswerKana?: string;
          minorSlips?: MinorSlip[];
          error?: string;
        };
        if (controller.signal.aborted || evalAbortRef.current !== controller) return;
        if (!res.ok || typeof data.passed !== "boolean") {
          setEvalError(
            typeof data.error === "string" && data.error
              ? data.error
              : isPt
                ? "A verificação por IA não conseguiu responder agora. Toque em Tentar novamente."
                : "AI check couldn’t reach the server right now. Tap Retry."
          );
          return;
        }
        setEvalError(null);
        setEvalResult({
          passed: Boolean(data.passed),
          feedback: typeof data.feedback === "string" ? data.feedback : explanation,
          modelAnswer: typeof data.modelAnswer === "string" ? data.modelAnswer : sampleAnswer,
          minorSlips: Array.isArray(data.minorSlips) ? data.minorSlips : undefined,
          modelAnswerKana:
            typeof data.modelAnswerKana === "string" && data.modelAnswerKana.trim()
              ? data.modelAnswerKana.trim()
              : undefined,
        });
        answerLimitWarning.clear();
        setRevealed(true);
      } catch {
        if (controller.signal.aborted || evalAbortRef.current !== controller) return;
        setEvalError(
          isPt
            ? "Erro de rede ao verificar sua resposta. Toque em Tentar novamente."
            : "Network error while checking your answer. Tap Retry."
        );
      } finally {
        if (evalAbortRef.current === controller) {
          evalAbortRef.current = null;
        }
        if (!controller.signal.aborted) {
          setEvaluating(false);
        }
      }
    }
  };

  const isAutoGraded =
    currentItem?.exerciseType === "nuance" ||
    currentItem?.exerciseType === "listen" ||
    currentItem?.exerciseType === "cloze" ||
    currentItem?.exerciseType === "transform" ||
    currentItem?.exerciseType === "produce";

  return (
    <div className="space-y-5">
      {/* Top navigation row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToRecap}
          className="text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ←{" "}
          {backLabel ??
            (isPt
              ? `Voltar ao resumo (${unit?.code ?? ""})`
              : `Back to ${unit?.code ?? ""} recap`)}
        </button>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => applyFilter(filter, true)}
            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
          >
            {t.lessons.shuffle}
          </button>
          {deck.length > 0 && !effectiveCompleted && (
            <span className="font-mono text-[var(--nook-ink-subtle)]">
              {Math.min(effectiveIndex + 1, deck.length)} / {deck.length}
            </span>
          )}
        </div>
      </div>

      {/* Category filter row if lesson has multiple card formats */}
      {availableFilters.length > 2 && (
        <div className="flex flex-wrap gap-1.5 text-xs">
          {availableFilters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => applyFilter(f.key)}
                className={`rounded-lg border px-2.5 py-1 font-medium transition-colors ${
                  active
                    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Deck Body */}
      {effectiveCompleted || !currentItem || !currentEntry ? (
        <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center">
          <div className="text-base font-semibold text-[var(--nook-ink)]">
            {deck.length === 0
              ? emptyTitle ??
                (isPt
                  ? `Ainda não há cartões em ${unit?.code ?? ""}`
                  : `No cards in ${unit?.code ?? ""} yet`)
              : completeTitle ??
                (isPt
                  ? `Prática de ${unit?.code ?? ""} concluída`
                  : `Finished ${unit?.code ?? ""} practice`)}
          </div>
          <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {deck.length === 0
              ? isPt
                ? "Revise as notas gramaticais no resumo acima ou desbloqueie mais cartões quando quiser."
                : "Review the grammar notes in the recap above, or unlock more cards anytime."
              : isPt
                ? "Você concluiu todos os cartões desta prática."
                : "You went through every card in this deck."}
          </p>
          {deck.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => applyFilter(filter, true)}
                className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
              >
                {t.lessons.practiceAgain}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--nook-accent)]">
                {t.exerciseTypes[currentItem.exerciseType]}
              </span>
              <span className="truncate text-xs text-[var(--nook-ink-muted)]">
                {currentUnitTitle ? `${currentUnitCode}: ${currentUnitTitle}` : currentUnitCode}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleAdvance(false)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
            >
              <span>{isPt ? "Pular" : "Skip"}</span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </button>
          </div>

          {currentItem.exerciseType === "kanji" ? (
            <KanjiCanvas
              key={`${currentItem.id}-${currentEntry.entryKey}-${deckRevision}`}
              payload={currentItem.payload as KanjiPayload}
              autoGuided={autoGuidedKanji}
              onGrade={(isRight) => handleAdvance(!isRight)}
              askOpen={askOpen}
            />
          ) : currentItem.exerciseType === "speak" ? (
            <SpeakCard
              key={`${currentItem.id}-${currentEntry.entryKey}-${deckRevision}`}
              language={currentItem.language}
              payload={currentItem.payload as SpeakPayload}
              studiedKanji={studiedKanji}
              aiAllowed={aiAllowed}
              onGrade={(isRight) => handleAdvance(!isRight)}
              onCantSpeakNow={onCantSpeakNow}
            />
          ) : (
            <>
              {currentItem.exerciseType === "listen" && (
                <ListenCard
                  key={`${currentItem.id}-${currentEntry.entryKey}-${deckRevision}`}
                  itemId={currentItem.id}
                  payload={currentItem.payload as ListenPayload}
                  language={currentItem.language}
                  studiedKanji={studiedKanji}
                  masteredWords={masteredWords}
                  repIndex={effectiveIndex}
                  onAnswered={(isRight) => {
                    if (revealed) return;
                    setEvalResult({ passed: isRight, feedback: "" });
                    setRevealed(true);
                  }}
                />
              )}

              {(currentItem.exerciseType === "vocab" ||
                currentItem.exerciseType === "kanji_read") && (() => {
                const isKanjiRead = currentItem.exerciseType === "kanji_read";
                const p = currentItem.payload as Partial<VocabPayload> | undefined;
                const word = typeof p?.word === "string" ? p.word : "";
                const reading = typeof p?.reading === "string" ? p.reading : "";
                const kanjiRuby = typeof p?.kanjiRuby === "string" ? p.kanjiRuby : undefined;
                const meaning = typeof p?.meaning === "string" ? p.meaning : "";
                const contextCue = typeof p?.contextCue === "string" ? p.contextCue : "";
                const contextSentence =
                  typeof p?.contextSentence === "string" ? p.contextSentence : "";
                const exampleSentence =
                  typeof p?.exampleSentence === "string" ? p.exampleSentence : "";
                const exampleEnglish =
                  typeof p?.exampleEnglish === "string" ? p.exampleEnglish : "";
                const hasContext = Boolean(contextSentence.trim());
                const hasExample = Boolean(exampleSentence.trim());
                const hasExampleEnglish = Boolean(exampleEnglish.trim());
                return (
                  <div className="space-y-3 py-5 text-center">
                    <div className="text-4xl font-semibold leading-snug tracking-tight text-[var(--nook-ink)] sm:text-5xl">
                      {currentItem.language === "JP" ? (
                        <RubyText
                          text={word}
                          reading={reading || undefined}
                          kanjiRuby={kanjiRuby}
                          kanjiReadMode={isKanjiRead}
                          studiedKanji={studiedKanji}
                          masteredWords={isKanjiRead ? undefined : masteredWords}
                          scale="display"
                        />
                      ) : (
                        word
                      )}
                    </div>
                    {contextCue && (
                      <div className="text-sm text-[var(--nook-ink-muted)]">
                        (
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={contextCue}
                            studiedKanji={studiedKanji}
                            masteredWords={isKanjiRead ? undefined : masteredWords}
                          />
                        ) : (
                          contextCue
                        )}
                        )
                      </div>
                    )}
                    {(revealed || hasContext) && (
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        {revealed && (
                          <ListenChip
                            text={resolveVocabSpeechText(
                              word,
                              reading || undefined,
                              currentItem.language
                            )}
                            language={currentItem.language}
                            label={t.common.listen}
                          />
                        )}
                        {!revealed && hasContext && (
                          <button
                            type="button"
                            onClick={() => setContextPeeked((v) => !v)}
                            aria-expanded={contextPeeked}
                            className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                              contextPeeked
                                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                            }`}
                          >
                            {contextPeeked ? t.common.hide : isPt ? "Contexto" : "Context"}
                          </button>
                        )}
                      </div>
                    )}
                    {!revealed ? (
                      hasContext &&
                      contextPeeked && (
                        <p className="mx-auto max-w-md pt-1 text-sm leading-loose text-[var(--nook-ink-muted)]">
                          {currentItem.language === "JP" ? (
                            <RubyText
                              text={contextSentence}
                              studiedKanji={studiedKanji}
                              masteredWords={isKanjiRead ? undefined : masteredWords}
                            />
                          ) : (
                            contextSentence
                          )}
                        </p>
                      )
                    ) : (
                      <div className="mx-auto max-w-md space-y-2 border-t border-[var(--nook-border)] pt-3">
                        {reading && reading.trim() !== word.trim() && (
                          <div className="text-base font-medium text-[var(--nook-accent)]">
                            {reading}
                          </div>
                        )}
                        {(() => {
                          const displayMeaning = normalizeCardDefinition(meaning);
                          const cleanExampleTranslation = exampleEnglish.trim();
                          const showExampleTranslation =
                            hasExampleEnglish &&
                            normalizeCardDefinition(cleanExampleTranslation).toLowerCase() !==
                              displayMeaning.toLowerCase();
                          return (
                            <>
                              <div className="whitespace-pre-line text-base font-medium leading-relaxed text-[var(--nook-ink)]">
                                {displayMeaning}
                              </div>
                              {(hasExample || showExampleTranslation) && (
                                <div className="space-y-1 pt-2 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                                  {hasExample && (
                                    <div className="flex items-center justify-center gap-1.5 leading-loose text-[var(--nook-ink)]">
                                      <span>
                                        {currentItem.language === "JP" ? (
                                          <RubyText text={exampleSentence} showAll />
                                        ) : (
                                          exampleSentence
                                        )}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          speakText(
                                            resolveVocabExampleSpeechText(
                                              exampleSentence,
                                              word,
                                              reading || undefined,
                                              currentItem.language
                                            ),
                                            currentItem.language
                                          )
                                        }
                                        title={
                                          isPt ? "Ouvir frase de exemplo" : "Listen to example sentence"
                                        }
                                        aria-label={
                                          isPt ? "Ouvir frase de exemplo" : "Listen to example sentence"
                                        }
                                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-accent)]"
                                      >
                                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                        </svg>
                                      </button>
                                    </div>
                                  )}
                                  {showExampleTranslation && (
                                    <div className="text-[var(--nook-ink-subtle)]">{cleanExampleTranslation}</div>
                                  )}
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "nuance" && (() => {
                const p = currentItem.payload as Partial<NuancePayload> | undefined;
                const promptText = typeof p?.prompt === "string" ? p.prompt : "";
                const options = Array.isArray(p?.options)
                  ? p.options
                      .filter((o): o is NonNullable<NuancePayload["options"][number]> =>
                        Boolean(o && typeof o === "object")
                      )
                      .map((o) => ({
                        text: typeof o.text === "string" ? o.text : "",
                        correct: Boolean(o.correct),
                        explanation: typeof o.explanation === "string" ? o.explanation : "",
                      }))
                  : [];
                const pickedOpt = selectedNuance !== null ? (options[selectedNuance] ?? null) : null;
                const correctOpt = options.find((o) => o.correct) ?? null;
                const nuanceSegments = computeNuanceOptionSegments(
                  options.map((o) => o.text),
                  currentItem.language
                );
                const renderNuanceText = (text: string) =>
                  currentItem.language === "JP" ? (
                    <RubyText
                      text={text}
                      studiedKanji={studiedKanji}
                      masteredWords={masteredWords}
                    />
                  ) : (
                    text
                  );
                const combinedWrongExplanation = pickedOpt
                  ? combineNuanceWrongExplanation(
                      pickedOpt.explanation,
                      correctOpt?.explanation
                    )
                  : "";
                const cleanCorrectExplanation = pickedOpt
                  ? stripLeadingCorrectPraise(pickedOpt.explanation) || pickedOpt.explanation
                  : "";
                return (
                  <div className="space-y-4">
                    <p className="text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
                      {currentItem.language === "JP" ? (
                        <RubyText
                          text={promptText}
                          studiedKanji={studiedKanji}
                          masteredWords={masteredWords}
                        />
                      ) : (
                        promptText
                      )}
                    </p>
                    <div className="space-y-2.5">
                      {options.map((opt, idx) => {
                        let cls =
                          "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]";
                        if (selectedNuance !== null) {
                          if (opt.correct) {
                            cls =
                              "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]";
                          } else if (idx === selectedNuance) {
                            cls =
                              "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] text-[var(--nook-ink)]";
                          } else {
                            cls =
                              "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] opacity-55";
                          }
                        }
                        const optionClass = `w-full rounded-xl border p-3.5 text-left transition-colors ${cls}`;
                        const diffSegments = nuanceSegments?.[idx] ?? null;
                        const optionInner = (
                          <div className="text-sm font-medium leading-loose">
                            {diffSegments ? (
                              currentItem.language === "JP" ? (
                                <RubyText
                                  text={opt.text}
                                  studiedKanji={studiedKanji}
                                  masteredWords={masteredWords}
                                  highlightRanges={{
                                    ranges: getNuanceDiffRanges(diffSegments),
                                    className: "font-semibold text-[var(--nook-ink)]",
                                    dimClassName: "font-normal text-[var(--nook-ink-muted)]",
                                  }}
                                />
                              ) : (
                                <>
                                  {diffSegments.map((seg, segIdx) => (
                                    <span
                                      key={segIdx}
                                      className={
                                        seg.diff
                                          ? "font-semibold text-[var(--nook-ink)]"
                                          : "font-normal text-[var(--nook-ink-muted)]"
                                      }
                                    >
                                      {renderNuanceText(seg.text)}
                                    </span>
                                  ))}
                                </>
                              )
                            ) : (
                              renderNuanceText(opt.text)
                            )}
                          </div>
                        );
                        if (selectedNuance !== null) {
                          return (
                            <div key={idx} className={`${optionClass} select-text`}>
                              {optionInner}
                            </div>
                          );
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setSelectedNuance(idx);
                              setRevealed(true);
                            }}
                            className={optionClass}
                          >
                            {optionInner}
                          </button>
                        );
                      })}
                    </div>
                    {pickedOpt && (
                      <div
                        className={`space-y-1 rounded-xl border p-3.5 ${
                          pickedOpt.correct
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                            : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)]"
                        }`}
                      >
                        <div
                          className={`text-xs font-semibold ${
                            pickedOpt.correct
                              ? "text-[var(--nook-accent)]"
                              : "text-[var(--nook-warn)]"
                          }`}
                        >
                          {pickedOpt.correct ? t.study.correct : t.study.wrong}
                        </div>
                        <p
                          className={`text-sm text-[var(--nook-ink)] ${
                            currentItem.language === "JP" ? "leading-[2]" : "leading-relaxed"
                          }`}
                        >
                          {currentItem.language === "JP" ? (
                            <RubyText
                              text={
                                pickedOpt.correct
                                  ? cleanCorrectExplanation
                                  : combinedWrongExplanation
                              }
                              showAll
                            />
                          ) : pickedOpt.correct ? (
                            cleanCorrectExplanation
                          ) : (
                            combinedWrongExplanation
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "reading" && (() => {
                const p = currentItem.payload as Partial<ReadingPayload> | undefined;
                const segments = Array.isArray(p?.segments)
                  ? p.segments.filter((s): s is ReadingPayload["segments"][number] =>
                      Boolean(s && typeof s === "object")
                    )
                  : [];
                const fullPassage = segments
                  .map((s) =>
                    typeof s.kanji === "string" && s.kanji
                      ? s.kanji
                      : typeof s.text === "string"
                        ? s.text
                        : ""
                  )
                  .join("");
                return (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <ListenChip
                        text={fullPassage}
                        language={currentItem.language}
                        label={t.common.listen}
                      />
                    </div>
                    <p className="text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      {segments.map((seg, i) => {
                        if (typeof seg.kanji !== "string" || !seg.kanji) {
                          return <span key={i}>{typeof seg.text === "string" ? seg.text : ""}</span>;
                        }
                        const safeFurigana =
                          typeof seg.furigana === "string" ? seg.furigana : undefined;
                        const nextSeg = segments[i + 1];
                        const followingPlain =
                          nextSeg && !nextSeg.kanji && typeof nextSeg.text === "string"
                            ? nextSeg.text
                            : "";
                        const autoShow = masteredWords
                          ? !isRubyTokenMastered(
                              seg.kanji,
                              safeFurigana,
                              followingPlain,
                              masteredWords
                            )
                          : hasUnstudiedKanji(seg.kanji, studiedKanji);
                        return (
                          <ruby
                            key={i}
                            onClick={() =>
                              setShownFurigana((prev) => ({ ...prev, [i]: !prev[i] }))
                            }
                            className={`furi-word ${autoShow || shownFurigana[i] ? "shown" : ""}`}
                          >
                            {seg.kanji}
                            <rt>{safeFurigana ?? ""}</rt>
                          </ruby>
                        );
                      })}
                    </p>
                    {revealed && (
                      <div className="border-t border-[var(--nook-border)] pt-3 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                        {typeof p?.translation === "string" ? p.translation : ""}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "cloze" && (() => {
                const p = currentItem.payload as Partial<ClozePayload> | undefined;
                const clozeCue = typeof p?.cue === "string" ? p.cue : "";
                const clozeBefore = typeof p?.before === "string" ? p.before : "";
                const clozeAfter = typeof p?.after === "string" ? p.after : "";
                const clozeBaseVerb = typeof p?.baseVerb === "string" ? p.baseVerb : "";
                const clozeAnswerDisplay =
                  typeof p?.answerDisplay === "string" ? p.answerDisplay : "";
                const clozeAcceptedAnswers = Array.isArray(p?.acceptedAnswers)
                  ? p.acceptedAnswers.filter((a): a is string => typeof a === "string")
                  : undefined;
                return (
                  <div className="space-y-4">
                    {clozeCue && !/\[blank\]|_{2,}/i.test(clozeCue) && (
                      <div className="text-sm leading-snug text-[var(--nook-ink-muted)]">
                        <LinkedCueText text={clozeCue} language={currentItem.language} />
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={clozeBefore}
                            studiedKanji={studiedKanji}
                            masteredWords={masteredWords}
                          />
                        ) : (
                          clozeBefore
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3 py-1.5 text-sm">
                        {clozeBaseVerb.trim() && (
                          <span className="text-xs text-[var(--nook-ink-muted)]">
                            {currentItem.language === "JP" ? (
                              <RubyText
                                text={clozeBaseVerb}
                                studiedKanji={studiedKanji}
                                masteredWords={masteredWords}
                              />
                            ) : (
                              clozeBaseVerb
                            )}{" "}
                            →
                          </span>
                        )}
                        {(evalResult?.passed && evalResult.accentHint) ||
                        (evalResult && !evalResult.passed) ? (
                          <ClozeSlippedInline
                            typedAnswer={textInput}
                            corrected={evalResult.accentHint ?? clozeAnswerDisplay}
                            tone={evalResult.passed ? "accent" : "warn"}
                            extractAccentSpan={Boolean(evalResult.accentHint)}
                            language={currentItem.language}
                            acceptedAnswers={clozeAcceptedAnswers}
                          />
                        ) : (
                          <input
                            type="text"
                            maxLength={AI_INPUT_LIMITS.exerciseAnswerChars}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            readOnly={revealed}
                            value={textInput}
                            onChange={handleTypedInputChange}
                            onKeyDown={(e) => {
                              if (e.nativeEvent.isComposing || e.keyCode === 229 || e.repeat) return;
                              if (e.key === "Enter" && !revealed && !isTouchPointerDevice()) {
                                e.preventDefault();
                                void checkTypedCard();
                              }
                            }}
                            placeholder={t.study.typePlaceholder}
                            className="w-36 bg-transparent text-base font-medium text-[var(--nook-ink)] focus:outline-none sm:w-44"
                          />
                        )}
                      </span>
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={clozeAfter}
                            studiedKanji={studiedKanji}
                            masteredWords={masteredWords}
                          />
                        ) : (
                          clozeAfter
                        )}
                      </span>
                    </div>
                    {particleHint && !revealed && (
                      <div
                        role="status"
                        className="rounded-xl border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nook-ink)]"
                      >
                        <strong className="font-semibold text-[var(--nook-warn)]">
                          {locale === "pt" ? "Dica de digitação:" : "Typing tip:"}
                        </strong>{" "}
                        {locale === "pt" ? (
                          <>
                            Digite{" "}
                            <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                              {particleHint.romajiKey}
                            </code>{" "}
                            para a partícula{" "}
                            <strong className="font-semibold">
                              {particleHint.expectedParticle}
                            </strong>{" "}
                            e verifique de novo.
                          </>
                        ) : (
                          <>
                            Type{" "}
                            <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                              {particleHint.romajiKey}
                            </code>{" "}
                            for the particle{" "}
                            <strong className="font-semibold">
                              {particleHint.expectedParticle}
                            </strong>
                            , then check again.
                          </>
                        )}
                      </div>
                    )}
                    {evalResult && (
                      <ClozeFeedbackCard
                        passed={evalResult.passed}
                        feedback={evalResult.feedback}
                        mistakeHint={evalResult.mistakeHint}
                        expectedDisplay={clozeAnswerDisplay}
                        acceptedAnswers={clozeAcceptedAnswers}
                        typedAnswer={textInput}
                        accentHint={evalResult.accentHint}
                        exactLabel={t.study.correct}
                        inlineSlipShown={Boolean(evalResult.accentHint)}
                        inlineWrongShown={!evalResult.passed}
                        language={currentItem.language}
                      />
                    )}
                  </div>
                );
              })()}

              {(currentItem.exerciseType === "transform" ||
                currentItem.exerciseType === "produce") && (() => {
                const p = currentItem.payload as Partial<TransformPayload & ProducePayload> | undefined;
                const cue = typeof p?.cue === "string" ? p.cue : "";
                const sampleAnswer = typeof p?.sampleAnswer === "string" ? p.sampleAnswer : "";
                const sourceSentence =
                  typeof p?.sourceSentence === "string" ? p.sourceSentence : "";
                const placeholder = typeof p?.placeholder === "string" ? p.placeholder : "";
                const isProduce = currentItem.exerciseType === "produce";
                const produceLabel =
                  currentItem.language === "JP"
                    ? locale === "pt"
                      ? "Como dizer em japonês"
                      : "Express in Japanese"
                    : locale === "pt"
                      ? "Como dizer em francês"
                      : "Express in French";
                const producePlaceholder =
                  currentItem.language === "JP"
                    ? locale === "pt"
                      ? "Escreva em japonês..."
                      : "Write in Japanese..."
                    : locale === "pt"
                      ? "Escreva em francês..."
                      : "Write in French...";
                const activeMinorSlips =
                  revealed && evalResult?.passed && evalResult.minorSlips?.length
                    ? evalResult.minorSlips
                    : null;
                const resolvedModelAnswer = evalResult?.modelAnswer ?? sampleAnswer;
                const wrongInlineDiff = (() => {
                  if (!revealed || !evalResult || evalResult.passed || !textInput.trim()) return null;
                  const isJp = currentItem.language === "JP";
                  const diffTarget =
                    isJp && !/[\u3400-\u9fff\uf900-\ufaff々〆]/.test(textInput)
                      ? (resolveJapaneseModelKana(
                          resolvedModelAnswer,
                          evalResult.modelAnswerKana
                        ) ?? resolvedModelAnswer)
                      : resolvedModelAnswer;
                  if (isJp && /\[[^\]]*\]/.test(diffTarget)) return null;
                  return computeInlineSentenceDiff(textInput, diffTarget, currentItem.language);
                })();
                return (
                  <div className="space-y-3.5">
                    {isProduce ? (
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-[var(--nook-accent)]">
                          {produceLabel}
                        </div>
                        <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-3 text-sm font-medium leading-relaxed text-[var(--nook-ink)]">
                          <LinkedCueText text={cue} language={currentItem.language} />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="text-sm font-medium text-[var(--nook-ink)]">
                          <LinkedCueText text={cue} language={currentItem.language} />
                        </div>
                        {sourceSentence && (
                          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-sm italic leading-loose text-[var(--nook-ink-muted)]">
                            “
                            {currentItem.language === "JP" ? (
                              <RubyText
                                text={sourceSentence}
                                studiedKanji={studiedKanji}
                                masteredWords={masteredWords}
                              />
                            ) : (
                              sourceSentence
                            )}
                            ”
                          </div>
                        )}
                      </>
                    )}
                    {activeMinorSlips ? (
                      <SlippedAnswerPreview
                        answer={textInput}
                        minorSlips={activeMinorSlips}
                        minHeightClass="min-h-[100px]"
                      />
                    ) : wrongInlineDiff ? (
                      <WrongAnswerInlineDiff
                        ops={wrongInlineDiff}
                        language={currentItem.language}
                        minHeightClass="min-h-[100px]"
                      />
                    ) : revealed && !textInput.trim() ? null : (
                      <textarea
                        rows={3}
                        maxLength={AI_INPUT_LIMITS.exerciseAnswerChars}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        readOnly={revealed || evaluating}
                        value={textInput}
                        onChange={handleTypedInputChange}
                        onPaste={answerLimitWarning.handlePaste}
                        onKeyDown={answerLimitWarning.handleKeyDown}
                        placeholder={isProduce ? producePlaceholder : placeholder}
                        className="min-h-[100px] w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                      />
                    )}
                    {!revealed && answerLimitWarning.reason && (
                      <p className={INPUT_LIMIT_WARNING_CLASS}>
                        {formatInputLimitWarning({
                          reason: answerLimitWarning.reason,
                          maxChars: AI_INPUT_LIMITS.exerciseAnswerChars,
                          isPt: locale === "pt",
                        })}
                      </p>
                    )}
                    {evalError && (
                      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                        <div className="flex min-w-0 items-center gap-2">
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
                          <span>{evalError}</span>
                        </div>
                        <button
                          type="button"
                          disabled={evaluating}
                          onClick={() => void checkTypedCard()}
                          className="shrink-0 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 font-medium text-[var(--nook-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
                        >
                          {evaluating ? t.common.checking : t.common.retry}
                        </button>
                      </div>
                    )}
                    {evalResult && (
                      <ProductionFeedbackCard
                        passed={evalResult.passed}
                        feedback={evalResult.feedback}
                        modelAnswer={resolvedModelAnswer}
                        modelAnswerKana={evalResult.modelAnswerKana}
                        userAnswer={textInput}
                        minorSlips={evalResult.minorSlips}
                        inlineDiffShown={Boolean(wrongInlineDiff)}
                        language={currentItem.language}
                      />
                    )}
                  </div>
                );
              })()}

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <div className="flex items-center gap-2.5">
                  {!revealed ? (
                    currentItem.exerciseType === "cloze" ||
                    currentItem.exerciseType === "transform" ||
                    currentItem.exerciseType === "produce" ? (
                      <button
                        type="button"
                        disabled={evaluating}
                        onClick={() => void checkTypedCard()}
                        className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                      >
                        {evaluating ? t.common.checking : t.common.check}
                      </button>
                    ) : currentItem.exerciseType === "nuance" ||
                      currentItem.exerciseType === "listen" ? (
                      <span className="text-xs text-[var(--nook-ink-subtle)]">
                        {isPt ? "Escolha uma opção acima" : "Choose an option above"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealed(true)}
                        className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
                      >
                        {t.common.reveal}
                      </button>
                    )
                  ) : isAutoGraded ? (
                    <button
                      type="button"
                      onClick={() => {
                        let failed = evalResult !== null && !evalResult.passed;
                        if (currentItem.exerciseType === "nuance") {
                          const p = currentItem.payload as Partial<NuancePayload> | undefined;
                          const options = Array.isArray(p?.options)
                            ? p.options.filter(
                                (o): o is NonNullable<NuancePayload["options"][number]> =>
                                  Boolean(o && typeof o === "object")
                              )
                            : [];
                          failed =
                            selectedNuance !== null && !Boolean(options[selectedNuance]?.correct);
                        }
                        handleAdvance(failed);
                      }}
                      className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
                    >
                      {t.common.continue}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAdvance(true)}
                        className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                      >
                        {isPt ? "De novo" : "Again"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdvance(false)}
                        className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
                      >
                        {isPt ? "Próximo" : "Next"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
