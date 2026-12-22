"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dispatchDeskActivity } from "@/components/ActiveStudyTimeTracker";
import { AiInviteNotice } from "@/components/essays/AiInviteNotice";
import { AnnotatedEssayText } from "@/components/essays/AnnotatedEssayText";
import { RubyText } from "@/components/study/RubyText";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import {
  getDeskChatLobbyThreadKey,
  getDeskChatTopicThreadKey,
} from "@/lib/ask-threads";
import {
  isOfflineOrNetworkMessage,
  isVoiceRecordingSupported,
  localizeClientError,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";
import { isTtsSupported, speakText, stopSpeaking } from "@/lib/audio/tts";
import { buildUnlockedChatGrammarTopics } from "@/lib/curriculum-context";
import { getNextAlternatingLanguage, SPEAK_PROMPT_PREFIX } from "@/lib/garden";
import {
  buildCustomTopicSteps,
  buildSpeakSessionSteps,
  getSpeakTierMeta,
  resolveSpeakTier,
  SPEAK_TOPICS,
  type SpeakStepPrompt,
  type SpeakTopic,
} from "@/lib/speak-prompts";
import { normalizeCardDefinition } from "@/lib/typography";
import { findMatchingStudyItem } from "@/lib/watch-subtitles";
import type {
  MonologueVocabSuggestion,
  VoiceMonologueGradingResult,
} from "@/lib/ai/openrouter";
import type {
  CurriculumUnit,
  EssayGradingResult,
  Language,
  LanguageFilter,
  StudyItem,
  UnitStatus,
} from "@/types/nook";

const MAX_SINGLE_REQUEST_BASE64_CHARS = 3_900_000;

interface MonologueApiPayload extends Partial<VoiceMonologueGradingResult> {
  error?: string;
}

interface RecordedStepClip {
  stepIndex: number;
  prompt: string;
  base64Wav: string;
  durationSec: number;
  audioUrl: string;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function shortGrammarTag(targetGrammar?: string): string | null {
  if (!targetGrammar) return null;
  const part = targetGrammar.split(":")[0]?.trim();
  return part || null;
}

function mergeMonologueBatchResults(
  first: VoiceMonologueGradingResult,
  second: VoiceMonologueGradingResult
): VoiceMonologueGradingResult {
  const transcript = [first.transcript.trim(), second.transcript.trim()]
    .filter(Boolean)
    .join("\n\n");
  const accuracyScore = Math.round(
    (first.grading.accuracyScore + second.grading.accuracyScore) / 2
  );
  const naturalnessSummary = [
    first.grading.naturalnessSummary.trim(),
    second.grading.naturalnessSummary.trim(),
  ]
    .filter(Boolean)
    .join(" ");
  const pronunciationNote =
    [first.pronunciationNote?.trim(), second.pronunciationNote?.trim()]
      .filter(Boolean)
      .join(" ") || undefined;
  const naturalVersion =
    [first.naturalVersion?.trim(), second.naturalVersion?.trim()]
      .filter(Boolean)
      .join("\n\n") || undefined;

  const patternsSeen = new Set<string>();
  const patternsUsed: string[] = [];
  for (const p of [...first.grading.patternsUsed, ...second.grading.patternsUsed]) {
    const key = p.toLowerCase();
    if (!patternsSeen.has(key)) {
      patternsSeen.add(key);
      patternsUsed.push(p);
    }
  }

  const vocabSeen = new Set<string>();
  const suggestedVocab: MonologueVocabSuggestion[] = [];
  for (const v of [...first.suggestedVocab, ...second.suggestedVocab]) {
    const key = v.word.toLowerCase();
    if (!vocabSeen.has(key)) {
      vocabSeen.add(key);
      suggestedVocab.push(v);
    }
  }

  return {
    transcript,
    grading: {
      accuracyScore,
      naturalnessSummary,
      corrections: [
        ...first.grading.corrections,
        ...second.grading.corrections,
      ].slice(0, 10),
      patternsUsed: patternsUsed.slice(0, 8),
      kanjiUsed: [],
      kanaForLearnedKanji: [],
    },
    pronunciationNote,
    naturalVersion,
    suggestedVocab: suggestedVocab.slice(0, 6),
  };
}

interface VoiceMonologuePanelProps {
  languageFilter: LanguageFilter;
  allItems: StudyItem[];
  studiedKanji: Set<string>;
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  unlockedBoundaries: Record<Language, string>;
  aiAllowed: boolean;
  aiStatusLoaded: boolean;
  isSignedIn: boolean;
  onSaveCompletedMonologue: (
    entry: {
      language: Language;
      prompt: string;
      essayText: string;
      grading: EssayGradingResult;
    },
    expectedUserId?: string | null
  ) => void;
  renderFeedback: (
    lang: Language,
    grading: EssayGradingResult,
    essayText?: string
  ) => React.ReactNode;
}

export function VoiceMonologuePanel({
  languageFilter,
  allItems,
  studiedKanji,
  units,
  unitStates,
  unlockedBoundaries,
  aiAllowed,
  aiStatusLoaded,
  isSignedIn,
  onSaveCompletedMonologue,
  renderFeedback,
}: VoiceMonologuePanelProps) {
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const { setPageContext } = useAsk();
  const { state, cloudUser, addCustomVocabItem, removeCustomVocabItem } = useNook();

  const isBothMode = languageFilter === "ALL";
  const defaultBothLang = useMemo(
    () => getNextAlternatingLanguage(state.compositions, "chat"),
    [state.compositions]
  );
  const [selectedLang, setSelectedLang] = useState<Language>(
    languageFilter === "ALL" ? defaultBothLang : languageFilter
  );
  const language: Language = languageFilter === "ALL" ? selectedLang : languageFilter;

  const [mode, setMode] = useState<"prompt" | "free">("prompt");
  const [promptIdxByLang, setPromptIdxByLang] = useState<Record<Language, number>>({
    JP: 0,
    FR: 0,
  });
  const [customTopic, setCustomTopic] = useState("");
  const customTopicWarning = useInputLimitWarning(AI_INPUT_LIMITS.chatTopicChars);

  // Auto-leveled speaking tier from highest studied Défi / MNN curriculum unit
  const speakTier = useMemo(
    () => resolveSpeakTier(language, units, unitStates),
    [language, units, unitStates]
  );
  const tierMeta = useMemo(
    () => getSpeakTierMeta(speakTier, language),
    [speakTier, language]
  );

  // Stepped session state
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [recordedClips, setRecordedClips] = useState<RecordedStepClip[]>([]);
  const [recState, setRecState] = useState<"idle" | "recording" | "paused">("idle");
  const [startingMic, setStartingMic] = useState(false);
  const [stoppingClip, setStoppingClip] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmittedClips, setLastSubmittedClips] = useState<RecordedStepClip[] | null>(null);
  const [result, setResult] = useState<VoiceMonologueGradingResult | null>(null);
  const [activePromptTitle, setActivePromptTitle] = useState<string>("");
  const [savedVocabMap, setSavedVocabMap] = useState<Record<string, string>>({});
  const [speakingTtsKey, setSpeakingTtsKey] = useState<string | null>(null);

  const cloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  useEffect(() => {
    cloudUserIdRef.current = cloudUser?.id ?? null;
  }, [cloudUser?.id]);

  const recorderRef = useRef<VoiceRecordingHandle | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const clipAudioUrlsRef = useRef<string[]>([]);

  const revokeAllClipUrls = useCallback(() => {
    for (const url of clipAudioUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    clipAudioUrlsRef.current = [];
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.cancel();
      stopSpeaking();
      revokeAllClipUrls();
      dispatchDeskActivity(null);
    };
  }, [revokeAllClipUrls]);

  useEffect(() => {
    dispatchDeskActivity(
      recState !== "idle" || recordedClips.length > 0 || Boolean(result) ? "chat" : null
    );
    return () => dispatchDeskActivity(null);
  }, [recState, recordedClips.length, result]);

  const unitCodeMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of units) map.set(u.id, u.code);
    return map;
  }, [units]);

  // Real-life / DELF topics lightly paired with optional grammar nudges from unlocked units
  const promptDeck = useMemo<SpeakTopic[]>(() => {
    const unlocked = buildUnlockedChatGrammarTopics({
      units,
      unitStates,
      language,
      maxCount: 6,
      locale,
      defiUnlockedLessons: state.settings.defiUnlockedLessons,
      defiSprintLessons: state.settings.defiSprintLessons,
      defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
    });
    return SPEAK_TOPICS[language].map((topic, idx) => {
      const nudge = unlocked.length > 0 ? unlocked[idx % unlocked.length] : null;
      return nudge?.targetGrammar
        ? { ...topic, targetGrammar: nudge.targetGrammar }
        : topic;
    });
  }, [
    language,
    locale,
    state.settings.defiSprintLessons,
    state.settings.defiUnlockedLessons,
    state.settings.defiVocabPrepLessons,
    unitStates,
    units,
  ]);

  const activeIndex =
    promptDeck.length > 0 ? promptIdxByLang[language] % promptDeck.length : 0;
  const currentTopic = promptDeck[activeIndex] ?? SPEAK_TOPICS[language][0];

  const resolvedTitle =
    mode === "free"
      ? customTopic.trim() ||
        (isPt ? "Tema livre" : "Free topic")
      : isPt
        ? currentTopic.titlePt
        : currentTopic.title;

  const sessionSteps = useMemo<SpeakStepPrompt[]>(() => {
    if (mode === "free") {
      const label =
        customTopic.trim() ||
        (language === "FR" ? "votre sujet du jour" : "今日[きょう]のテーマ");
      return buildCustomTopicSteps(label, language, speakTier);
    }
    return buildSpeakSessionSteps(currentTopic, language, speakTier);
  }, [currentTopic, customTopic, language, mode, speakTier]);

  const clampedStepIdx = Math.min(activeStepIdx, Math.max(0, sessionSteps.length - 1));
  const currentStep = sessionSteps[clampedStepIdx] ?? sessionSteps[0];
  const isLastStep = clampedStepIdx >= sessionSteps.length - 1;

  const resolvedUsefulWords = mode === "free" ? [] : (currentTopic.usefulWords ?? []);
  const resolvedGrammar = mode === "free" ? undefined : currentTopic.targetGrammar;

  // Register Ask Nook context
  useEffect(() => {
    if (!result) {
      setPageContext({
        label: `${t.nav.desk}: ${t.desk.chat}`,
        threadKey: getDeskChatLobbyThreadKey(language),
        contextText: `Desk -> Voice Monologue (${language}, ${tierMeta.badge}). Topic: "${resolvedTitle}". Current prompt: "${currentStep.speechText}".${resolvedGrammar ? ` Target grammar: ${resolvedGrammar}.` : ""}`,
        language,
        quickPrompts: isPt
          ? [
              "Que conectores posso usar neste monólogo?",
              "Como estruturar a introdução e a conclusão?",
              "Me dê 3 expressões naturais para este tema",
            ]
          : [
              "What connectors fit this monologue?",
              "How should I structure my intro and conclusion?",
              "Give me 3 natural expressions for this topic",
            ],
      });
      return () => setPageContext(null);
    }

    setPageContext({
      label: `${t.desk.chat}: ${activePromptTitle || resolvedTitle}`,
      threadKey: getDeskChatTopicThreadKey(language, activePromptTitle || resolvedTitle),
      contextText: [
        `Desk -> Voice Monologue (${language}, ${tierMeta.badge})`,
        `Topic: ${activePromptTitle || resolvedTitle}`,
        `Transcript: ${result.transcript.slice(0, 1200)}`,
        `Feedback: ${result.grading.naturalnessSummary.slice(0, 400)}`,
      ].join("\n"),
      language,
      quickPrompts: isPt
        ? [
            "Explique uma das correções do meu monólogo",
            "Como deixar minha fala ainda mais natural?",
            "Me dê exemplos extras das palavras sugeridas",
          ]
        : [
            "Explain one of the corrections in my monologue",
            "How can I make my spoken phrasing sound more natural?",
            "Give me extra examples of the suggested words",
          ],
    });
    return () => setPageContext(null);
  }, [
    activePromptTitle,
    currentStep.speechText,
    isPt,
    language,
    resolvedGrammar,
    resolvedTitle,
    result,
    setPageContext,
    t.desk.chat,
    t.nav.desk,
    tierMeta.badge,
  ]);

  const clearMainTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetAll = useCallback(() => {
    abortRef.current?.abort();
    clearMainTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    stopSpeaking();
    setSpeakingTtsKey(null);
    revokeAllClipUrls();
    secondsRef.current = 0;
    setActiveStepIdx(0);
    setRecordedClips([]);
    setRecState("idle");
    setStoppingClip(false);
    setRecordSeconds(0);
    setSubmitting(false);
    setError(null);
    setLastSubmittedClips(null);
    setResult(null);
    setSavedVocabMap({});
  }, [clearMainTimer, revokeAllClipUrls]);

  const playPromptTts = useCallback(
    (key: string, text: string) => {
      if (!isTtsSupported() || !text.trim()) return;
      stopSpeaking();
      setSpeakingTtsKey(key);
      const started = speakText(text, language, {
        onEnd: () => {
          if (mountedRef.current) {
            setSpeakingTtsKey((prev) => (prev === key ? null : prev));
          }
        },
      });
      if (!started) {
        setSpeakingTtsKey(null);
      }
    },
    [language]
  );

  const handleToggleTts = useCallback(
    (key: string, text: string) => {
      if (speakingTtsKey === key) {
        stopSpeaking();
        setSpeakingTtsKey(null);
        return;
      }
      playPromptTts(key, text);
    },
    [playPromptTts, speakingTtsKey]
  );

  const postGradeBatch = useCallback(
    async (
      clips: RecordedStepClip[],
      topicLabel: string,
      controller: AbortController
    ): Promise<VoiceMonologueGradingResult> => {
      const res = await fetch("/api/ai/grade-monologue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          language,
          topic: topicLabel,
          targetGrammar: resolvedGrammar,
          unlockedBoundary: unlockedBoundaries[language],
          clips: clips.map((c) => ({
            prompt: c.prompt,
            audioBase64Wav: c.base64Wav,
            durationSec: c.durationSec,
          })),
          uiLocale: locale,
        }),
      });
      const rawText = await res.text();
      let data: MonologueApiPayload = {};
      try {
        const parsed = JSON.parse(rawText) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          data = parsed as MonologueApiPayload;
        }
      } catch {
        data = {};
      }
      if (!res.ok || !data.transcript || !data.grading) {
        throw new Error(
          typeof data.error === "string" && data.error.trim()
            ? data.error.trim()
            : isPt
              ? "Não foi possível avaliar seu monólogo agora. Tente novamente."
              : "Unable to evaluate your monologue right now. Please try again."
        );
      }
      return {
        transcript: data.transcript,
        grading: data.grading,
        pronunciationNote: data.pronunciationNote,
        naturalVersion: data.naturalVersion,
        suggestedVocab: Array.isArray(data.suggestedVocab) ? data.suggestedVocab : [],
      };
    },
    [isPt, language, locale, resolvedGrammar, unlockedBoundaries]
  );

  const submitSessionClips = useCallback(
    async (clips: RecordedStepClip[]) => {
      if (clips.length === 0) return;
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setError(
          localizeClientError(new TypeError("offline"), locale, {
            en: "Connection error. Please check your internet and try again.",
            pt: "Erro de conexão. Verifique sua internet e tente novamente.",
          })
        );
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setSubmitting(true);
      setError(null);
      setLastSubmittedClips(clips);

      const expectedUserId = cloudUserIdRef.current;
      const topicLabel = resolvedTitle.slice(0, 120);

      try {
        const totalChars = clips.reduce((sum, c) => sum + c.base64Wav.length, 0);
        let finalResult: VoiceMonologueGradingResult;

        if (totalChars <= MAX_SINGLE_REQUEST_BASE64_CHARS || clips.length === 1) {
          finalResult = await postGradeBatch(clips, topicLabel, controller);
        } else {
          // Safeguard for long B2/C1 sessions so no single serverless request exceeds body limits
          const firstBatch = clips.slice(0, 1);
          const secondBatch = clips.slice(1);
          const [firstRes, secondRes] = await Promise.all([
            postGradeBatch(firstBatch, topicLabel, controller),
            postGradeBatch(secondBatch, topicLabel, controller),
          ]);
          finalResult = mergeMonologueBatchResults(firstRes, secondRes);
        }

        if (controller.signal.aborted || !mountedRef.current) return;

        setActivePromptTitle(topicLabel);
        setResult(finalResult);
        setLastSubmittedClips(null);

        onSaveCompletedMonologue(
          {
            language,
            prompt: `${SPEAK_PROMPT_PREFIX}${topicLabel}`,
            essayText: finalResult.transcript,
            grading: finalResult.grading,
          },
          expectedUserId
        );
      } catch (err) {
        if (controller.signal.aborted || !mountedRef.current) return;
        setError(
          localizeClientError(err, locale, {
            en: "Could not grade your session right now. Tap Retry to try again.",
            pt: "Não foi possível corrigir sua sessão agora. Toque em Tentar novamente.",
          })
        );
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        if (mountedRef.current && !controller.signal.aborted) {
          setSubmitting(false);
        }
      }
    },
    [language, locale, onSaveCompletedMonologue, postGradeBatch, resolvedTitle]
  );

  const captureCurrentRecording = useCallback(async (): Promise<RecordedStepClip | null> => {
    const handle = recorderRef.current;
    if (!handle) return null;
    clearMainTimer();
    recorderRef.current = null;
    setRecState("idle");
    setStoppingClip(true);
    try {
      const { base64Wav, durationSec, audioBlob } = await handle.stop();
      if (!mountedRef.current) return null;
      const url = URL.createObjectURL(audioBlob);
      clipAudioUrlsRef.current.push(url);
      const clip: RecordedStepClip = {
        stepIndex: clampedStepIdx,
        prompt: currentStep.speechText,
        base64Wav,
        durationSec: Math.max(1, durationSec || secondsRef.current),
        audioUrl: url,
      };
      secondsRef.current = 0;
      setRecordSeconds(0);
      return clip;
    } catch (err) {
      if (mountedRef.current) {
        setError(
          localizeClientError(
            err,
            locale,
            {
              en: "Could not process your recording. Please try again.",
              pt: "Não foi possível processar sua gravação. Tente novamente.",
            },
            { isRecorder: true }
          )
        );
      }
      return null;
    } finally {
      if (mountedRef.current) {
        setStoppingClip(false);
      }
    }
  }, [clampedStepIdx, clearMainTimer, currentStep.speechText, locale]);

  const handleNextOrFinish = useCallback(async () => {
    if (submitting || stoppingClip) return;
    setError(null);
    stopSpeaking();
    setSpeakingTtsKey(null);

    const clip = await captureCurrentRecording();
    if (!clip || !mountedRef.current) return;

    const nextClips = [...recordedClips, clip];
    setRecordedClips(nextClips);

    if (!isLastStep) {
      const nextIdx = clampedStepIdx + 1;
      const nextStep = sessionSteps[nextIdx];
      setActiveStepIdx(nextIdx);
      if (nextStep) {
        playPromptTts(`step-${nextIdx}`, nextStep.speechText);
      }
    } else {
      await submitSessionClips(nextClips);
    }
  }, [
    captureCurrentRecording,
    clampedStepIdx,
    isLastStep,
    playPromptTts,
    recordedClips,
    sessionSteps,
    stoppingClip,
    submitSessionClips,
    submitting,
  ]);

  const handleFinishEarly = useCallback(async () => {
    if (submitting || stoppingClip || recordedClips.length === 0) return;
    stopSpeaking();
    setSpeakingTtsKey(null);
    if (recorderRef.current) {
      clearMainTimer();
      recorderRef.current.cancel();
      recorderRef.current = null;
      setRecState("idle");
      secondsRef.current = 0;
      setRecordSeconds(0);
    }
    await submitSessionClips(recordedClips);
  }, [clearMainTimer, recordedClips, stoppingClip, submitSessionClips, submitting]);

  const startTicking = useCallback(
    (hardMaxSec: number) => {
      clearMainTimer();
      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        setRecordSeconds(secondsRef.current);
        if (secondsRef.current >= hardMaxSec) {
          clearMainTimer();
          void handleNextOrFinish();
        }
      }, 1000);
    },
    [clearMainTimer, handleNextOrFinish]
  );

  const handleStartOrTogglePause = useCallback(async () => {
    if (!aiAllowed || submitting || startingMic || stoppingClip) return;
    setError(null);
    stopSpeaking();
    setSpeakingTtsKey(null);

    if (recState === "recording") {
      recorderRef.current?.pause();
      clearMainTimer();
      setRecState("paused");
      return;
    }

    if (recState === "paused") {
      recorderRef.current?.resume();
      setRecState("recording");
      startTicking(currentStep.goal.hardMaxSec);
      return;
    }

    if (!isVoiceRecordingSupported()) {
      setError(
        isPt
          ? "A gravação de voz não é suportada neste navegador."
          : "Voice recording is not supported in this browser."
      );
      return;
    }

    setStartingMic(true);
    try {
      const handle = await startVoiceRecording({
        targetSampleRate: 8000,
        onError: (err) => {
          if (!mountedRef.current) return;
          clearMainTimer();
          recorderRef.current = null;
          setRecState("idle");
          setError(
            localizeClientError(
              err,
              locale,
              {
                en: "Recording interrupted. Please try again.",
                pt: "Gravação interrompida. Tente novamente.",
              },
              { isRecorder: true }
            )
          );
        },
      });
      if (!mountedRef.current) {
        handle.cancel();
        return;
      }
      recorderRef.current = handle;
      secondsRef.current = 0;
      setRecordSeconds(0);
      setRecState("recording");
      startTicking(currentStep.goal.hardMaxSec);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(
        localizeClientError(
          err,
          locale,
          {
            en: "Could not access microphone. Check browser permissions.",
            pt: "Não foi possível acessar o microfone. Verifique as permissões.",
          },
          { isRecorder: true }
        )
      );
    } finally {
      if (mountedRef.current) setStartingMic(false);
    }
  }, [
    aiAllowed,
    clearMainTimer,
    currentStep.goal.hardMaxSec,
    isPt,
    locale,
    recState,
    startingMic,
    startTicking,
    stoppingClip,
    submitting,
  ]);

  const handleRedoCurrentStep = useCallback(() => {
    clearMainTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    secondsRef.current = 0;
    setRecordSeconds(0);
    setRecState("idle");
    setError(null);
  }, [clearMainTimer]);

  const handleCyclePrompt = () => {
    if (recState !== "idle" || submitting || stoppingClip) return;
    resetAll();
    setPromptIdxByLang((prev) => ({
      ...prev,
      [language]: (prev[language] + 1) % Math.max(1, promptDeck.length),
    }));
  };

  const handleToggleSaveVocab = useCallback(
    (vocab: MonologueVocabSuggestion) => {
      const key = vocab.word.toLowerCase();
      const existingSavedId = savedVocabMap[key];
      if (existingSavedId) {
        removeCustomVocabItem(existingSavedId);
        setSavedVocabMap((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        return;
      }
      const created = addCustomVocabItem({
        language,
        word: vocab.word,
        reading: language === "JP" ? (vocab.reading ?? "") : "",
        meaning: normalizeCardDefinition(vocab.meaning),
        contextSentence: vocab.exampleSentence ?? result?.transcript.slice(0, 200) ?? "",
        sourceTitle: activePromptTitle || resolvedTitle,
      });
      setSavedVocabMap((prev) => ({ ...prev, [key]: created.id }));
    },
    [
      activePromptTitle,
      addCustomVocabItem,
      language,
      removeCustomVocabItem,
      resolvedTitle,
      result?.transcript,
      savedVocabMap,
    ]
  );

  // ==================== GRADED FEEDBACK VIEW ====================
  if (result) {
    return (
      <div className="space-y-4">
        <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--nook-accent)]">
                  {isPt ? "Monólogo concluído" : "Monologue complete"}
                </span>
                <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--nook-accent)]">
                  {tierMeta.badge}
                </span>
              </div>
              <h3 className="mt-0.5 text-sm font-semibold text-[var(--nook-ink)]">
                {language === "JP" && !isPt ? (
                  <RubyText
                    text={activePromptTitle || resolvedTitle}
                    studiedKanji={studiedKanji}
                    showAll
                  />
                ) : (
                  activePromptTitle || resolvedTitle
                )}
              </h3>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-ink)]"
            >
              {isPt ? "Novo monólogo" : "New monologue"}
            </button>
          </div>

          {/* Purely in-session playback of recorded clips */}
          {recordedClips.length > 0 && (
            <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
              <div className="text-[11px] font-medium text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Suas gravações (reprodução apenas nesta sessão)"
                  : "Your recordings (in-session playback only)"}
              </div>
              <div className="space-y-2">
                {recordedClips.map((clip, idx) => (
                  <div key={clip.audioUrl} className="space-y-1">
                    {recordedClips.length > 1 && (
                      <div className="text-[11px] text-[var(--nook-ink-subtle)]">
                        {`#${idx + 1} (${formatSeconds(clip.durationSec)})`}
                      </div>
                    )}
                    <audio controls src={clip.audioUrl} className="h-8 w-full" preload="metadata" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transcript with inline red/green corrections */}
          <AnnotatedEssayText
            essayText={result.transcript}
            corrections={result.grading.corrections}
            language={language}
            heading={
              isPt
                ? "Transcrição e correções inline"
                : "Your transcript and inline corrections"
            }
            framed
          />

          {/* Pronunciation and spoken delivery */}
          {result.pronunciationNote && (
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              <span className="font-semibold text-[var(--nook-ink)]">
                {isPt ? "Pronúncia e ritmo:" : "Delivery and pronunciation:"}
              </span>{" "}
              {result.pronunciationNote}
            </div>
          )}

          {/* More natural spoken version + Listen */}
          {result.naturalVersion && (
            <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--nook-ink)]">
                  {isPt ? "Versão mais natural falada" : "More natural spoken version"}
                </span>
                {isTtsSupported() && (
                  <button
                    type="button"
                    onClick={() => handleToggleTts("natural", result.naturalVersion!)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                  >
                    {speakingTtsKey === "natural"
                      ? isPt
                        ? "Parar"
                        : "Stop"
                      : t.common.listen}
                  </button>
                )}
              </div>
              <p
                className={`whitespace-pre-line text-xs text-[var(--nook-ink)] ${
                  language === "JP" ? "leading-[2]" : "leading-relaxed"
                }`}
              >
                {language === "JP" ? (
                  <RubyText text={result.naturalVersion} studiedKanji={studiedKanji} showAll />
                ) : (
                  result.naturalVersion
                )}
              </p>
            </div>
          )}

          {/* 1-tap Save to Study vocabulary */}
          {result.suggestedVocab.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--nook-ink)]">
                {isPt ? "Vocabulário útil para salvar no Estudar" : "Useful words to save to Study"}
              </div>
              <div className="flex flex-wrap gap-2">
                {result.suggestedVocab.map((v) => {
                  const key = v.word.toLowerCase();
                  const justSavedId = savedVocabMap[key];
                  const matchedExisting = !justSavedId
                    ? findMatchingStudyItem(allItems, language, v.word, v.reading)
                    : null;
                  const unitBadge = matchedExisting
                    ? unitCodeMap.get(matchedExisting.unitId)
                    : undefined;

                  if (matchedExisting) {
                    return (
                      <div
                        key={v.word}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1.5 text-xs text-[var(--nook-accent)]"
                      >
                        <span className="font-semibold">{v.word}</span>
                        <span className="text-[11px] opacity-85">
                          {isPt ? "Já no Estudar ✓" : "In Study ✓"}
                          {unitBadge ? ` (${unitBadge})` : ""}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={v.word}
                      type="button"
                      onClick={() => handleToggleSaveVocab(v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                        justSavedId
                          ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                          : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-accent-border)]"
                      }`}
                    >
                      <span className="font-semibold">{v.word}</span>
                      <span className="text-[11px] text-[var(--nook-ink-muted)]">
                        {v.meaning}
                      </span>
                      <span className="ml-1 text-[11px] font-medium text-[var(--nook-accent)]">
                        {justSavedId
                          ? isPt
                            ? "Salvo ✓"
                            : "Saved ✓"
                          : isPt
                            ? "+ Salvar"
                            : "+ Save"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Detailed score and pattern summary */}
          {renderFeedback(language, result.grading, result.transcript)}
        </div>
      </div>
    );
  }

  // ==================== STEPPED PROMPT AND RECORD VIEW ====================
  const grammarBadge = shortGrammarTag(resolvedGrammar);
  const { minSec, maxSec, barMaxSec } = currentStep.goal;
  const inTargetZone = recordSeconds >= minSec && recordSeconds <= maxSec;
  const overTargetZone = recordSeconds > maxSec;
  const fillPct = Math.min(100, (recordSeconds / barMaxSec) * 100);
  const zoneLeftPct = (minSec / barMaxSec) * 100;
  const zoneWidthPct = ((maxSec - minSec) / barMaxSec) * 100;
  const goalRangeLabel = `${formatSeconds(minSec)} - ${formatSeconds(maxSec)}`;
  const sessionLocked = recState !== "idle" || recordedClips.length > 0 || submitting || stoppingClip;

  return (
    <div className="space-y-4">
      {aiStatusLoaded && !aiAllowed && (
        <AiInviteNotice
          isSignedIn={isSignedIn}
          featureName={isPt ? "Prática de fala" : "Voice monologue"}
        />
      )}

      <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
        {/* Top bar: mode toggle + language toggle (Both mode) + Next topic */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs">
            <button
              type="button"
              disabled={sessionLocked}
              onClick={() => setMode("prompt")}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors disabled:opacity-50 ${
                mode === "prompt"
                  ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {isPt ? "Tema guiado" : "Guided prompt"}
            </button>
            <button
              type="button"
              disabled={sessionLocked}
              onClick={() => setMode("free")}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors disabled:opacity-50 ${
                mode === "free"
                  ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {isPt ? "Tema livre" : "Free topic"}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isBothMode && (
              <div className="inline-flex rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs">
                {(["FR", "JP"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    disabled={sessionLocked}
                    onClick={() => setSelectedLang(lang)}
                    className={`rounded-lg px-2.5 py-1 font-medium transition-colors disabled:opacity-50 ${
                      language === lang
                        ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}

            {mode === "prompt" && promptDeck.length > 1 && (
              <button
                type="button"
                disabled={sessionLocked}
                onClick={handleCyclePrompt}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-ink)] disabled:opacity-40"
              >
                {isPt ? "Outro tema" : "Next topic"}
              </button>
            )}
          </div>
        </div>

        {/* Theme title + auto-detected tier badge + 3-step progress indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--nook-accent)]">
              {tierMeta.badge}
            </span>
            {grammarBadge && mode === "prompt" && (
              <span className="rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)]">
                {grammarBadge}
              </span>
            )}
          </div>

          <div
            className="flex items-center gap-1.5"
            aria-label={`${clampedStepIdx + 1} / ${sessionSteps.length}`}
          >
            {sessionSteps.map((s, idx) => (
              <span
                key={s.stepIndex}
                className={`h-1.5 w-6 rounded-full transition-colors ${
                  idx < clampedStepIdx
                    ? "bg-[var(--nook-accent)]"
                    : idx === clampedStepIdx
                      ? "bg-[var(--nook-accent)]/55"
                      : "bg-[var(--nook-border)]"
                }`}
              />
            ))}
          </div>
        </div>

        {mode === "free" ? (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[var(--nook-ink)]">
              {isPt
                ? "Sobre o que você quer falar hoje? (opcional)"
                : "What do you want to talk about today? (optional)"}
            </label>
            <input
              type="text"
              maxLength={AI_INPUT_LIMITS.chatTopicChars}
              value={customTopic}
              disabled={sessionLocked}
              onChange={(e) => {
                const next = e.target.value.slice(0, AI_INPUT_LIMITS.chatTopicChars);
                setCustomTopic(next);
                customTopicWarning.notifyValueLength(next.length);
              }}
              onPaste={customTopicWarning.handlePaste}
              onKeyDown={customTopicWarning.handleKeyDown}
              placeholder={
                isPt
                  ? "Ex.: o que fiz esta semana, um vídeo que assisti, planos de viagem..."
                  : "e.g. my week so far, a video I watched, weekend plans..."
              }
              className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none disabled:opacity-50"
            />
            {customTopicWarning.reason && (
              <p className={INPUT_LIMIT_WARNING_CLASS}>
                {formatInputLimitWarning({
                  reason: customTopicWarning.reason,
                  maxChars: AI_INPUT_LIMITS.chatTopicChars,
                  isPt,
                })}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[var(--nook-ink)]">
              {language === "JP" && !isPt ? (
                <RubyText text={resolvedTitle} studiedKanji={studiedKanji} showAll />
              ) : (
                resolvedTitle
              )}
            </h3>
            {currentTopic.targetGrammar && (
              <p className="text-xs text-[var(--nook-ink-muted)]">
                {currentTopic.targetGrammar}
              </p>
            )}
          </div>
        )}

        {/* Active pre-cached theme prompt card (instant transition + auto-play TTS) */}
        <div className="space-y-2 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-bg)] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--nook-accent)]">
              {isPt ? currentStep.kickerPt : currentStep.kickerEn}
            </span>
            {isTtsSupported() && (
              <button
                type="button"
                onClick={() =>
                  handleToggleTts(`step-${clampedStepIdx}`, currentStep.speechText)
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
              >
                {speakingTtsKey === `step-${clampedStepIdx}`
                  ? isPt
                    ? "Parar"
                    : "Stop"
                  : t.common.listen}
              </button>
            )}
          </div>

          <p
            className={`text-sm font-medium text-[var(--nook-ink)] ${
              language === "JP" ? "leading-[2]" : "leading-relaxed"
            }`}
          >
            {language === "JP" ? (
              <RubyText text={currentStep.prompt} studiedKanji={studiedKanji} showAll />
            ) : (
              currentStep.prompt
            )}
          </p>

          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {isPt ? currentStep.translationPt : currentStep.translationEn}
          </p>
        </div>

        {/* Useful phrases shown inline */}
        {resolvedUsefulWords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {resolvedUsefulWords.map((w, idx) => (
              <div
                key={idx}
                className="inline-flex items-baseline gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs"
              >
                <span
                  className={`font-medium text-[var(--nook-ink)] ${
                    language === "JP" ? "leading-[2]" : ""
                  }`}
                >
                  {language === "JP" ? (
                    <RubyText text={w.term} studiedKanji={studiedKanji} showAll />
                  ) : (
                    w.term
                  )}
                </span>
                <span className="text-[11px] text-[var(--nook-ink-muted)]">
                  {isPt ? w.meaningPt : w.meaning}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Completed step chips */}
        {recordedClips.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {recordedClips.map((clip, idx) => (
                <span
                  key={clip.audioUrl}
                  className="rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[var(--nook-accent)]"
                >
                  {`✓ #${idx + 1} (${formatSeconds(clip.durationSec)})`}
                </span>
              ))}
            </div>
            {recState === "idle" && !submitting && !stoppingClip && (
              <button
                type="button"
                onClick={() => void handleFinishEarly()}
                className="text-[11.5px] font-medium text-[var(--nook-ink-muted)] underline underline-offset-2 hover:text-[var(--nook-ink)]"
              >
                {isPt ? "Corrigir agora" : "Finish now"}
              </button>
            )}
          </div>
        )}

        {/* Quiet voice recorder dock with live target-time band */}
        <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-baseline gap-2">
                <div
                  className={`text-xl font-bold tabular-nums tracking-tight ${
                    recState === "paused"
                      ? "text-[var(--nook-warn)]"
                      : inTargetZone
                        ? "text-[var(--nook-accent)]"
                        : recState === "recording"
                          ? "text-[var(--nook-danger)]"
                          : "text-[var(--nook-ink)]"
                  }`}
                >
                  {formatSeconds(recordSeconds)}
                </div>

                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                    inTargetZone
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                      : overTargetZone
                        ? "border-[var(--nook-warn)]/40 bg-[var(--nook-warn)]/10 text-[var(--nook-warn)]"
                        : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)]"
                  }`}
                >
                  {isPt ? `Meta: ${goalRangeLabel}` : `Goal: ${goalRangeLabel}`}
                </span>

                {recState === "paused" && (
                  <span className="text-xs font-medium text-[var(--nook-warn)]">
                    {isPt ? "pausado" : "paused"}
                  </span>
                )}
              </div>

              {submitting && (
                <p className="text-[11.5px] text-[var(--nook-ink-subtle)]">
                  {isPt
                    ? "Transcrevendo e preparando suas correções..."
                    : "Transcribing and preparing your feedback..."}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={!aiAllowed || submitting || startingMic || stoppingClip}
              onClick={() => void handleStartOrTogglePause()}
              aria-label={
                recState === "recording"
                  ? isPt
                    ? "Pausar gravação"
                    : "Pause recording"
                  : recState === "paused"
                    ? isPt
                      ? "Retomar gravação"
                      : "Resume recording"
                    : isPt
                      ? "Começar a gravar"
                      : "Start recording"
              }
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm transition-all active:scale-95 disabled:opacity-40 ${
                recState === "recording"
                  ? "bg-[var(--nook-danger)] text-white ring-4 ring-[var(--nook-danger)]/25"
                  : recState === "paused"
                    ? "bg-[var(--nook-warn)] text-[var(--nook-accent-ink)]"
                    : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] hover:opacity-95"
              }`}
            >
              {recState === "recording" ? (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
              )}
            </button>
          </div>

          {/* Visual target-zone track */}
          <div className="space-y-1">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--nook-border)]/70">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 border-x border-[var(--nook-accent)]/55 bg-[var(--nook-accent)]/20"
                style={{ left: `${zoneLeftPct}%`, width: `${zoneWidthPct}%` }}
              />
              <div
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-300 ${
                  inTargetZone
                    ? "bg-[var(--nook-accent)]"
                    : overTargetZone
                      ? "bg-[var(--nook-warn)]"
                      : "bg-[var(--nook-ink-muted)]"
                }`}
                style={{ width: `${fillPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-[var(--nook-ink-subtle)]">
              <span>0:00</span>
              <span className="font-semibold text-[var(--nook-accent)]">{goalRangeLabel}</span>
              <span>{formatSeconds(barMaxSec)}</span>
            </div>
          </div>

          {recState !== "idle" && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-3">
              <button
                type="button"
                disabled={submitting || stoppingClip}
                onClick={handleRedoCurrentStep}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)] disabled:opacity-40"
              >
                {isPt ? "Regravar" : "Redo"}
              </button>
              <button
                type="button"
                disabled={submitting || stoppingClip || recordSeconds < 2}
                onClick={() => void handleNextOrFinish()}
                className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-95 disabled:opacity-40"
              >
                {stoppingClip
                  ? isPt
                    ? "Salvando trecho..."
                    : "Saving clip..."
                  : isLastStep
                    ? isPt
                      ? "Finalizar e corrigir"
                      : "Finish and get feedback"
                    : isPt
                      ? "Próxima pergunta"
                      : "Next prompt"}
              </button>
            </div>
          )}

          {error && (
            <div
              className={`flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
                isOfflineOrNetworkMessage(error)
                  ? "border-[var(--nook-border)] bg-[var(--nook-surface-2)] text-[var(--nook-ink-muted)]"
                  : "border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] text-[var(--nook-danger)]"
              }`}
            >
              <span>{error}</span>
              {lastSubmittedClips && aiAllowed && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitSessionClips(lastSubmittedClips)}
                  className="shrink-0 rounded-lg border border-current/25 px-2.5 py-1 text-[11px] font-medium hover:opacity-80 disabled:opacity-40"
                >
                  {isPt ? "Tentar novamente" : "Retry"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
