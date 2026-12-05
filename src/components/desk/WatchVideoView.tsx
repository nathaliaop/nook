"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RubyText } from "@/components/study/RubyText";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import type { WatchVideoItem } from "@/data/watch-videos";
import { useMessages } from "@/i18n/useMessages";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { getDeskVideoThreadKey } from "@/lib/ask-threads";
import {
  getYoutubeEmbedUrl,
  getYoutubeWatchUrl,
} from "@/lib/custom-videos";
import {
  getMasteredJapaneseWords,
  getStudiedBkbKanjiSet,
} from "@/lib/furigana";
import { ReadingComprehensionPanel } from "./ReadingComprehensionPanel";

export type WatchQuizGenStatus =
  | "idle"
  | "loading"
  | "no_captions"
  | "quota_exceeded"
  | "error";

interface WatchVideoViewProps {
  video: WatchVideoItem;
  isWatched: boolean;
  onBack: () => void;
  onDeleteCustom?: () => void;
  quizGenStatus?: WatchQuizGenStatus;
  onRetryQuiz?: () => void;
  onGenerateQuiz?: () => void;
  onGenerateFromTranscript?: (transcript: string) => void;
}

const YOUTUBE_EMBED_ORIGINS = new Set([
  "https://www.youtube-nocookie.com",
  "https://www.youtube.com",
]);

function dispatchWatchPlayback(playing: boolean) {
  window.dispatchEvent(
    new CustomEvent("nook:watch-playback", { detail: { playing } })
  );
}

export function WatchVideoView({
  video,
  isWatched,
  onBack,
  onDeleteCustom,
  quizGenStatus = "idle",
  onRetryQuiz,
  onGenerateQuiz,
  onGenerateFromTranscript,
}: WatchVideoViewProps) {
  const { state, allItems, toggleWatchVideoCompleted } = useNook();
  const { setPageContext } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems),
    [state.reviewStates, allItems]
  );

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [phrasesOpen, setPhrasesOpen] = useState(false);
  const [readAlongOpen, setReadAlongOpen] = useState(false);
  const [latePasteOverride, setLatePasteOverride] = useState<boolean | null>(null);
  const [lateTranscript, setLateTranscript] = useState("");
  const transcriptLimitWarning = useInputLimitWarning(
    AI_INPUT_LIMITS.watchRawTranscriptChars,
    { autoClearMs: 7_000 }
  );
  const autoOpenPaste =
    quizGenStatus === "no_captions" || quizGenStatus === "quota_exceeded";
  const latePasteOpen = latePasteOverride ?? autoOpenPaste;

  const subtitle = isPt
    ? video.portugueseTitle ?? video.englishTitle
    : video.englishTitle;
  const showSubtitle =
    Boolean(subtitle) &&
    subtitle.trim().toLowerCase() !== video.title.trim().toLowerCase() &&
    subtitle.trim().toLowerCase() !== video.channel.trim().toLowerCase();

  const embedUrl = useMemo(
    () => getYoutubeEmbedUrl(video.youtubeId, { enableJsApi: true }),
    [video.youtubeId]
  );
  const watchUrl = useMemo(
    () => getYoutubeWatchUrl(video.youtubeId),
    [video.youtubeId]
  );

  const subscribeYoutubeEvents = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
        "*"
      );
      win.postMessage(
        JSON.stringify({
          event: "command",
          func: "addEventListener",
          args: ["onStateChange"],
        }),
        "*"
      );
    } catch {
      // Ignore cross-origin postMessage errors
    }
  }, []);

  // Forward exact YouTube play/pause state to ActiveStudyTimeTracker
  useEffect(() => {
    dispatchWatchPlayback(false);

    const handleMessage = (event: MessageEvent) => {
      if (!YOUTUBE_EMBED_ORIGINS.has(event.origin)) return;
      if (typeof event.data !== "string" || !event.data.startsWith("{")) return;
      try {
        const payload = JSON.parse(event.data) as {
          event?: string;
          info?: number | { playerState?: number };
        };
        let playerState: number | null = null;
        if (payload.event === "onStateChange" && typeof payload.info === "number") {
          playerState = payload.info;
        } else if (
          payload.event === "infoDelivery" &&
          payload.info &&
          typeof payload.info === "object" &&
          typeof payload.info.playerState === "number"
        ) {
          playerState = payload.info.playerState;
        }
        if (playerState !== null) {
          // YouTube playerState: 1 = playing, 2 = paused, 0 = ended, 3 = buffering
          dispatchWatchPlayback(playerState === 1);
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      dispatchWatchPlayback(false);
    };
  }, [video.youtubeId]);

  // Register video-scoped Ask Nook context so the learner can ask about any phrase they heard
  useEffect(() => {
    const phraseSummary =
      video.keyPhrases.length > 0
        ? `\nKey phrases: ${video.keyPhrases
            .map((kp) => `${kp.term} (${kp.meaning})`)
            .join(", ")}`
        : "";
    setPageContext({
      label: `${t.desk.watch}: ${video.title}`,
      threadKey: getDeskVideoThreadKey(video.id),
      contextText: [
        `Desk -> Watch (${video.language}).`,
        `Video: "${video.title}" (${video.englishTitle})`,
        `Channel: ${video.channel}`,
        `YouTube URL: ${watchUrl}`,
        phraseSummary,
      ]
        .filter(Boolean)
        .join("\n"),
      language: video.language,
      quickPrompts: isPt
        ? [
            "Explique uma expressão que ouvi no vídeo",
            "Qual estrutura gramatical aparece no título?",
            "Resuma a ideia principal em frases simples",
          ]
        : [
            "Explain an expression I heard",
            "Break down the grammar in the title",
            "Give me a simple summary to review",
          ],
    });
    return () => setPageContext(null);
  }, [
    isPt,
    setPageContext,
    t.desk.watch,
    video.channel,
    video.englishTitle,
    video.id,
    video.keyPhrases,
    video.language,
    video.title,
    watchUrl,
  ]);

  const handleToggleWatched = () => {
    toggleWatchVideoCompleted(video.id, !isWatched, {
      title: video.title,
      language: video.language,
    });
    if (!isWatched) {
      onBack();
    }
  };

  return (
    <div className="space-y-4">
      {/* Top navigation + quiet fallback link to YouTube */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={onBack}
          className="font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ← {t.desk.watch}
        </button>

        <div className="flex flex-wrap items-center gap-3 text-[var(--nook-ink-muted)]">
          <span>
            {video.channel}
            {video.durationLabel ? `, ${video.durationLabel}` : ""}
          </span>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
          >
            {isPt ? "Abrir no YouTube ↗" : "Open on YouTube ↗"}
          </a>
        </div>
      </div>

      {/* Pre-watch vocab warm-up (above the player so you catch key words live) */}
      {video.keyPhrases.length > 0 && (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
          <button
            type="button"
            onClick={() => setPhrasesOpen((v) => !v)}
            aria-expanded={phrasesOpen}
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs transition-colors hover:text-[var(--nook-ink)]"
          >
            <span className="font-medium text-[var(--nook-ink)]">
              {video.language === "JP"
                ? isPt
                  ? `Aquecimento antes de assistir (${video.keyPhrases.length})`
                  : `Pre-watch warm-up (${video.keyPhrases.length})`
                : `${t.desk.keyWords} (${video.keyPhrases.length})`}
            </span>
            <span className="text-[var(--nook-ink-subtle)]" aria-hidden="true">
              {phrasesOpen ? "▴" : "▾"}
            </span>
          </button>

          {phrasesOpen && (
            <div className="space-y-2 border-t border-[var(--nook-border)] px-4 py-3 text-xs">
              {video.keyPhrases.map((kp) => (
                <div
                  key={kp.term}
                  className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"
                >
                  <span
                    className={`font-medium text-[var(--nook-ink)] ${
                      video.language === "JP" ? "leading-[2]" : ""
                    }`}
                  >
                    {video.language === "JP" ? (
                      <RubyText
                        text={kp.term}
                        studiedKanji={studiedKanji}
                        masteredWords={masteredWords}
                      />
                    ) : (
                      kp.term
                    )}
                  </span>
                  <span className="text-[var(--nook-ink-muted)]">
                    {isPt && kp.meaningPt ? kp.meaningPt : kp.meaning}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main video + study surface */}
      <div className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        {/* Embedded 16:9 YouTube player (privacy-enhanced domain) */}
        <div className="relative aspect-video w-full bg-black">
          <iframe
            ref={iframeRef}
            onLoad={subscribeYoutubeEvents}
            src={embedUrl}
            title={video.title}
            className="h-full w-full border-0"
            allow={[
              "accelerometer",
              "autoplay",
              "clipboard-write",
              "encrypted-media",
              "gyroscope",
              "picture-in-picture",
              "web-share",
            ].join("\u003b ")}
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Title + subtitle */}
          <div className="space-y-1">
            <h2
              className={`text-base font-semibold text-[var(--nook-ink)] ${
                video.language === "JP" ? "leading-[1.9]" : "leading-snug"
              }`}
            >
              {video.language === "JP" ? (
                <RubyText
                  text={video.title}
                  studiedKanji={studiedKanji}
                  masteredWords={masteredWords}
                />
              ) : (
                video.title
              )}
            </h2>
            {showSubtitle && (
              <p className="text-xs text-[var(--nook-ink-muted)]">{subtitle}</p>
            )}
          </div>

          {/* Optional collapsible Read along transcript with smart furigana */}
          {video.transcript && video.transcript.trim().length > 0 && (
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
              <button
                type="button"
                onClick={() => setReadAlongOpen((v) => !v)}
                aria-expanded={readAlongOpen}
                className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition-colors hover:text-[var(--nook-ink)]"
              >
                <span className="font-medium text-[var(--nook-ink)]">
                  {isPt ? "Acompanhar texto" : "Read along"}
                </span>
                <span className="text-[var(--nook-ink-subtle)]" aria-hidden="true">
                  {readAlongOpen ? "▴" : "▾"}
                </span>
              </button>

              {readAlongOpen && (
                <div
                  className={`space-y-2.5 border-t border-[var(--nook-border)] px-3.5 py-3 text-sm text-[var(--nook-ink)] ${
                    video.language === "JP" ? "leading-[2.1]" : "leading-relaxed"
                  }`}
                >
                  {video.transcript
                    .split(/\n{2,}/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((para, idx) => (
                      <p key={idx}>
                        {video.language === "JP" ? (
                          <RubyText
                            text={para}
                            studiedKanji={studiedKanji}
                            masteredWords={masteredWords}
                          />
                        ) : (
                          para
                        )}
                      </p>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 3 DELF/JLPT-style comprehension questions (or quiet background generation status) */}
          {video.comprehension && video.comprehension.length > 0 ? (
            <ReadingComprehensionPanel
              key={video.id}
              questions={video.comprehension}
              language={video.language}
              studiedKanji={studiedKanji}
              locale={locale}
              heading={
                isPt ? "Perguntas de compreensão" : "Comprehension check"
              }
            />
          ) : quizGenStatus === "loading" ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-3 text-xs text-[var(--nook-ink-muted)]">
              <span
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[var(--nook-accent)]"
                aria-hidden="true"
              />
              <span>
                {isPt
                  ? "Gerando 3 perguntas de compreensão enquanto você assiste..."
                  : "Generating 3 comprehension questions while you watch..."}
              </span>
            </div>
          ) : (
            <>
              {quizGenStatus === "no_captions" && (
                <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-3 text-xs text-[var(--nook-ink-subtle)]">
                  {isPt
                    ? "Este vídeo não tem legendas automáticas. Cole a transcrição do YouTube abaixo se quiser gerar 3 perguntas."
                    : "No automatic captions were found for this video. Paste the YouTube transcript below if you want 3 questions."}
                </div>
              )}

              {quizGenStatus === "quota_exceeded" && (
                <div className="rounded-xl border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-3.5 py-3 text-xs text-[var(--nook-warn)]">
                  {isPt
                    ? "O limite mensal de transcrição automática foi atingido. Cole a transcrição do YouTube abaixo para gerar 3 perguntas."
                    : "The monthly automatic transcript limit was reached. Paste the YouTube transcript below to generate 3 questions."}
                </div>
              )}

              {quizGenStatus === "error" && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-3 text-xs text-[var(--nook-ink-muted)]">
                  <span>
                    {isPt
                      ? "Não foi possível gerar perguntas de compreensão agora."
                      : "Could not generate comprehension questions right now."}
                  </span>
                  {onRetryQuiz && (
                    <button
                      type="button"
                      onClick={onRetryQuiz}
                      className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)]"
                    >
                      {isPt ? "Tentar novamente" : "Retry"}
                    </button>
                  )}
                </div>
              )}

              {(onGenerateQuiz || onGenerateFromTranscript) && (
                <div className="pt-0.5">
                  {!latePasteOpen ? (
                    <div className="flex flex-wrap items-center gap-3">
                      {onGenerateQuiz && quizGenStatus === "idle" && (
                        <button
                          type="button"
                          onClick={() => {
                            setLatePasteOverride(null);
                            onGenerateQuiz();
                          }}
                          className="text-xs font-medium text-[var(--nook-accent)] underline decoration-dotted underline-offset-2 transition-opacity hover:opacity-85"
                        >
                          {isPt ? "Gerar quiz" : "Generate quiz"}
                        </button>
                      )}
                      {onGenerateFromTranscript && (
                        <button
                          type="button"
                          onClick={() => setLatePasteOverride(true)}
                          className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
                        >
                          {onGenerateQuiz && quizGenStatus === "idle"
                            ? isPt
                              ? "+ Colar transcrição"
                              : "+ Paste transcript"
                            : isPt
                              ? "+ Colar transcrição para gerar quiz"
                              : "+ Paste transcript to generate quiz"}
                        </button>
                      )}
                    </div>
                  ) : onGenerateFromTranscript ? (
                    <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[var(--nook-ink)]">
                          {isPt
                            ? "Gerar quiz a partir da transcrição"
                            : "Generate quiz from transcript"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setLatePasteOverride(false);
                            setLateTranscript("");
                          }}
                          className="text-[var(--nook-ink-subtle)] transition-colors hover:text-[var(--nook-ink)]"
                        >
                          {isPt ? "Cancelar" : "Cancel"}
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={AI_INPUT_LIMITS.watchRawTranscriptChars}
                        value={lateTranscript}
                        onChange={(e) => {
                          const next = e.target.value.slice(
                            0,
                            AI_INPUT_LIMITS.watchRawTranscriptChars
                          );
                          setLateTranscript(next);
                          transcriptLimitWarning.notifyValueLength(next.length);
                        }}
                        onPaste={transcriptLimitWarning.handlePaste}
                        onKeyDown={transcriptLimitWarning.handleKeyDown}
                        placeholder={
                          isPt
                            ? "Cole a transcrição do YouTube aqui (no YouTube, clique em ...mais e depois em Mostrar transcrição)"
                            : "Paste YouTube transcript here (On YouTube: ...more, then Show transcript)"
                        }
                        className="w-full resize-y rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-2.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                      />
                      {transcriptLimitWarning.reason && (
                        <p className={INPUT_LIMIT_WARNING_CLASS}>
                          {formatInputLimitWarning({
                            reason: transcriptLimitWarning.reason,
                            maxChars: AI_INPUT_LIMITS.watchRawTranscriptChars,
                            isPt,
                          })}
                        </p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={lateTranscript.trim().length < 40}
                          onClick={() => {
                            const cleaned = lateTranscript.trim();
                            if (cleaned.length < 40) return;
                            setLatePasteOverride(false);
                            setLateTranscript("");
                            transcriptLimitWarning.clear();
                            onGenerateFromTranscript(cleaned);
                          }}
                          className="rounded-lg bg-[var(--nook-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-40"
                        >
                          {isPt ? "Gerar quiz" : "Generate quiz"}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </>
          )}

          {/* Footer actions */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-4">
            <div>
              {onDeleteCustom && (
                <button
                  type="button"
                  onClick={onDeleteCustom}
                  className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-danger)]"
                >
                  {isPt ? "Remover" : "Remove"}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleWatched}
              className={
                isWatched
                  ? "rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
                  : "rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              }
            >
              {isWatched
                ? isPt
                  ? "Mover para Assistir"
                  : "Move back to Watch"
                : isPt
                  ? "Marcar como assistido"
                  : "Mark as watched"}
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
