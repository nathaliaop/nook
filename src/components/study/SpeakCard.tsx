"use client";

import { useRef, useState } from "react";
import {
  createSpeechRecognition,
  evaluateSpokenTranscript,
  type BrowserSpeechRecognition,
  type SpokenCheckResult,
} from "@/lib/audio/speech";
import { isTtsSupported, speakText } from "@/lib/audio/tts";
import { RubyText } from "./RubyText";
import type { Language, SpeakPayload } from "@/types/nook";

interface SpeakCardProps {
  language: Language;
  payload: SpeakPayload;
  studiedKanji: Set<string>;
  onGrade: (isRight: boolean) => void;
  onOpenAsk: () => void;
  askOpen?: boolean;
}

export function SpeakCard({
  language,
  payload,
  studiedKanji,
  onGrade,
  onOpenAsk,
  askOpen = false,
}: SpeakCardProps) {
  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<SpokenCheckResult | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [micUnsupported, setMicUnsupported] = useState(false);
  const [speakingTts, setSpeakingTts] = useState(false);

  const handlePlayTarget = () => {
    if (!isTtsSupported()) return;
    speakText(payload.targetText, language, {
      onStart: () => setSpeakingTts(true),
      onEnd: () => setSpeakingTts(false),
    });
  };

  const handleToggleMic = () => {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }

    const rec = createSpeechRecognition(language);
    if (!rec) {
      setMicUnsupported(true);
      return;
    }

    recRef.current = rec;
    setTranscript("");
    setResult(null);
    setListening(true);

    let latestTranscript = "";
    rec.onresult = (ev) => {
      let combined = "";
      for (let i = 0; i < ev.results.length; i++) {
        combined += ev.results[i][0]?.transcript ?? "";
      }
      latestTranscript = combined.trim();
      setTranscript(latestTranscript);
    };

    rec.onerror = () => {
      setListening(false);
    };

    rec.onend = () => {
      setListening(false);
      if (latestTranscript) {
        const checked = evaluateSpokenTranscript({
          transcript: latestTranscript,
          targetText: payload.targetText,
          acceptedKeywords: payload.acceptedKeywords,
          language,
        });
        setResult(checked);
        setRevealed(true);
      }
    };

    rec.start();
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-medium leading-relaxed text-[var(--nook-ink)] sm:text-base">
          {payload.cue}
        </p>
        <p className="text-xs text-[var(--nook-ink-muted)]">{payload.englishGloss}</p>
      </div>

      {/* Microphone capture box */}
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-6 text-center">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleMic}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
              listening
                ? "bg-[var(--nook-danger-soft)] text-[var(--nook-danger)]"
                : "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
            }`}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
            {listening ? "Stop recording" : "Tap to speak"}
          </button>

          <button
            type="button"
            onClick={handlePlayTarget}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
            {speakingTts ? "Playing..." : "Listen"}
          </button>
        </div>

        {micUnsupported && (
          <p className="text-xs text-[var(--nook-ink-muted)]">
            Browser microphone recognition isn’t available here — say the phrase aloud and tap “Reveal target” to self-check.
          </p>
        )}

        {transcript && (
          <div className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2.5 text-sm text-[var(--nook-ink)]">
            “{transcript}”
          </div>
        )}

        {result && (
          <div
            className={`w-full rounded-xl px-3.5 py-2 text-xs font-medium ${
              result.passed
                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
            }`}
          >
            {result.feedback}
          </div>
        )}

        {revealed && (
          <div className="w-full space-y-1 border-t border-[var(--nook-border)] pt-3 text-center">
            <div className="text-base font-medium leading-loose text-[var(--nook-ink)]">
              {language === "JP" ? (
                <RubyText text={payload.targetText} studiedKanji={studiedKanji} />
              ) : (
                payload.targetText
              )}
            </div>
            {payload.readingHint && (
              <div className="text-xs text-[var(--nook-accent)]">{payload.readingHint}</div>
            )}
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-3">
        {!revealed ? (
          <>
            <span className="text-xs text-[var(--nook-ink-subtle)]">
              Uncheck “Can speak” above to pause voice cards
            </span>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
            >
              Reveal target
            </button>
          </>
        ) : result ? (
          <>
            <button
              type="button"
              onClick={onOpenAsk}
              aria-expanded={askOpen}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                askOpen
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {askOpen ? "Close" : "Ask"}
            </button>
            <button
              type="button"
              onClick={() => onGrade(result.passed)}
              className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
            >
              Continue
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenAsk}
              aria-expanded={askOpen}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                askOpen
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {askOpen ? "Close" : "Ask"}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onGrade(false)}
                className="rounded-xl bg-[var(--nook-danger-soft)] px-5 py-2 text-xs font-semibold text-[var(--nook-danger)]"
              >
                Wrong
              </button>
              <button
                type="button"
                onClick={() => onGrade(true)}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
              >
                Right
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
