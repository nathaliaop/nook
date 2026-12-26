"use client";

import { useEffect, useRef, useState } from "react";
import {
  isOfflineOrNetworkMessage,
  isVoiceRecordingSupported,
  localizeClientError,
  startVoiceRecording,
  type VoiceRecordingHandle,
} from "@/lib/audio/recorder";
import {
  createSpeechRecognition,
  pickBestSpokenAlternative,
  type BrowserSpeechRecognition,
  type SpokenCheckResult,
} from "@/lib/audio/speech";
import { isTtsSupported, speakText, stopSpeaking } from "@/lib/audio/tts";
import { useMessages } from "@/i18n/useMessages";
import { RubyText } from "./RubyText";
import type { Language, SpeakPayload } from "@/types/nook";
import { useAutoReloadHold } from "@/lib/use-auto-reload-hold";

interface SpeakCardProps {
  language: Language;
  payload: SpeakPayload;
  studiedKanji: Set<string>;
  aiAllowed?: boolean;
  autoPlay?: boolean;
  onGrade: (isRight: boolean) => void;
  onCantSpeakNow?: () => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const MAX_RECORD_SECONDS = 45;

export function SpeakCard({
  language,
  payload,
  studiedKanji,
  aiAllowed = false,
  autoPlay = false,
  onGrade,
  onCantSpeakNow,
}: SpeakCardProps) {
  const { t, locale } = useMessages();
  const browserRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const browserRecGenRef = useRef(0);
  const voiceRecRef = useRef<VoiceRecordingHandle | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordSecondsRef = useRef(0);
  const startingMicRef = useRef(false);
  const stoppingRef = useRef(false);
  const evalAbortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const hasPlayedRef = useRef(false);

  const [listening, setListening] = useState(false);
  const [activeMicMode, setActiveMicMode] = useState<"ai" | "browser" | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [checking, setChecking] = useState(false);
  useAutoReloadHold(checking);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<SpokenCheckResult | null>(null);
  // Once graded (right or wrong), gradedPassed stays locked as the official SRS grade,
  // while result and feedback can update on later practice retries (matches KanjiCanvas).
  const [gradedPassed, setGradedPassed] = useState<boolean | null>(null);
  const [micUnsupported, setMicUnsupported] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastAudioBase64, setLastAudioBase64] = useState<string | null>(null);
  const [speakingTts, setSpeakingTts] = useState(false);
  const [peeked, setPeeked] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      browserRecGenRef.current += 1;
      stoppingRef.current = false;
      evalAbortRef.current?.abort();
      evalAbortRef.current = null;
      stopSpeaking();
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      voiceRecRef.current?.cancel();
      voiceRecRef.current = null;
      try {
        browserRecRef.current?.stop();
      } catch {
        // Ignore stop errors on unmount
      }
      browserRecRef.current = null;
    };
  }, []);

  const targetText = typeof payload?.targetText === "string" ? payload.targetText : "";
  const rawCue = typeof payload?.cue === "string" ? payload.cue.trim() : "";
  const cleanCue = rawCue
    .replace(/^(?:Say aloud|Speak aloud|Diga em voz alta|Fale em voz alta)\s*:\s*/i, "")
    .trim();
  const englishGloss = typeof payload?.englishGloss === "string" ? payload.englishGloss.trim() : "";
  const acceptedKeywords = Array.isArray(payload?.acceptedKeywords)
    ? payload.acceptedKeywords.filter((kw): kw is string => typeof kw === "string")
    : [];
  const hasRecallPrompt = Boolean(englishGloss || cleanCue);
  const showTarget = !hasRecallPrompt || peeked || Boolean(result) || gradedPassed !== null;

  const prevCardKeyRef = useRef(`${language}:${targetText}`);
  useEffect(() => {
    const cardKey = `${language}:${targetText}`;
    if (prevCardKeyRef.current === cardKey) return;
    prevCardKeyRef.current = cardKey;
    hasPlayedRef.current = false;
    browserRecGenRef.current += 1;
    stoppingRef.current = false;
    evalAbortRef.current?.abort();
    evalAbortRef.current = null;
    stopSpeaking();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    recordSecondsRef.current = 0;
    voiceRecRef.current?.cancel();
    voiceRecRef.current = null;
    try {
      browserRecRef.current?.stop();
    } catch {
      // Ignore stop errors on target change
    }
    browserRecRef.current = null;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled || !mountedRef.current) return;
      setListening(false);
      setActiveMicMode(null);
      setChecking(false);
      setRecordSeconds(0);
      setSpeakingTts(false);
      setPeeked(false);
      setTranscript("");
      setResult(null);
      setGradedPassed(null);
      setErrorMsg(null);
      setLastAudioBase64(null);
      setMicUnsupported(false);
    });
    return () => {
      cancelled = true;
    };
  }, [language, targetText]);

  useEffect(() => {
    if (!autoPlay || !showTarget || hasPlayedRef.current || !isTtsSupported() || !targetText) return;
    const autoTimer = window.setTimeout(() => {
      if (
        !mountedRef.current ||
        hasPlayedRef.current ||
        browserRecRef.current ||
        voiceRecRef.current ||
        startingMicRef.current
      ) {
        return;
      }
      hasPlayedRef.current = true;
      speakText(targetText, language, {
        onStart: () => setSpeakingTts(true),
        onEnd: () => setSpeakingTts(false),
      });
    }, 180);
    return () => {
      window.clearTimeout(autoTimer);
    };
  }, [autoPlay, showTarget, language, targetText]);

  const handlePlayTarget = () => {
    if (listening || browserRecRef.current || voiceRecRef.current || startingMicRef.current) return;
    hasPlayedRef.current = true;
    if (!isTtsSupported() || !targetText) return;
    speakText(targetText, language, {
      onStart: () => setSpeakingTts(true),
      onEnd: () => setSpeakingTts(false),
    });
  };

  const handleCancelRecording = () => {
    browserRecGenRef.current += 1;
    stoppingRef.current = false;
    evalAbortRef.current?.abort();
    evalAbortRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    recordSecondsRef.current = 0;
    voiceRecRef.current?.cancel();
    voiceRecRef.current = null;
    try {
      browserRecRef.current?.stop();
    } catch {
      // Ignore stop errors on cancel
    }
    browserRecRef.current = null;
    setListening(false);
    setActiveMicMode(null);
    setChecking(false);
    setRecordSeconds(0);
    setTranscript("");
  };

  const evaluateRecordedAudio = async (base64Wav: string) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setErrorMsg(
        localizeClientError(new TypeError("offline"), locale, {
          en: "Could not check your recording right now. Please try again.",
          pt: "Não foi possível verificar sua gravação agora. Tente novamente.",
        })
      );
      setChecking(false);
      setRecordSeconds(0);
      return;
    }
    evalAbortRef.current?.abort();
    const controller = new AbortController();
    evalAbortRef.current = controller;
    setChecking(true);
    try {
      const res = await fetch("/api/ai/evaluate-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          language,
          targetText,
          cue: cleanCue || undefined,
          englishGloss,
          acceptedKeywords,
          audioBase64Wav: base64Wav,
          recallMode: hasRecallPrompt && !peeked && gradedPassed === null,
          uiLocale: locale,
        }),
      });
      if (controller.signal.aborted || !mountedRef.current) return;
      const rawText = await res.text();
      if (controller.signal.aborted || !mountedRef.current) return;
      let data: {
        transcript?: string;
        passed?: boolean;
        feedback?: string;
        pronunciationTip?: string;
        error?: string;
      } = {};
      try {
        const parsed = JSON.parse(rawText) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          data = parsed as typeof data;
        }
      } catch {
        data = {};
      }
      if (controller.signal.aborted || !mountedRef.current) return;
      if (!res.ok || typeof data.passed !== "boolean") {
        throw new Error(
          typeof data.error === "string" && data.error.trim()
            ? data.error.trim()
            : locale === "pt"
              ? "Não foi possível avaliar sua fala agora. Tente novamente."
              : "AI speech check is unavailable. Please try again."
        );
      }
      const heard = (typeof data.transcript === "string" ? data.transcript : "").trim();
      const apiFeedback =
        typeof data.feedback === "string" && data.feedback.trim() ? data.feedback.trim() : null;
      const apiTip =
        typeof data.pronunciationTip === "string" && data.pronunciationTip.trim()
          ? data.pronunciationTip.trim()
          : undefined;
      setErrorMsg(null);
      setLastAudioBase64(null);
      setTranscript(heard);
      setGradedPassed((prev) => (prev === null ? Boolean(data.passed) : prev));
      setResult({
        passed: data.passed,
        matchedKeywords: [],
        similarity: data.passed ? 1 : 0,
        feedback:
          apiFeedback ??
          (data.passed
            ? locale === "pt"
              ? "Pronúncia clara e natural!"
              : "Clear and natural pronunciation!"
            : locale === "pt"
              ? "Quase lá. Ouça uma vez e tente falar com calma."
              : "Close. Listen once and try speaking it smoothly."),
        pronunciationTip: apiTip,
      });
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setErrorMsg(
        localizeClientError(err, locale, {
          en: "Could not check your recording right now. Please try again.",
          pt: "Não foi possível verificar sua gravação agora. Tente novamente.",
        })
      );
    } finally {
      if (evalAbortRef.current === controller) {
        evalAbortRef.current = null;
      }
      if (mountedRef.current && !controller.signal.aborted) {
        setChecking(false);
        setRecordSeconds(0);
      }
    }
  };

  const stopAndEvaluateAiRecording = async () => {
    const handle = voiceRecRef.current;
    if (!handle || stoppingRef.current) return;
    stoppingRef.current = true;
    const gen = browserRecGenRef.current;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    recordSecondsRef.current = 0;
    setListening(false);
    setActiveMicMode(null);
    setChecking(true);
    setErrorMsg(null);

    try {
      const { base64Wav } = await handle.stop();
      if (voiceRecRef.current === handle) {
        voiceRecRef.current = null;
      }
      stoppingRef.current = false;
      if (!mountedRef.current || browserRecGenRef.current !== gen) return;
      setLastAudioBase64(base64Wav);
      await evaluateRecordedAudio(base64Wav);
    } catch (err) {
      if (voiceRecRef.current === handle) {
        voiceRecRef.current = null;
      }
      stoppingRef.current = false;
      if (!mountedRef.current || browserRecGenRef.current !== gen) return;
      setErrorMsg(
        localizeClientError(
          err,
          locale,
          {
            en: "Could not read your recording. Please try recording again.",
            pt: "Não foi possível processar sua gravação. Tente gravar novamente.",
          },
          { isRecorder: true }
        )
      );
      setChecking(false);
      setRecordSeconds(0);
    }
  };

  const handleToggleAiMic = async () => {
    if (checking || startingMicRef.current || stoppingRef.current) return;

    if (listening && voiceRecRef.current) {
      await stopAndEvaluateAiRecording();
      return;
    }

    if (!isVoiceRecordingSupported()) {
      setMicUnsupported(true);
      return;
    }

    const gen = ++browserRecGenRef.current;
    evalAbortRef.current?.abort();
    evalAbortRef.current = null;
    setMicUnsupported(false);
    setTranscript("");
    setResult(null);
    setErrorMsg(null);
    setLastAudioBase64(null);
    startingMicRef.current = true;

    let activeHandle: VoiceRecordingHandle | null = null;
    let failedEarly = false;
    try {
      const handle = await startVoiceRecording({
        onError: (err) => {
          failedEarly = true;
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          recordSecondsRef.current = 0;
          if (activeHandle && voiceRecRef.current === activeHandle) {
            voiceRecRef.current = null;
          }
          if (!mountedRef.current || browserRecGenRef.current !== gen) return;
          setListening(false);
          setActiveMicMode(null);
          setRecordSeconds(0);
          setErrorMsg(
            localizeClientError(
              err,
              locale,
              {
                en: "Recording failed. Please try recording again.",
                pt: "Falha na gravação. Tente gravar novamente.",
              },
              { isRecorder: true }
            )
          );
        },
      });
      activeHandle = handle;
      if (failedEarly || !mountedRef.current || browserRecGenRef.current !== gen) {
        handle.cancel();
        return;
      }
      stopSpeaking();
      setSpeakingTts(false);
      voiceRecRef.current = handle;
      setActiveMicMode("ai");
      setListening(true);
      recordSecondsRef.current = 0;
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        recordSecondsRef.current += 1;
        setRecordSeconds(recordSecondsRef.current);
        if (recordSecondsRef.current >= MAX_RECORD_SECONDS) {
          void stopAndEvaluateAiRecording();
        }
      }, 1000);
    } catch (err) {
      if (!mountedRef.current || browserRecGenRef.current !== gen) return;
      setErrorMsg(
        localizeClientError(
          err,
          locale,
          {
            en: "Microphone access was blocked. You can skip this card from the menu above.",
            pt: "O acesso ao microfone foi bloqueado. Você pode pular este cartão no menu acima.",
          },
          { isRecorder: true }
        )
      );
    } finally {
      startingMicRef.current = false;
    }
  };

  const handleToggleBrowserMic = () => {
    if (listening && browserRecRef.current) {
      const active = browserRecRef.current;
      browserRecRef.current = null;
      try {
        active.stop();
      } catch {
        // Ignore stop errors
      } finally {
        setListening(false);
        setActiveMicMode(null);
      }
      return;
    }

    const rec = createSpeechRecognition(language);
    if (!rec) {
      setMicUnsupported(true);
      return;
    }

    const gen = ++browserRecGenRef.current;
    browserRecRef.current = rec;
    setMicUnsupported(false);
    setTranscript("");
    setResult(null);
    setErrorMsg(null);
    setLastAudioBase64(null);
    setActiveMicMode("browser");
    setListening(true);

    let latestAlternatives: string[] = [];
    let hadFatalError = false;
    rec.onresult = (ev) => {
      if (browserRecGenRef.current !== gen || !mountedRef.current) return;
      // Build up to 3 full-utterance candidate transcripts across all result segments
      const maxAlt = 3;
      const buckets: string[] = [];
      for (let altIdx = 0; altIdx < maxAlt; altIdx++) {
        let combined = "";
        let anyAtIdx = false;
        for (let i = 0; i < ev.results.length; i++) {
          const item = ev.results[i];
          const chosen = item[altIdx] ?? item[0];
          if (item[altIdx]) anyAtIdx = true;
          combined += chosen?.transcript ?? "";
        }
        const trimmed = combined.trim();
        if (trimmed && (altIdx === 0 || anyAtIdx) && !buckets.includes(trimmed)) {
          buckets.push(trimmed);
        }
      }
      latestAlternatives = buckets;
      if (buckets[0]) setTranscript(buckets[0]);
    };

    rec.onerror = (ev) => {
      if (browserRecRef.current === rec) {
        browserRecRef.current = null;
      }
      if (browserRecGenRef.current !== gen || !mountedRef.current) return;
      setListening(false);
      setActiveMicMode(null);
      const errCode = ev?.error;
      if (errCode !== "no-speech") {
        hadFatalError = true;
        latestAlternatives = [];
        setTranscript("");
      }
      if (errCode === "not-allowed" || errCode === "service-not-allowed") {
        setErrorMsg(
          locale === "pt"
            ? "O acesso ao microfone foi bloqueado. Você pode pular este cartão no menu acima."
            : "Microphone access was blocked. You can skip this card from the menu above."
        );
      } else if (errCode === "audio-capture") {
        setErrorMsg(
          locale === "pt"
            ? "Nenhum microfone foi encontrado. Verifique seu dispositivo e tente novamente."
            : "No microphone was found. Check your device and try again."
        );
      } else if (errCode === "network") {
        setErrorMsg(
          locale === "pt"
            ? "Erro de conexão no reconhecimento de voz. Tente novamente."
            : "Network error during speech recognition. Please try again."
        );
      }
    };

    rec.onend = () => {
      if (browserRecRef.current === rec) {
        browserRecRef.current = null;
      }
      if (browserRecGenRef.current !== gen || !mountedRef.current) return;
      setListening(false);
      setActiveMicMode(null);
      if (!hadFatalError && latestAlternatives.length > 0) {
        const best = pickBestSpokenAlternative({
          alternatives: latestAlternatives,
          targetText,
          acceptedKeywords,
          language,
          locale,
        });
        setTranscript(best.transcript);
        setGradedPassed((prev) => (prev === null ? best.result.passed : prev));
        setResult(best.result);
      }
    };

    try {
      rec.start();
    } catch {
      if (browserRecRef.current === rec) {
        browserRecRef.current = null;
      }
      if (mountedRef.current) {
        setListening(false);
        setActiveMicMode(null);
      }
    }
  };

  const handleToggleMic = () => {
    if (checking || startingMicRef.current || stoppingRef.current) return;
    hasPlayedRef.current = true;
    stopSpeaking();
    setSpeakingTts(false);

    // Stop whichever capture handle is currently open even if aiAllowed flipped mid-clip
    if (voiceRecRef.current) {
      void stopAndEvaluateAiRecording();
      return;
    }
    if (browserRecRef.current) {
      const active = browserRecRef.current;
      browserRecRef.current = null;
      try {
        active.stop();
      } catch {
        // Ignore stop errors
      } finally {
        setListening(false);
        setActiveMicMode(null);
      }
      return;
    }

    if (aiAllowed) {
      void handleToggleAiMic();
    } else {
      handleToggleBrowserMic();
    }
  };

  return (
    <div className="space-y-5">
      {/* Spoken recall prompt (hides targetText until peeked or graded) */}
      <div className="space-y-2 py-2 text-center">
        {showTarget ? (
          <>
            {hasRecallPrompt && (
              <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--nook-ink-subtle)]">
                {result || gradedPassed !== null
                  ? locale === "pt"
                    ? "Frase de referência"
                    : "Reference"
                  : locale === "pt"
                    ? "Dica"
                    : "Hint"}
              </div>
            )}
            <div className="text-lg font-medium leading-loose text-[var(--nook-ink)] sm:text-xl">
              {language === "JP" ? (
                <RubyText text={targetText} studiedKanji={studiedKanji} showAll />
              ) : (
                targetText
              )}
            </div>
            {englishGloss && (
              <p className="text-xs text-[var(--nook-ink-muted)]">{englishGloss}</p>
            )}
          </>
        ) : (
          <>
            {cleanCue && (
              <p className="text-xs font-medium text-[var(--nook-accent)]">{cleanCue}</p>
            )}
            {englishGloss && (
              <div className="text-base font-medium leading-relaxed text-[var(--nook-ink)] sm:text-lg">
                “{englishGloss}”
              </div>
            )}
            <p className="text-[11px] text-[var(--nook-ink-subtle)]">
              {locale === "pt"
                ? language === "JP"
                  ? "Monte e fale em japonês de memória"
                  : "Monte e fale em francês de memória"
                : language === "JP"
                  ? "Build and say it in Japanese from memory"
                  : "Build and say it in French from memory"}
            </p>
          </>
        )}
      </div>

      {/* Microphone capture box */}
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-6 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={checking}
            onClick={handleToggleMic}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
              listening
                ? "bg-[var(--nook-danger-soft)] text-[var(--nook-danger)]"
                : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
            }`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
            {checking
              ? t.common.checking
              : listening
                ? activeMicMode === "ai"
                  ? locale === "pt"
                    ? `Parar e verificar (${formatSeconds(recordSeconds)})`
                    : `Stop and check (${formatSeconds(recordSeconds)})`
                  : locale === "pt"
                    ? "Parar gravação"
                    : "Stop recording"
                : result
                  ? t.common.retry
                  : locale === "pt"
                    ? "Toque para falar"
                    : "Tap to speak"}
          </button>

          {listening ? (
            <button
              type="button"
              onClick={handleCancelRecording}
              className="inline-flex items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
            >
              {locale === "pt" ? "Cancelar" : "Cancel"}
            </button>
          ) : showTarget ? (
            <button
              type="button"
              onClick={handlePlayTarget}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              {speakingTts
                ? locale === "pt"
                  ? "Tocando..."
                  : "Playing..."
                : t.common.listen}
            </button>
          ) : (
            <button
              type="button"
              disabled={checking}
              onClick={() => setPeeked(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)] disabled:opacity-50"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              {locale === "pt" ? "Ver frase" : "Peek"}
            </button>
          )}
        </div>

        {onCantSpeakNow && !listening && !checking && !result && gradedPassed === null && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setSpeakingTts(false);
              onCantSpeakNow();
            }}
            className="pt-1 text-xs text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--nook-ink)]"
          >
            {locale === "pt" ? "Pausar fala (1h)" : "Pause speak (1h)"}
          </button>
        )}

        {micUnsupported && (
          <p className="text-xs text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "A gravação por microfone não está disponível aqui. Você pode pular este cartão no menu acima."
              : "Microphone recording isn’t available here. You can skip this card from the menu above."}
          </p>
        )}

        {errorMsg && (
          <div
            className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs ${
              isOfflineOrNetworkMessage(errorMsg)
                ? "border-[var(--nook-border)] bg-[var(--nook-surface-2)] text-[var(--nook-ink-muted)]"
                : "border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] text-[var(--nook-danger)]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              {isOfflineOrNetworkMessage(errorMsg) && (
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
              <span>{errorMsg}</span>
            </div>
            {aiAllowed && lastAudioBase64 && (
              <button
                type="button"
                disabled={checking}
                onClick={() => void evaluateRecordedAudio(lastAudioBase64)}
                title={checking ? t.common.checking : t.common.retry}
                aria-label={checking ? t.common.checking : t.common.retry}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={checking ? "animate-spin" : undefined}
                  aria-hidden="true"
                >
                  <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                  <polyline points="21 3 21 9 15 9" />
                </svg>
              </button>
            )}
          </div>
        )}

        {transcript && (
          <div className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2.5 text-sm text-[var(--nook-ink)]">
            “{transcript}”
          </div>
        )}

        {result && (() => {
          const tipText = result.pronunciationTip?.trim() || "";
          const feedbackText = result.feedback?.trim() || "";
          return (
            <div
              className={`w-full space-y-1.5 rounded-xl border px-3.5 py-3 text-left ${
                result.passed
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                  : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)]"
              }`}
            >
              <div
                className={`text-xs font-semibold ${
                  result.passed ? "text-[var(--nook-accent)]" : "text-[var(--nook-warn)]"
                }`}
              >
                {result.passed ? t.study.correct : t.study.wrong}
              </div>
              {feedbackText && (
                <div className="text-sm leading-relaxed text-[var(--nook-ink)]">
                  {feedbackText}
                </div>
              )}
              {tipText && tipText !== feedbackText && (
                <div className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  <span className="font-semibold text-[var(--nook-ink)]">
                    {locale === "pt" ? "Dica:" : "Tip:"}
                  </span>{" "}
                  {tipText}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Footer actions (only when graded; zero Wrong/Right self-grade fallback).
          Stays reachable after a locked first grade even if a practice retry ends without a result. */}
      {(result || gradedPassed !== null) && !listening && !checking && (
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={() => onGrade(gradedPassed ?? result?.passed ?? false)}
            className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
          >
            {t.common.continue}
          </button>
        </div>
      )}
    </div>
  );
}
