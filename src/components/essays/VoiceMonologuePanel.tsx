"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dispatchDeskActivity } from "@/components/ActiveStudyTimeTracker";
import { AiInviteNotice } from "@/components/essays/AiInviteNotice";
import { AnnotatedEssayText } from "@/components/essays/AnnotatedEssayText";
import { NookAudioClipPlayer } from "@/components/essays/NookAudioClipPlayer";
import { RubyText } from "@/components/study/RubyText";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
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
import { parseEssayGradingApiPayload } from "@/lib/backup";
import { getNextAlternatingLanguage, SPEAK_PROMPT_PREFIX } from "@/lib/garden";
import {
  buildSpeakSessionSteps,
  pickNextUncompletedSpeakTopicIndex,
  resolveSpeakProfile,
  SPEAK_TOPICS,
  stripRubyBrackets,
  type SpeakStepPrompt,
} from "@/lib/speak-prompts";
import type { VoiceMonologueGradingResult } from "@/lib/ai/openrouter";
import {
  base64WavToObjectUrl,
  deleteSpeakMonologueDraft,
  loadSpeakMonologueDraft,
  saveSpeakMonologueDraft,
} from "@/lib/storage/speak-drafts";
import { useAutoReloadHold } from "@/lib/use-auto-reload-hold";
import type {
  CurriculumUnit,
  EssayGradingResult,
  Language,
  LanguageFilter,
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

function SpeakAudioIcon({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2" />
      </svg>
    );
  }
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function RedoIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function partitionMonologueClipsIntoBatches(
  clips: RecordedStepClip[],
  maxBatchChars = MAX_SINGLE_REQUEST_BASE64_CHARS
): RecordedStepClip[][] {
  const batches: RecordedStepClip[][] = [];
  let current: RecordedStepClip[] = [];
  let currentChars = 0;
  for (const clip of clips) {
    const clipLen = clip.base64Wav.length;
    if (current.length > 0 && currentChars + clipLen > maxBatchChars) {
      batches.push(current);
      current = [clip];
      currentChars = clipLen;
    } else {
      current.push(clip);
      currentChars += clipLen;
    }
  }
  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}

function mergeMonologueBatchResults(
  batches: VoiceMonologueGradingResult[]
): VoiceMonologueGradingResult {
  if (batches.length === 1) return batches[0];
  const transcript = batches
    .map((b) => b.transcript.trim())
    .filter(Boolean)
    .join("\n\n");
  const scoreSum = batches.reduce((acc, b) => acc + b.grading.accuracyScore, 0);
  const accuracyScore = Math.round(scoreSum / Math.max(1, batches.length));
  const naturalnessSummary = batches
    .map((b) => b.grading.naturalnessSummary.trim())
    .filter(Boolean)
    .join(" ");
  const patternsSeen = new Set<string>();
  const patternsUsed: string[] = [];
  for (const batch of batches) {
    for (const p of batch.grading.patternsUsed) {
      const key = p.toLowerCase();
      if (!patternsSeen.has(key)) {
        patternsSeen.add(key);
        patternsUsed.push(p);
      }
    }
  }

  return {
    transcript,
    grading: {
      accuracyScore,
      naturalnessSummary,
      corrections: batches.flatMap((b) => b.grading.corrections).slice(0, 10),
      patternsUsed: patternsUsed.slice(0, 8),
      kanjiUsed: [],
      kanaForLearnedKanji: [],
    },
    suggestedVocab: [],
  };
}

interface VoiceMonologuePanelProps {
  languageFilter: LanguageFilter;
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
  ) => boolean | void;
  renderFeedback: (
    lang: Language,
    grading: EssayGradingResult,
    essayText?: string
  ) => React.ReactNode;
}

export function VoiceMonologuePanel({
  languageFilter,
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
  const { state, cloudUser } = useNook();

  const defaultBothLang = useMemo(
    () => getNextAlternatingLanguage(state.compositions, "chat"),
    [state.compositions]
  );
  const recommendedLang: Language =
    languageFilter === "ALL" ? defaultBothLang : languageFilter;
  const recommendedTopicIndex = useMemo(
    () =>
      pickNextUncompletedSpeakTopicIndex(
        SPEAK_TOPICS[recommendedLang],
        recommendedLang,
        state.compositions,
        SPEAK_PROMPT_PREFIX
      ),
    [recommendedLang, state.compositions]
  );

  // Lock language + topic once recording begins so saving results does not flip the screen mid-session
  const [lockedSession, setLockedSession] = useState<{
    language: Language;
    topicIndex: number;
  } | null>(null);
  const language: Language = lockedSession?.language ?? recommendedLang;

  // Auto-leveled speaking tier and exact level badge from highest studied curriculum unit
  const tierMeta = useMemo(
    () => resolveSpeakProfile(language, units, unitStates),
    [language, units, unitStates]
  );
  const speakTier = tierMeta.tier;

  // Stepped session state
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [recordedClips, setRecordedClips] = useState<RecordedStepClip[]>([]);
  const [recState, setRecState] = useState<"idle" | "recording">("idle");
  const [startingMic, setStartingMic] = useState(false);
  const [stoppingClip, setStoppingClip] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmittedClips, setLastSubmittedClips] = useState<RecordedStepClip[] | null>(null);
  const [draftPersisted, setDraftPersisted] = useState(false);
  const [restoredFromDraft, setRestoredFromDraft] = useState(false);
  const [result, setResult] = useState<VoiceMonologueGradingResult | null>(null);
  const [activePromptTitle, setActivePromptTitle] = useState<string>("");
  const [speakingTtsKey, setSpeakingTtsKey] = useState<string | null>(null);
  const [playingClipUrl, setPlayingClipUrl] = useState<string | null>(null);

  // Recorded clips and in-flight grading are active work: block PWA auto-reload meanwhile.
  useAutoReloadHold(
    !result &&
      (recordedClips.length > 0 ||
        recState !== "idle" ||
        stoppingClip ||
        submitting ||
        lastSubmittedClips !== null)
  );

  const userScope = cloudUser?.id ?? "local";
  const cloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  const userScopeRef = useRef<string>(userScope);
  useEffect(() => {
    cloudUserIdRef.current = cloudUser?.id ?? null;
    userScopeRef.current = cloudUser?.id ?? "local";
  }, [cloudUser?.id]);

  const recorderRef = useRef<VoiceRecordingHandle | null>(null);
  const startingMicRef = useRef(false);
  const stoppingClipRef = useRef(false);
  const submittingRef = useRef(false);
  const hasUserInteractedRef = useRef(false);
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
      startingMicRef.current = false;
      stoppingClipRef.current = false;
      submittingRef.current = false;
      // Do not abort an in-flight grade on unmount (Archive tab, Desk tab or JP/FR filter
      // switch, route change): let the request finish and save the completed session to the
      // archive via the provider (and clear its IndexedDB draft) instead of losing it.
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.cancel();
      stopSpeaking();
      revokeAllClipUrls();
      dispatchDeskActivity(null);
    };
  }, [revokeAllClipUrls]);

  // Restore any pending recorded clips from IndexedDB so recordings survive closing the app offline.
  useEffect(() => {
    let cancelled = false;
    void loadSpeakMonologueDraft(userScope, languageFilter).then((draft) => {
      if (
        cancelled ||
        !mountedRef.current ||
        userScopeRef.current !== userScope ||
        hasUserInteractedRef.current ||
        submittingRef.current ||
        !draft ||
        draft.clips.length === 0
      ) {
        return;
      }
      const deck = SPEAK_TOPICS[draft.language];
      if (!deck || deck.length === 0) return;
      const safeTopicIndex = draft.topicIndex % deck.length;
      const topic = deck[safeTopicIndex] ?? deck[0];
      const profile = resolveSpeakProfile(draft.language, units, unitStates);
      const steps = buildSpeakSessionSteps(topic, draft.language, profile.tier);
      const maxStepIdx = Math.max(0, steps.length - 1);
      const safeStepIdx = Math.min(Math.max(0, draft.activeStepIdx), maxStepIdx);

      const hydratedClips: RecordedStepClip[] = draft.clips.map((c) => {
        const audioUrl = base64WavToObjectUrl(c.base64Wav);
        if (audioUrl) {
          clipAudioUrlsRef.current.push(audioUrl);
        }
        return {
          stepIndex: Math.min(c.stepIndex, maxStepIdx),
          prompt: c.prompt,
          base64Wav: c.base64Wav,
          durationSec: c.durationSec,
          audioUrl,
        };
      });

      setLockedSession({ language: draft.language, topicIndex: safeTopicIndex });
      setRecordedClips(hydratedClips);
      setActiveStepIdx(safeStepIdx);
      setDraftPersisted(true);
      setRestoredFromDraft(true);
      if (draft.readyToSubmit) {
        setLastSubmittedClips(hydratedClips);
      }
    });
    return () => {
      cancelled = true;
    };
    // Only restore on mount or account/filter change (units/unitStates are read for step clamping).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userScope, languageFilter]);

  useEffect(() => {
    dispatchDeskActivity(
      recState !== "idle" || recordedClips.length > 0 || Boolean(result) ? "chat" : null
    );
    return () => dispatchDeskActivity(null);
  }, [recState, recordedClips.length, result]);

  const promptDeck = SPEAK_TOPICS[language];
  const activeIndex =
    promptDeck.length > 0
      ? (lockedSession?.topicIndex ?? recommendedTopicIndex) % promptDeck.length
      : 0;
  const currentTopic = promptDeck[activeIndex] ?? SPEAK_TOPICS[language][0];
  const resolvedTitle = isPt ? currentTopic.titlePt : currentTopic.title;
  const plainResolvedTitle = stripRubyBrackets(resolvedTitle);

  const sessionSteps = useMemo<SpeakStepPrompt[]>(
    () => buildSpeakSessionSteps(currentTopic, language, speakTier),
    [currentTopic, language, speakTier]
  );

  const clampedStepIdx = Math.min(activeStepIdx, Math.max(0, sessionSteps.length - 1));
  const currentStep = sessionSteps[clampedStepIdx] ?? sessionSteps[0];
  const isLastStep = clampedStepIdx >= sessionSteps.length - 1;
  const resolvedUsefulWords = currentTopic.usefulWords ?? [];
  const resolvedGrammarPoints = currentTopic.grammarPoints ?? [];

  // Register Ask Nook context
  useEffect(() => {
    if (!result) {
      setPageContext({
        label: `${t.nav.desk}: ${t.desk.chat}`,
        threadKey: getDeskChatLobbyThreadKey(language),
        contextText: `Desk -> Voice Monologue (${language}, ${tierMeta.badge}). Topic: "${plainResolvedTitle}". Current prompt: "${currentStep.speechText}".`,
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

    const plainTopicTitle = stripRubyBrackets(activePromptTitle || resolvedTitle);
    setPageContext({
      label: `${t.desk.chat}: ${plainTopicTitle}`,
      threadKey: getDeskChatTopicThreadKey(language, plainTopicTitle),
      contextText: [
        `Desk -> Voice Monologue (${language}, ${tierMeta.badge})`,
        `Topic: ${plainTopicTitle}`,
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
    plainResolvedTitle,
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

  const playPromptTts = useCallback(
    (key: string, text: string) => {
      if (!isTtsSupported() || !text.trim()) return;
      setPlayingClipUrl(null);
      stopSpeaking();
      setSpeakingTtsKey(null);
      const started = speakText(text, language, {
        onStart: () => {
          if (mountedRef.current) {
            setSpeakingTtsKey(key);
          }
        },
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
      const validatedGrading = data.grading
        ? parseEssayGradingApiPayload(data.grading, language)
        : null;
      if (
        !res.ok ||
        typeof data.transcript !== "string" ||
        !data.transcript.trim() ||
        !validatedGrading
      ) {
        throw new Error(
          typeof data.error === "string" && data.error.trim()
            ? data.error.trim()
            : isPt
              ? "Não foi possível avaliar seu monólogo agora. Tente novamente."
              : "Unable to evaluate your monologue right now. Please try again."
        );
      }
      return {
        transcript: data.transcript.trim(),
        grading: validatedGrading,
        pronunciationNote: data.pronunciationNote,
        naturalVersion: data.naturalVersion,
        suggestedVocab: Array.isArray(data.suggestedVocab) ? data.suggestedVocab : [],
      };
    },
    [isPt, language, locale, unlockedBoundaries]
  );

  const submitSessionClips = useCallback(
    async (clips: RecordedStepClip[]) => {
      if (clips.length === 0) {
        submittingRef.current = false;
        setSubmitting(false);
        return;
      }
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setLastSubmittedClips(clips);
        submittingRef.current = false;
        setSubmitting(false);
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
      submittingRef.current = true;
      setSubmitting(true);
      setError(null);
      setLastSubmittedClips(clips);

      const expectedUserId = cloudUserIdRef.current;
      const expectedUserScope = userScopeRef.current;
      const topicLabel = resolvedTitle.slice(0, 120);

      try {
        const batches = partitionMonologueClipsIntoBatches(
          clips,
          MAX_SINGLE_REQUEST_BASE64_CHARS
        );
        const batchResults = await Promise.all(
          batches.map((batch) => postGradeBatch(batch, topicLabel, controller))
        );
        const finalResult = mergeMonologueBatchResults(batchResults);

        if (controller.signal.aborted || cloudUserIdRef.current !== expectedUserId) {
          return;
        }

        const stepPrompts = clips
          .map((c) => sessionSteps[c.stepIndex]?.prompt ?? c.prompt)
          .filter((p) => p.trim().length > 0);
        const enrichedGrading: EssayGradingResult = {
          ...finalResult.grading,
          ...(stepPrompts.length > 0 ? { stepPrompts } : {}),
          levelBadge: tierMeta.badge,
        };
        const enrichedResult: VoiceMonologueGradingResult = {
          ...finalResult,
          grading: enrichedGrading,
        };

        const saved = onSaveCompletedMonologue(
          {
            language,
            prompt: `${SPEAK_PROMPT_PREFIX}${topicLabel}`,
            essayText: enrichedResult.transcript,
            grading: enrichedGrading,
          },
          expectedUserId
        );
        if (saved !== false) {
          void deleteSpeakMonologueDraft(expectedUserScope, language);
        }
        if (
          saved === false ||
          !mountedRef.current ||
          cloudUserIdRef.current !== expectedUserId
        ) {
          return;
        }

        setActivePromptTitle(topicLabel);
        setResult(enrichedResult);
        setLastSubmittedClips(null);
        setDraftPersisted(false);
        setRestoredFromDraft(false);
      } catch (err) {
        if (
          controller.signal.aborted ||
          !mountedRef.current ||
          cloudUserIdRef.current !== expectedUserId
        ) {
          return;
        }
        setError(
          localizeClientError(err, locale, {
            en: "Could not grade your session right now. Tap Retry to try again.",
            pt: "Não foi possível corrigir sua sessão agora. Toque em Tentar novamente.",
          })
        );
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        if (
          mountedRef.current &&
          !controller.signal.aborted &&
          cloudUserIdRef.current === expectedUserId
        ) {
          submittingRef.current = false;
          setSubmitting(false);
        }
      }
    },
    [
      language,
      locale,
      onSaveCompletedMonologue,
      postGradeBatch,
      resolvedTitle,
      sessionSteps,
      tierMeta.badge,
    ]
  );

  const captureCurrentRecording = useCallback(async (): Promise<RecordedStepClip | null> => {
    const handle = recorderRef.current;
    if (!handle || stoppingClipRef.current) return null;
    stoppingClipRef.current = true;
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
      stoppingClipRef.current = false;
      if (mountedRef.current) {
        setStoppingClip(false);
      }
    }
  }, [clampedStepIdx, clearMainTimer, currentStep.speechText, locale]);

  const handleNextOrFinish = useCallback(async () => {
    if (submittingRef.current || stoppingClipRef.current) return;
    hasUserInteractedRef.current = true;
    setError(null);
    stopSpeaking();
    setSpeakingTtsKey(null);
    if (isLastStep) {
      submittingRef.current = true;
      setSubmitting(true);
    }

    const clip = await captureCurrentRecording();
    if (!clip || !mountedRef.current) {
      if (isLastStep) {
        submittingRef.current = false;
        if (mountedRef.current) setSubmitting(false);
      }
      return;
    }

    const replacedClips = recordedClips.filter((c) => c.stepIndex === clip.stepIndex);
    for (const oldClip of replacedClips) {
      if (oldClip.audioUrl) {
        URL.revokeObjectURL(oldClip.audioUrl);
        clipAudioUrlsRef.current = clipAudioUrlsRef.current.filter((u) => u !== oldClip.audioUrl);
      }
    }
    const nextClips = [
      ...recordedClips.filter((c) => c.stepIndex !== clip.stepIndex),
      clip,
    ].sort((a, b) => a.stepIndex - b.stepIndex);
    setRecordedClips(nextClips);

    const nextActiveStepIdx = isLastStep ? clampedStepIdx : clampedStepIdx + 1;
    const targetTopicIndex = lockedSession?.topicIndex ?? activeIndex;
    const persisted = await saveSpeakMonologueDraft({
      userScope: userScopeRef.current,
      language,
      topicIndex: targetTopicIndex,
      activeStepIdx: nextActiveStepIdx,
      clips: nextClips.map((c) => ({
        stepIndex: c.stepIndex,
        prompt: c.prompt,
        base64Wav: c.base64Wav,
        durationSec: c.durationSec,
      })),
      readyToSubmit: isLastStep,
    });
    if (mountedRef.current) {
      setDraftPersisted(persisted);
      setRestoredFromDraft(false);
    }

    if (!isLastStep) {
      const nextStep = sessionSteps[nextActiveStepIdx];
      setActiveStepIdx(nextActiveStepIdx);
      if (nextStep) {
        playPromptTts(`step-${nextActiveStepIdx}`, nextStep.speechText);
      }
    } else {
      await submitSessionClips(nextClips);
    }
  }, [
    activeIndex,
    captureCurrentRecording,
    clampedStepIdx,
    isLastStep,
    language,
    lockedSession?.topicIndex,
    playPromptTts,
    recordedClips,
    sessionSteps,
    submitSessionClips,
  ]);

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

  const handleStartRecording = useCallback(async () => {
    if (
      !aiAllowed ||
      submittingRef.current ||
      startingMicRef.current ||
      stoppingClipRef.current ||
      recorderRef.current ||
      recState !== "idle"
    ) {
      return;
    }
    hasUserInteractedRef.current = true;
    setError(null);
    setLastSubmittedClips(null);
    stopSpeaking();
    setSpeakingTtsKey(null);

    if (!isVoiceRecordingSupported()) {
      setError(
        isPt
          ? "A gravação de voz não é suportada neste navegador."
          : "Voice recording is not supported in this browser."
      );
      return;
    }

    startingMicRef.current = true;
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
      if (!mountedRef.current || recorderRef.current) {
        handle.cancel();
        return;
      }
      recorderRef.current = handle;
      setLockedSession((prev) => prev ?? { language, topicIndex: activeIndex });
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
      startingMicRef.current = false;
      if (mountedRef.current) setStartingMic(false);
    }
  }, [
    activeIndex,
    aiAllowed,
    clearMainTimer,
    currentStep.goal.hardMaxSec,
    isPt,
    language,
    locale,
    recState,
    startTicking,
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

  const handleDiscardSession = useCallback(() => {
    if (submittingRef.current || stoppingClipRef.current) return;
    hasUserInteractedRef.current = true;
    clearMainTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    stopSpeaking();
    setSpeakingTtsKey(null);
    abortRef.current?.abort();
    abortRef.current = null;
    revokeAllClipUrls();
    secondsRef.current = 0;
    setRecordSeconds(0);
    setRecState("idle");
    setLockedSession(null);
    setActiveStepIdx(0);
    setRecordedClips([]);
    setLastSubmittedClips(null);
    setError(null);
    setDraftPersisted(false);
    setRestoredFromDraft(false);
    setPlayingClipUrl(null);
    void deleteSpeakMonologueDraft(userScopeRef.current, language);
  }, [clearMainTimer, language, revokeAllClipUrls]);

  // ==================== GRADED FEEDBACK VIEW ====================
  if (result) {
    return (
      <div className="space-y-4">
        <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--nook-accent)]">
                {isPt ? "Prática concluída" : "Speaking complete"}
              </span>
              <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--nook-ink-muted)]">
                {tierMeta.badge}
              </span>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-[var(--nook-ink)]">
              {language === "JP" ? (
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

          {/* Purely in-session playback of recorded clips */}
          {recordedClips.some((c) => Boolean(c.audioUrl)) && (
            <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
              <div className="text-[11px] font-medium text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Suas gravações (reprodução apenas nesta sessão)"
                  : "Your recordings (in-session playback only)"}
              </div>
              <div className="space-y-2">
                {recordedClips
                  .filter((clip) => Boolean(clip.audioUrl))
                  .map((clip, idx) => (
                    <NookAudioClipPlayer
                      key={`${clip.stepIndex}-${clip.audioUrl}`}
                      src={clip.audioUrl}
                      fallbackDurationSec={clip.durationSec}
                      clipLabel={recordedClips.length > 1 ? `#${idx + 1}` : undefined}
                    isActive={playingClipUrl === clip.audioUrl}
                    onActivate={() => {
                      stopSpeaking();
                      setSpeakingTtsKey(null);
                      setPlayingClipUrl(clip.audioUrl);
                    }}
                    onDeactivate={() => {
                      setPlayingClipUrl((prev) => (prev === clip.audioUrl ? null : prev));
                    }}
                    playLabel={
                      isPt
                        ? `Reproduzir gravação ${idx + 1}`
                        : `Play recording ${idx + 1}`
                    }
                    pauseLabel={
                      isPt
                        ? `Pausar gravação ${idx + 1}`
                        : `Pause recording ${idx + 1}`
                    }
                    seekLabel={
                      isPt
                        ? `Posição da gravação ${idx + 1}`
                        : `Seek recording ${idx + 1}`
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {/* Transcript with paired question context and inline red/green corrections */}
          <AnnotatedEssayText
            essayText={result.transcript}
            corrections={result.grading.corrections}
            language={language}
            sectionPrompts={result.grading.stepPrompts}
            studiedKanji={studiedKanji}
            heading={
              isPt
                ? "Transcrição e correções inline"
                : "Your transcript and inline corrections"
            }
            framed
          />

          {/* Detailed score and pattern summary */}
          {renderFeedback(language, result.grading, result.transcript)}
        </div>
      </div>
    );
  }

  // ==================== STEPPED PROMPT AND RECORD VIEW ====================
  const { minSec, maxSec, hardMaxSec } = currentStep.goal;
  const reachedGoal = recordSeconds >= minSec;
  const nearHardCap = recordSeconds >= Math.max(0, hardMaxSec - 10);
  const fillPct = Math.min(100, (recordSeconds / hardMaxSec) * 100);
  const zoneLeftPct = (minSec / hardMaxSec) * 100;
  const zoneWidthPct = ((maxSec - minSec) / hardMaxSec) * 100;
  const goalRangeLabel = `${formatSeconds(minSec)} - ${formatSeconds(maxSec)}`;

  return (
    <div className="space-y-4">
      {aiStatusLoaded && !aiAllowed && (
        <AiInviteNotice
          isSignedIn={isSignedIn}
          featureName={isPt ? "Prática de fala" : "Speaking practice"}
        />
      )}

      <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-3.5 sm:p-5">
        {/* Single slim top row: exact level pill on left, 3-step progress bars on right */}
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--nook-ink-muted)]">
            {tierMeta.badge}
          </span>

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

        <h3 className="text-base font-semibold leading-snug text-[var(--nook-ink)]">
          {language === "JP" && !isPt ? (
            <RubyText text={resolvedTitle} studiedKanji={studiedKanji} showAll />
          ) : (
            resolvedTitle
          )}
        </h3>

        {/* Active pre-cached theme prompt card (instant transition + auto-play TTS) */}
        <div className="space-y-2 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-bg)] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--nook-accent)]">
              {isPt ? currentStep.kickerPt : currentStep.kickerEn}
            </span>
            {isTtsSupported() && (
              <button
                type="button"
                aria-label={
                  speakingTtsKey === `step-${clampedStepIdx}`
                    ? isPt
                      ? "Parar áudio"
                      : "Stop audio"
                    : t.common.listen
                }
                title={
                  speakingTtsKey === `step-${clampedStepIdx}`
                    ? isPt
                      ? "Parar áudio"
                      : "Stop audio"
                    : t.common.listen
                }
                onClick={() =>
                  handleToggleTts(`step-${clampedStepIdx}`, currentStep.speechText)
                }
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  speakingTtsKey === `step-${clampedStepIdx}`
                    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                }`}
              >
                <SpeakAudioIcon playing={speakingTtsKey === `step-${clampedStepIdx}`} />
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

        {/* Option A: two calm all-neutral rows (Words & expressions + Grammar) */}
        {(resolvedUsefulWords.length > 0 || resolvedGrammarPoints.length > 0) && (
          <div className="space-y-2">
            {resolvedUsefulWords.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10.5px] font-medium uppercase tracking-wide text-[var(--nook-ink-subtle)]">
                  {isPt ? "Palavras e expressões" : "Words and expressions"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {resolvedUsefulWords.map((w, idx) => (
                    <div
                      key={`w-${idx}`}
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
              </div>
            )}

            {resolvedGrammarPoints.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10.5px] font-medium uppercase tracking-wide text-[var(--nook-ink-subtle)]">
                  {isPt ? "Gramática" : "Grammar"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {resolvedGrammarPoints.map((g, idx) => (
                    <div
                      key={`g-${idx}`}
                      className="inline-flex items-baseline gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs"
                    >
                      <span
                        className={`font-medium text-[var(--nook-ink)] ${
                          language === "JP" ? "leading-[2]" : ""
                        }`}
                      >
                        {language === "JP" ? (
                          <RubyText text={g.term} studiedKanji={studiedKanji} showAll />
                        ) : (
                          g.term
                        )}
                      </span>
                      <span className="text-[11px] text-[var(--nook-ink-muted)]">
                        {isPt ? g.meaningPt : g.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Completed step chips */}
        {recordedClips.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {recordedClips.map((clip, idx) => (
                <span
                  key={`${clip.stepIndex}-${clip.durationSec}-${clip.audioUrl}`}
                  className="rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[var(--nook-accent)]"
                >
                  {`✓ #${idx + 1} (${formatSeconds(clip.durationSec)})`}
                </span>
              ))}
            </div>
            {recState === "idle" && !submitting && !stoppingClip && (
              <button
                type="button"
                onClick={handleDiscardSession}
                className="text-[11px] font-medium text-[var(--nook-ink-subtle)] transition-colors hover:text-[var(--nook-ink)]"
              >
                {isPt ? "Descartar" : "Discard"}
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
                    nearHardCap
                      ? "text-[var(--nook-warn)]"
                      : reachedGoal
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
                    reachedGoal
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                      : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)]"
                  }`}
                >
                  {isPt ? `Meta: ${goalRangeLabel}` : `Goal: ${goalRangeLabel}`}
                </span>
              </div>

              {submitting && (
                <p className="text-[11.5px] text-[var(--nook-ink-subtle)]">
                  {isPt
                    ? "Transcrevendo e preparando suas correções..."
                    : "Transcribing and preparing your feedback..."}
                </p>
              )}
            </div>

            {recState === "recording" ? (
              <div
                role="status"
                aria-label={isPt ? "Gravando" : "Recording"}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--nook-danger)] text-white shadow-sm ring-4 ring-[var(--nook-danger)]/25"
              >
                <span className="h-3 w-3 animate-pulse rounded-full bg-white" aria-hidden="true" />
              </div>
            ) : (
              <button
                type="button"
                disabled={!aiAllowed || submitting || startingMic || stoppingClip}
                onClick={() => void handleStartRecording()}
                aria-label={isPt ? "Começar a gravar" : "Start recording"}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] shadow-sm transition-all hover:opacity-95 active:scale-95 disabled:opacity-40"
              >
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
              </button>
            )}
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
                  nearHardCap
                    ? "bg-[var(--nook-warn)]"
                    : reachedGoal
                      ? "bg-[var(--nook-accent)]"
                      : "bg-[var(--nook-ink-muted)]"
                }`}
                style={{ width: `${fillPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-[var(--nook-ink-subtle)]">
              <span>0:00</span>
              <span className="font-semibold text-[var(--nook-accent)]">{goalRangeLabel}</span>
              <span>{formatSeconds(hardMaxSec)}</span>
            </div>
          </div>

          {(recState !== "idle" || stoppingClip || submitting) && (
            <div className="flex items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-3">
              <button
                type="button"
                disabled={submitting || stoppingClip}
                onClick={handleRedoCurrentStep}
                aria-label={isPt ? "Regravar" : "Redo"}
                title={isPt ? "Regravar" : "Redo"}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-ink)] disabled:opacity-40"
              >
                <RedoIcon />
              </button>
              <button
                type="button"
                disabled={submitting || stoppingClip || recordSeconds < 2}
                onClick={() => void handleNextOrFinish()}
                className="whitespace-nowrap rounded-xl bg-[var(--nook-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-95 disabled:cursor-wait disabled:opacity-45"
              >
                {submitting || (stoppingClip && isLastStep)
                  ? isPt
                    ? "Corrigindo..."
                    : "Getting feedback..."
                  : stoppingClip
                    ? isPt
                      ? "Salvando trecho..."
                      : "Saving clip..."
                    : isLastStep
                      ? isPt
                        ? "Finalizar e corrigir"
                        : "Finish and get feedback"
                      : isPt
                        ? "Pronto e próxima pergunta"
                        : "Done and next question"}
              </button>
            </div>
          )}

          {!error && lastSubmittedClips && !submitting && recState === "idle" && (
            <div className="flex items-center justify-between gap-2.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-ink)]">
              <span>
                {isPt
                  ? "Gravações salvas neste dispositivo. Prontas para enviar quando você estiver online."
                  : "Recordings saved on this device. Ready to submit when you're back online."}
              </span>
              {aiAllowed && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitSessionClips(lastSubmittedClips)}
                  className="shrink-0 rounded-lg bg-[var(--nook-accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--nook-accent-ink)] hover:opacity-90 disabled:opacity-40"
                >
                  {isPt ? "Enviar agora" : "Submit now"}
                </button>
              )}
            </div>
          )}

          {!error && !lastSubmittedClips && restoredFromDraft && recordedClips.length > 0 && recState === "idle" && (
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2 text-[11.5px] text-[var(--nook-ink-muted)]">
              {isPt
                ? "Suas gravações anteriores foram restauradas neste dispositivo. Continue da próxima pergunta."
                : "Your previous recordings were restored on this device. Continue with the next question."}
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
              <div className="space-y-1">
                <div>{error}</div>
                {lastSubmittedClips && draftPersisted && (
                  <div className="text-[11px] opacity-85">
                    {isPt
                      ? "Salvo neste dispositivo — você pode fechar o app e tentar depois."
                      : "Saved on this device — you can close the app and retry later."}
                  </div>
                )}
              </div>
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
