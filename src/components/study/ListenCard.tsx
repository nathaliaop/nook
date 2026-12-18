"use client";

import { useEffect, useRef, useState } from "react";
import {
  getListeningAudioKey,
  playCachedAudioOrTts,
  stopAllAudio,
} from "@/lib/audio/cached-audio";
import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import type { MasteredJapaneseWords } from "@/lib/furigana";
import type { Language, ListenClipVariant, ListenPayload } from "@/types/nook";

export interface ShuffledListenOption {
  text: string;
  correct: boolean;
  distractorIndex?: number;
}

export interface ActiveListenSession {
  variantIndex: number;
  variant: ListenClipVariant;
  options: ShuffledListenOption[];
}

function shuffleArray<T>(list: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pick one clip variant (rotating across reps when repIndex is provided) and draw
 * 2 nuanced distractors + 1 correct answer in a freshly shuffled 3-choice order.
 */
export function buildListenSession(
  payload: ListenPayload,
  repIndex?: number,
  rng: () => number = Math.random
): ActiveListenSession | null {
  if (!Array.isArray(payload?.variants) || payload.variants.length === 0) return null;
  const preferredIdx =
    typeof repIndex === "number" && Number.isFinite(repIndex)
      ? Math.abs(Math.floor(repIndex)) % payload.variants.length
      : Math.floor(rng() * payload.variants.length);
  const preferredVariant = payload.variants[preferredIdx];
  let resolvedIdx = preferredIdx;
  let rawVariant: ListenClipVariant | null =
    preferredVariant && typeof preferredVariant === "object" ? preferredVariant : null;
  if (!rawVariant) {
    const fallbackIdx = payload.variants.findIndex((v) => Boolean(v && typeof v === "object"));
    if (fallbackIdx < 0) return null;
    resolvedIdx = fallbackIdx;
    rawVariant = payload.variants[fallbackIdx];
  }
  const indexedDistractors = Array.isArray(rawVariant.distractors)
    ? rawVariant.distractors.flatMap((d, distractorIndex) =>
        typeof d === "string"
          ? [{ text: d, correct: false as const, distractorIndex }]
          : []
      )
    : [];
  const safeDistractors = indexedDistractors.map((entry) => entry.text);
  const safeCorrectAnswer =
    typeof rawVariant.correctAnswer === "string" ? rawVariant.correctAnswer : "";
  const variant = {
    ...rawVariant,
    audioText: typeof rawVariant.audioText === "string" ? rawVariant.audioText : "",
    correctAnswer: safeCorrectAnswer,
    distractors: safeDistractors,
  };
  const wrongPool = shuffleArray(indexedDistractors, rng).slice(0, 2);
  const options = shuffleArray<ShuffledListenOption>(
    [{ text: safeCorrectAnswer, correct: true }, ...wrongPool],
    rng
  );
  return { variantIndex: resolvedIdx, variant, options };
}

/**
 * Re-resolve shuffled option labels against the latest payload variant so locale
 * updates (e.g. EN -> PT after cloud sync) refresh option text without reshuffling.
 */
export function resolveListenSessionOptions(
  session: ActiveListenSession,
  payload: ListenPayload
): ShuffledListenOption[] {
  const candidate = Array.isArray(payload?.variants)
    ? payload.variants[session.variantIndex]
    : undefined;
  if (!candidate || typeof candidate !== "object") {
    return session.options;
  }
  const distractors = Array.isArray(candidate.distractors) ? candidate.distractors : [];
  const correctAnswer =
    typeof candidate.correctAnswer === "string" ? candidate.correctAnswer : undefined;
  return session.options.map((opt) => ({
    ...opt,
    text: opt.correct
      ? (correctAnswer ?? opt.text)
      : (opt.distractorIndex !== undefined && typeof distractors[opt.distractorIndex] === "string"
          ? distractors[opt.distractorIndex]
          : undefined) ?? opt.text,
  }));
}

interface ListenCardProps {
  itemId?: string;
  payload: ListenPayload;
  language: Language;
  studiedKanji: Set<string>;
  masteredWords?: MasteredJapaneseWords;
  /** Optional rep counter so FSRS reviews rotate through distinct clip variants */
  repIndex?: number;
  /** Whether to auto-play audio when this card appears */
  autoPlay?: boolean;
  /** Optional handler to snooze Listen cards for 1 hour */
  onCantListenNow?: () => void;
  onAnswered: (isRight: boolean) => void;
}

export function ListenCard({
  itemId,
  payload,
  language,
  studiedKanji,
  masteredWords,
  repIndex,
  autoPlay = false,
  onCantListenNow,
  onAnswered,
}: ListenCardProps) {
  const { t, locale } = useMessages();
  const [session] = useState<ActiveListenSession | null>(() =>
    buildListenSession(payload, repIndex)
  );
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [playingMode, setPlayingMode] = useState<null | "normal" | "slow">(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  useEffect(() => {
    if (!session || !autoPlay || hasPlayedRef.current) return;
    const rate = language === "JP" ? 0.96 : 0.98;
    const objectKey = itemId
      ? getListeningAudioKey(language, itemId, session.variantIndex)
      : null;
    const timer = window.setTimeout(() => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      playCachedAudioOrTts({
        objectKey,
        fallbackText: typeof session.variant.audioText === "string" ? session.variant.audioText : "",
        language,
        rate,
        onStart: () => setPlayingMode("normal"),
        onEnd: () => setPlayingMode((cur) => (cur === "normal" ? null : cur)),
      });
    }, 180);
    return () => {
      window.clearTimeout(timer);
    };
  }, [autoPlay, itemId, language, session]);

  if (!session) return null;
  const { variantIndex } = session;
  const liveVariant = Array.isArray(payload?.variants)
    ? payload.variants[variantIndex]
    : undefined;
  const variant = liveVariant && typeof liveVariant === "object" ? liveVariant : session.variant;
  const options = resolveListenSessionOptions(session, payload);
  const revealed = pickedIdx !== null;

  const handlePlay = (mode: "normal" | "slow") => {
    hasPlayedRef.current = true;
    setPlayingMode(null);
    const rate =
      mode === "slow" ? 0.8 : language === "JP" ? 0.96 : 0.98;
    const objectKey = itemId
      ? getListeningAudioKey(language, itemId, variantIndex)
      : null;
    const started = playCachedAudioOrTts({
      objectKey,
      fallbackText: typeof variant.audioText === "string" ? variant.audioText : "",
      language,
      rate,
      onStart: () => setPlayingMode(mode),
      onEnd: () => setPlayingMode((cur) => (cur === mode ? null : cur)),
    });
    if (!started) {
      setPlayingMode(null);
    }
  };

  const handlePick = (idx: number) => {
    if (revealed) return;
    setPickedIdx(idx);
    onAnswered(Boolean(options[idx]?.correct));
  };

  return (
    <div className="space-y-4">
      {/* Minimal audio-first player: clean Listen button + quiet Play slowly link */}
      <div className="flex flex-col items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-5 text-center">
        <button
          type="button"
          onClick={() => handlePlay("normal")}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
        >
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
          </svg>
          <span>
            {playingMode === "normal"
              ? locale === "pt"
                ? "Tocando..."
                : "Playing..."
              : t.common.listen}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handlePlay("slow")}
          className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
        >
          {playingMode === "slow"
            ? locale === "pt"
              ? "Tocando devagar..."
              : "Playing slowly..."
            : t.common.playSlowly}
        </button>

        {!revealed && onCantListenNow && (
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              setPlayingMode(null);
              onCantListenNow();
            }}
            className="pt-1 text-xs text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--nook-ink)]"
          >
            {locale === "pt" ? "Não posso ouvir agora" : "Can't listen now"}
          </button>
        )}
      </div>

      {/* Question cleanly above the 3 shuffled choices */}
      <div className="space-y-2.5">
        <div
          className={`text-sm font-medium text-[var(--nook-ink)] ${
            language === "JP" ? "leading-[2.1]" : ""
          }`}
        >
          {language === "JP" ? (
            <RubyText
              text={typeof variant.question === "string" ? variant.question : ""}
              studiedKanji={studiedKanji}
              masteredWords={masteredWords}
            />
          ) : typeof variant.question === "string" ? (
            variant.question
          ) : (
            ""
          )}
        </div>

        <div className="space-y-2">
          {options.map((opt, idx) => {
            const isPicked = pickedIdx === idx;
            let btnStyle =
              "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]";
            if (revealed) {
              if (opt.correct) {
                btnStyle =
                  "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]";
              } else if (isPicked) {
                btnStyle =
                  "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] text-[var(--nook-ink)]";
              } else {
                btnStyle =
                  "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] opacity-55";
              }
            }

            const optionClass = `w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
              language === "JP" ? "leading-[2]" : ""
            } ${btnStyle}`;
            const optionInner =
              language === "JP" ? (
                <RubyText
                  text={opt.text}
                  studiedKanji={studiedKanji}
                  masteredWords={masteredWords}
                />
              ) : (
                opt.text
              );

            if (revealed) {
              return (
                <div key={`${opt.text}-${idx}`} className={`${optionClass} select-text`}>
                  {optionInner}
                </div>
              );
            }

            return (
              <button
                key={`${opt.text}-${idx}`}
                type="button"
                onClick={() => handlePick(idx)}
                className={optionClass}
              >
                {optionInner}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified sage Correct / amber Wrong post-answer transcript reveal */}
      {revealed && pickedIdx !== null && (() => {
        const passed = Boolean(options[pickedIdx]?.correct);
        const safeTranscript = typeof variant.transcript === "string" ? variant.transcript : "";
        const safeEnglish = typeof variant.english === "string" ? variant.english : "";
        const safeNote = typeof variant.note === "string" ? variant.note : "";
        return (
          <div
            className={`space-y-2.5 rounded-xl border p-3.5 ${
              passed
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)]"
            }`}
          >
            <div
              className={`text-xs font-semibold ${
                passed ? "text-[var(--nook-accent)]" : "text-[var(--nook-warn)]"
              }`}
            >
              {passed ? t.study.correct : t.study.wrong}
            </div>
            {(safeTranscript || safeEnglish) && (
              <blockquote className="space-y-1.5 rounded-r-lg border-l-2 border-[var(--nook-accent)] bg-[var(--nook-bg)]/45 py-2 pl-3 pr-2.5">
                {safeTranscript && (
                  <div
                    className={`text-base font-medium text-[var(--nook-ink)] ${
                      language === "JP" ? "leading-[2]" : "leading-relaxed"
                    }`}
                  >
                    {language === "JP" ? (
                      <RubyText text={safeTranscript} showAll />
                    ) : (
                      safeTranscript
                    )}
                  </div>
                )}
                {safeEnglish && (
                  <div className="text-sm leading-relaxed text-[var(--nook-ink-muted)]">
                    {safeEnglish}
                  </div>
                )}
              </blockquote>
            )}
            {safeNote && (
              <div
                className={`pt-0.5 text-sm text-[var(--nook-ink)] ${
                  language === "JP" ? "leading-[2]" : "leading-relaxed"
                }`}
              >
                <span className="font-semibold">
                  {locale === "pt" ? "Nota:" : "Note:"}
                </span>{" "}
                {language === "JP" ? (
                  <RubyText text={safeNote} showAll />
                ) : (
                  safeNote
                )}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
