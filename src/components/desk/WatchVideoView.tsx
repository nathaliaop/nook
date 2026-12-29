"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RubyText } from "@/components/study/RubyText";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import type { WatchVideoItem } from "@/data/watch-videos";
import {
  areStudyItemPtOverlaysLoaded,
  loadStudyItemPtOverlays,
} from "@/i18n/localize";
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
import {
  buildReadingWordLookup,
  getFrenchHomographCacheScope,
  jpReadingMatchesFurigana,
  type WordDefinitionEntry,
} from "@/lib/reading-helpers";
import { normalizeCardDefinition } from "@/lib/typography";
import { useAutoReloadHold } from "@/lib/use-auto-reload-hold";
import {
  clearWatchResumeSeconds,
  cycleWatchSubtitleSize,
  findActiveCueIndex,
  findMatchingStudyItem,
  getInflightWatchCaptionPrewarm,
  getWatchCaptionPrewarmKey,
  hasTranslatorCaptionCredits,
  loadCachedWatchCaptions,
  loadWatchHighlightEnabled,
  loadWatchSubtitleSize,
  parseWatchDurationLabelSec,
  readSharedWordLookupCache,
  resolveWatchPrevCueIndex,
  resolveWatchReplayCueIndex,
  resolveWatchVideoProgress,
  saveCachedWatchCaptions,
  saveWatchHighlightEnabled,
  saveWatchResumeSeconds,
  saveWatchSubtitleSize,
  shouldAutoTranscribeWatchVideo,
  writeSharedWordLookupCache,
  type WatchSubtitleSize,
  type WatchWordGloss,
} from "@/lib/watch-subtitles";
import type { CaptionTrackKind, SubtitleCue } from "@/lib/youtube-captions";
import { ReadingComprehensionPanel } from "./ReadingComprehensionPanel";
import {
  WatchControlTooltip,
  WatchPlayerBar,
  WatchPrevCueIcon,
  WatchReplayCueIcon,
  WatchSubtitleControls,
  WatchSubtitleLine,
  WatchSubtitleLinesList,
  type WatchSubtitleWordEvent,
} from "./WatchSubtitles";
import {
  WatchWordPopup,
  type ActiveWatchWordLookup,
} from "./WatchWordPopup";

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
  onGenerateFromTranscript?: (transcript: string) => Promise<boolean> | void;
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
  const {
    state,
    units,
    allItems,
    aiAllowed,
    isAdmin,
    addCustomVocabItem,
    removeCustomVocabItem,
    readingProgress,
    saveWatchProgress,
    toggleWatchVideoCompleted,
  } = useNook();
  const { setPageContext, openAsk, canAsk } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const localeRef = useRef({ locale, isPt });
  useEffect(() => {
    localeRef.current = { locale, isPt };
  }, [isPt, locale]);

  const [ptStudyReady, setPtStudyReady] = useState(() =>
    areStudyItemPtOverlaysLoaded()
  );
  useEffect(() => {
    if (locale !== "pt" || ptStudyReady) return;
    let cancelled = false;
    void loadStudyItemPtOverlays()
      .then(() => {
        if (!cancelled) setPtStudyReady(true);
      })
      .catch(() => {
        if (!cancelled) setPtStudyReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [locale, ptStudyReady]);

  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems, studiedKanji),
    [state.reviewStates, allItems, studiedKanji]
  );
  const studyWordLookup = useMemo(() => {
    void ptStudyReady;
    return buildReadingWordLookup({
      language: video.language,
      glossary: [],
      allItems,
      uiLocale: locale,
    });
  }, [allItems, locale, ptStudyReady, video.language]);

  const playerWrapRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const captionsReqIdRef = useRef(0);
  const captionsAbortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      captionsAbortRef.current?.abort();
    };
  }, []);
  const [readAlongOpen, setReadAlongOpen] = useState(false);
  const [latePasteOverride, setLatePasteOverride] = useState<boolean | null>(null);
  const [lateTranscript, setLateTranscript] = useState("");
  const [submittingLate, setSubmittingLate] = useState(false);
  const transcriptLimitWarning = useInputLimitWarning(
    AI_INPUT_LIMITS.watchRawTranscriptChars,
    { autoClearMs: 7_000 }
  );
  const autoOpenPaste =
    quizGenStatus === "no_captions" || quizGenStatus === "quota_exceeded";
  const latePasteOpen = latePasteOverride ?? autoOpenPaste;

  // Interactive timed subtitles state
  const [cues, setCues] = useState<SubtitleCue[]>([]);
  const [wordGlosses, setWordGlosses] = useState<WatchWordGloss[]>([]);
  const [captionsStatus, setCaptionsStatus] = useState<
    "idle" | "loading" | "ready" | "unavailable"
  >("idle");

  const preprocessedWordMap = useMemo(() => {
    const map = new Map<string, WordDefinitionEntry>();
    for (const g of wordGlosses) {
      const key = g.word.trim().toLowerCase();
      if (!key || map.has(key)) continue;
      const meaning = (isPt ? g.meaningPt : g.meaningEn).trim();
      if (!meaning) continue;
      map.set(key, {
        key: `${video.language}:${locale}:${key}`,
        word: g.word,
        baseWord: g.baseWord || g.word,
        ...(g.reading ? { reading: g.reading } : {}),
        meaning,
        ...(g.level ? { level: g.level } : {}),
        fromGlossary: true,
      });
    }
    return map;
  }, [isPt, locale, video.language, wordGlosses]);
  const [trackKind, setTrackKind] = useState<CaptionTrackKind>("unknown");
  const [transcribing, setTranscribing] = useState(false);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);
  const [captionsUnavailableReason, setCaptionsUnavailableReason] = useState<
    "low_credits" | "unavailable" | null
  >(null);
  const [highlightEnabled, setHighlightEnabled] = useState<boolean>(() =>
    loadWatchHighlightEnabled()
  );
  const [subtitleSize, setSubtitleSize] = useState<WatchSubtitleSize>(() =>
    loadWatchSubtitleSize()
  );
  const [isPlaying, setIsPlaying] = useState(false);
  // The YouTube iframe is invisible to the DOM media check: block PWA auto-reload while playing.
  useAutoReloadHold(isPlaying);
  const isPlayingRef = useRef(false);
  const videoIdentityKey = `${video.id}:${video.youtubeId}`;
  const [trackedVideoKey, setTrackedVideoKey] = useState(videoIdentityKey);
  const [initialStartSeconds, setInitialStartSeconds] = useState<number>(() =>
    isWatched
      ? 0
      : (resolveWatchVideoProgress(video, readingProgress.chapterProgress)?.resumeStartSec ?? 0)
  );
  const [currentTimeSec, setCurrentTimeSec] = useState(initialStartSeconds);
  const [durationSec, setDurationSec] = useState(0);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const isScrubbingRef = useRef(false);
  const seekLockUntilMsRef = useRef(0);
  const clockRef = useRef<{ baseSec: number; basePerfMs: number }>({
    baseSec: initialStartSeconds,
    basePerfMs: 0,
  });

  // Word lookup popup / mobile sheet state
  const [activeLookup, setActiveLookup] = useState<ActiveWatchWordLookup | null>(null);
  const [lookupDisplayMode, setLookupDisplayMode] = useState<"desktop" | "mobile">("desktop");
  const wordLookupCacheRef = useRef<Map<string, WordDefinitionEntry>>(new Map());
  const lookupReqIdRef = useRef(0);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const pausedByPopupRef = useRef(false);

  // Nook fullscreen wrapper state (native Fullscreen API + Android landscape lock + borderless fallback)
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const inFullscreen = isNativeFullscreen || pseudoFullscreen;
  const [fsControlsVisible, setFsControlsVisible] = useState(true);
  const fsHideTimerRef = useRef<number | null>(null);
  const [useYoutubeControls, setUseYoutubeControls] = useState(false);
  const [controlsSwitchStartSec, setControlsSwitchStartSec] = useState<number | null>(null);

  if (trackedVideoKey !== videoIdentityKey) {
    const nextStart = isWatched
      ? 0
      : (resolveWatchVideoProgress(video, readingProgress.chapterProgress)?.resumeStartSec ?? 0);
    setTrackedVideoKey(videoIdentityKey);
    setInitialStartSeconds(nextStart);
    setDurationSec(0);
    setHasPlayedOnce(false);
    setIsScrubbing(false);
    setUseYoutubeControls(false);
    setControlsSwitchStartSec(null);
    setFsControlsVisible(true);
    setCurrentTimeSec(nextStart);
    setIsPlaying(false);
    setCues([]);
    setWordGlosses([]);
    setTrackKind("unknown");
    setCaptionsStatus("idle");
    setTranscribing(false);
    setTranscribeError(null);
    setCaptionsUnavailableReason(null);
    setActiveLookup(null);
  }

  const subtitle = isPt
    ? video.portugueseTitle ?? video.englishTitle
    : video.englishTitle;
  const showSubtitle =
    Boolean(subtitle) &&
    subtitle.trim().toLowerCase() !== video.title.trim().toLowerCase() &&
    subtitle.trim().toLowerCase() !== video.channel.trim().toLowerCase();

  const isWatchedRef = useRef(isWatched);
  useEffect(() => {
    isWatchedRef.current = isWatched;
    if (isWatched) {
      clearWatchResumeSeconds(video.youtubeId);
    }
  }, [isWatched, video.youtubeId]);

  const durationRef = useRef<number>(0);
  const lastResumeSaveMsRef = useRef<number>(0);
  const lastCloudResumeSaveMsRef = useRef<number>(0);
  const chapterProgressRef = useRef(readingProgress.chapterProgress);
  const saveWatchProgressRef = useRef(saveWatchProgress);
  useEffect(() => {
    chapterProgressRef.current = readingProgress.chapterProgress;
    saveWatchProgressRef.current = saveWatchProgress;
  }, [readingProgress.chapterProgress, saveWatchProgress]);

  // Reset per-video player refs cleanly when switching videos
  useEffect(() => {
    durationRef.current = 0;
    isScrubbingRef.current = false;
    isPlayingRef.current = false;
    pausedByPopupRef.current = false;
    lookupAbortRef.current?.abort();
    captionsAbortRef.current?.abort();
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    clockRef.current = { baseSec: initialStartSeconds, basePerfMs: performance.now() };
  }, [initialStartSeconds, video.youtubeId]);

  const embedStartSeconds =
    controlsSwitchStartSec !== null
      ? controlsSwitchStartSec
      : initialStartSeconds;

  const embedUrl = useMemo(
    () =>
      getYoutubeEmbedUrl(video.youtubeId, {
        startSeconds: embedStartSeconds > 0 ? embedStartSeconds : undefined,
        enableJsApi: true,
        disableCaptions: true,
        disableFullscreen: true,
        disableControls: !useYoutubeControls,
        language: video.language,
      }),
    [embedStartSeconds, useYoutubeControls, video.language, video.youtubeId]
  );
  const watchUrl = useMemo(
    () => getYoutubeWatchUrl(video.youtubeId),
    [video.youtubeId]
  );

  const sendYoutubeCommand = useCallback((func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "*"
      );
    } catch {
      // Ignore cross-origin postMessage errors
    }
  }, []);

  const disableYoutubeCaptions = useCallback(() => {
    sendYoutubeCommand("unloadModule", ["captions"]);
    sendYoutubeCommand("unloadModule", ["cc"]);
  }, [sendYoutubeCommand]);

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
      disableYoutubeCaptions();
    } catch {
      // Ignore cross-origin postMessage errors
    }
  }, [disableYoutubeCaptions]);

  // Load timed captions and preprocessed word glosses from client cache or /api/watch/captions
  const fetchCaptions = useCallback(
    async (
      mode: "auto" | "generate",
      hasExistingCues: boolean,
      options?: { silent?: boolean; forceRefresh?: boolean; cacheOnly?: boolean }
    ) => {
      if (!aiAllowed) return;
      const reqId = ++captionsReqIdRef.current;
      captionsAbortRef.current?.abort();
      const controller = new AbortController();
      captionsAbortRef.current = controller;

      const isManualTranscribe =
        !options?.silent && mode === "generate" && hasExistingCues;
      if (isManualTranscribe) {
        setTranscribing(true);
        setTranscribeError(null);
      } else if (!hasExistingCues) {
        setCaptionsUnavailableReason(null);
        setCaptionsStatus("loading");
      }
      try {
        // Join a still-running shelf prewarm for this video instead of sending a second
        // (possibly paid Supadata) request that could land on another server instance.
        if (!options?.forceRefresh && !options?.cacheOnly) {
          const pendingPrewarm = getInflightWatchCaptionPrewarm(
            getWatchCaptionPrewarmKey(video.youtubeId, video.language)
          );
          if (pendingPrewarm) {
            await pendingPrewarm;
            if (
              controller.signal.aborted ||
              !mountedRef.current ||
              captionsReqIdRef.current !== reqId
            ) {
              return;
            }
            const warmed = loadCachedWatchCaptions(video.youtubeId, video.language);
            if (
              warmed &&
              warmed.cues.length > 0 &&
              (mode !== "generate" || warmed.trackKind === "generated")
            ) {
              setCues(warmed.cues);
              setWordGlosses(warmed.wordGlosses ?? []);
              setTrackKind(warmed.trackKind);
              setCaptionsStatus("ready");
              setCaptionsUnavailableReason(null);
              return;
            }
          }
        }
        type CaptionsResponse = {
          status?: string;
          reason?: string;
          jobId?: string;
          cues?: SubtitleCue[];
          source?: "cache" | "youtube" | "supadata";
          trackKind?: CaptionTrackKind;
          languageCode?: string | null;
          furiganaReady?: boolean;
          proofreadReady?: boolean;
          wordGlosses?: WatchWordGloss[];
          transcribePausedLowCredits?: boolean;
          error?: string;
        };
        let res: Response | null = null;
        let data: CaptionsResponse | null = null;
        let resumeJobId: string | undefined;
        // A long transcription can outlive one server invocation: resume the same Supadata job
        // (free to poll) until it finishes instead of failing or paying for a new one.
        for (let round = 0; round < 6; round++) {
          res = await fetch("/api/watch/captions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              youtubeId: video.youtubeId,
              language: video.language,
              mode,
              uiLocale: localeRef.current.locale,
              ...(options?.forceRefresh ? { forceRefresh: true } : {}),
              ...(options?.cacheOnly ? { cacheOnly: true } : {}),
              ...(resumeJobId ? { jobId: resumeJobId } : {}),
            }),
          });
          if (
            controller.signal.aborted ||
            !mountedRef.current ||
            captionsReqIdRef.current !== reqId
          ) {
            return;
          }
          data = (await res.json().catch(() => null)) as CaptionsResponse | null;
          if (res.ok && data?.status === "pending" && typeof data.jobId === "string") {
            resumeJobId = data.jobId;
            continue;
          }
          break;
        }
        if (
          !res ||
          controller.signal.aborted ||
          !mountedRef.current ||
          captionsReqIdRef.current !== reqId
        ) {
          return;
        }
        const curIsPt = localeRef.current.isPt;
        if (res.ok && data?.status === "ready" && Array.isArray(data.cues) && data.cues.length > 0) {
          const nextTrackKind: CaptionTrackKind = data.trackKind ?? "unknown";
          const nextGlosses = Array.isArray(data.wordGlosses) ? data.wordGlosses : [];
          setCues(data.cues);
          if (nextGlosses.length > 0) {
            setWordGlosses(nextGlosses);
          }
          setTrackKind(nextTrackKind);
          setCaptionsStatus("ready");
          setCaptionsUnavailableReason(null);
          setTranscribeError(null);
          saveCachedWatchCaptions(video.youtubeId, video.language, {
            cues: data.cues,
            source: data.source ?? "cache",
            trackKind: nextTrackKind,
            languageCode: data.languageCode ?? null,
            furiganaReady: Boolean(data.furiganaReady),
            proofreadReady: Boolean(data.proofreadReady),
            ...(nextGlosses.length > 0 ? { wordGlosses: nextGlosses } : {}),
            cachedAt: new Date().toISOString(),
          });
        } else {
          const isLowCredits = Boolean(
            data?.transcribePausedLowCredits ||
              data?.reason === "low_credits" ||
              data?.reason === "quota_exceeded"
          );
          if (isManualTranscribe) {
            setTranscribeError(
              isLowCredits
                ? curIsPt
                  ? "Créditos de transcrição baixos no momento (veja em Ajustes)."
                  : "Transcription credits are low right now (check Settings)."
                : (typeof data?.error === "string" && data.error.trim()) ||
                    (curIsPt
                      ? "Não foi possível transcrever agora."
                      : "Could not transcribe right now.")
            );
          } else if (!hasExistingCues) {
            setCaptionsUnavailableReason(isLowCredits ? "low_credits" : "unavailable");
            setCaptionsStatus("unavailable");
          }
        }
      } catch {
        if (
          controller.signal.aborted ||
          !mountedRef.current ||
          captionsReqIdRef.current !== reqId
        ) {
          return;
        }
        const curIsPt = localeRef.current.isPt;
        if (isManualTranscribe) {
          setTranscribeError(
            curIsPt
              ? "Não foi possível transcrever agora."
              : "Could not transcribe right now."
          );
        } else if (!hasExistingCues) {
          setCaptionsUnavailableReason("unavailable");
          setCaptionsStatus("unavailable");
        }
      } finally {
        if (captionsAbortRef.current === controller) {
          captionsAbortRef.current = null;
        }
        if (
          mountedRef.current &&
          isManualTranscribe &&
          captionsReqIdRef.current === reqId
        ) {
          setTranscribing(false);
        }
      }
    },
    [aiAllowed, video.language, video.youtubeId]
  );

  const handleTranscribeAudio = useCallback(() => {
    if (transcribing) return;
    void fetchCaptions("generate", true, { forceRefresh: true });
  }, [fetchCaptions, transcribing]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled || !mountedRef.current) return;
      const preferTranscribe = shouldAutoTranscribeWatchVideo(video.channel, video.title);
      const cached = loadCachedWatchCaptions(video.youtubeId, video.language);
      const cachedLooksTranslated = Boolean(cached && hasTranslatorCaptionCredits(cached.cues));
      const hasCached = Boolean(cached && cached.cues.length > 0 && !cachedLooksTranslated);

      if (hasCached && cached && (!preferTranscribe || cached.trackKind === "generated")) {
        setCues(cached.cues);
        setWordGlosses(cached.wordGlosses ?? []);
        setTrackKind(cached.trackKind);
        setCaptionsStatus("ready");
        const needsProofreadUpgrade =
          (cached.trackKind === "generated" || cached.trackKind === "asr") &&
          !cached.proofreadReady;
        if (aiAllowed) {
          if (needsProofreadUpgrade) {
            void fetchCaptions(preferTranscribe ? "generate" : "auto", true, { silent: true });
          } else {
            // Silently pick up any server-side prewarmed or patched captions from Supabase (0 credits)
            void fetchCaptions(preferTranscribe ? "generate" : "auto", true, {
              silent: true,
              cacheOnly: true,
            });
          }
        }
        return;
      }

      if (!aiAllowed) {
        if (hasCached && cached && !preferTranscribe) {
          setCues(cached.cues);
          setWordGlosses(cached.wordGlosses ?? []);
          setTrackKind(cached.trackKind);
          setCaptionsStatus("ready");
          return;
        }
        setCaptionsStatus("idle");
        return;
      }

      // For dubbed channels (e.g. TED-Ed), do not display a stale non-generated uploaded track
      // while upgrading; request verbatim transcription directly instead. No forceRefresh: the
      // server already skips non-generated cache in generate mode and reuses a generated one.
      if (preferTranscribe) {
        void fetchCaptions("generate", false);
        return;
      }

      if (hasCached && cached) {
        setCues(cached.cues);
        setWordGlosses(cached.wordGlosses ?? []);
        setTrackKind(cached.trackKind);
        setCaptionsStatus("ready");
      }
      void fetchCaptions("auto", hasCached);
    });
    return () => {
      cancelled = true;
      captionsAbortRef.current?.abort();
    };
  }, [aiAllowed, fetchCaptions, video.channel, video.language, video.title, video.youtubeId]);

  // Forward exact YouTube play/pause state to ActiveStudyTimeTracker & sync subtitle currentTime
  useEffect(() => {
    dispatchWatchPlayback(false);
    durationRef.current = 0;
    lastResumeSaveMsRef.current = 0;
    lastCloudResumeSaveMsRef.current = 0;
    let handshakeConfirmed = false;
    let hasStartedPlayback = false;
    let hasPlaybackSample = false;
    let attempts = 0;

    const persistCurrentPosition = () => {
      if (isWatchedRef.current || !hasPlaybackSample) return;
      const nowSec = clockRef.current.baseSec;
      const dur = durationRef.current > 0 ? durationRef.current : undefined;
      saveWatchResumeSeconds(video.youtubeId, nowSec, dur);
      saveWatchProgressRef.current(video.id, nowSec, dur);
    };

    const retryId = window.setInterval(() => {
      if (handshakeConfirmed || attempts >= 10) {
        window.clearInterval(retryId);
        return;
      }
      attempts += 1;
      subscribeYoutubeEvents();
    }, 500);

    const handleMessage = (event: MessageEvent) => {
      if (!YOUTUBE_EMBED_ORIGINS.has(event.origin)) return;
      if (typeof event.data !== "string" || !event.data.startsWith("{")) return;
      try {
        const payload = JSON.parse(event.data) as {
          event?: string;
          info?: number | { playerState?: number; currentTime?: number; duration?: number };
        };
        if (payload.event) {
          if (!handshakeConfirmed) {
            disableYoutubeCaptions();
          }
          handshakeConfirmed = true;
          window.clearInterval(retryId);
        }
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
        if (playerState === 1) {
          hasStartedPlayback = true;
          if (!isPlayingRef.current) {
            setFsControlsVisible(true);
          }
          setHasPlayedOnce(true);
          disableYoutubeCaptions();
        }

        if (
          payload.event === "infoDelivery" &&
          payload.info &&
          typeof payload.info === "object"
        ) {
          if (
            typeof payload.info.duration === "number" &&
            Number.isFinite(payload.info.duration) &&
            payload.info.duration > 0
          ) {
            durationRef.current = payload.info.duration;
            setDurationSec(payload.info.duration);
          }
          if (
            typeof payload.info.currentTime === "number" &&
            Number.isFinite(payload.info.currentTime)
          ) {
            const isPrePlayZeroTick =
              !hasStartedPlayback && embedStartSeconds > 0 && payload.info.currentTime < 1;
            const isLockedByLocalSeek =
              isScrubbingRef.current || performance.now() < seekLockUntilMsRef.current;
            if (!isPrePlayZeroTick && !isLockedByLocalSeek) {
              clockRef.current = {
                baseSec: payload.info.currentTime,
                basePerfMs: performance.now(),
              };
              setCurrentTimeSec(payload.info.currentTime);
              if (hasStartedPlayback) {
                hasPlaybackSample = true;
                const nowMs = Date.now();
                const dur = durationRef.current > 0 ? durationRef.current : undefined;
                if (!isWatchedRef.current && nowMs - lastResumeSaveMsRef.current >= 4_000) {
                  lastResumeSaveMsRef.current = nowMs;
                  saveWatchResumeSeconds(video.youtubeId, payload.info.currentTime, dur);
                }
                // Cloud saves upsert the whole reading-progress doc (last-write-wins), so keep
                // periodic writes sparse: pause/hide/pagehide/unmount already persist position.
                if (!isWatchedRef.current && nowMs - lastCloudResumeSaveMsRef.current >= 300_000) {
                  lastCloudResumeSaveMsRef.current = nowMs;
                  saveWatchProgressRef.current(video.id, payload.info.currentTime, dur);
                }
              }
            }
          }
        }
        if (playerState !== null) {
          // YouTube playerState: 1 = playing, 2 = paused, 0 = ended, 3 = buffering
          const playingNow = playerState === 1;
          isPlayingRef.current = playingNow;
          setIsPlaying(playingNow);
          dispatchWatchPlayback(playingNow);
          if (playerState === 0) {
            clearWatchResumeSeconds(video.youtubeId);
            saveWatchProgressRef.current(video.id, 0);
          } else if (playerState === 2) {
            persistCurrentPosition();
          }
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        persistCurrentPosition();
      }
    };

    window.addEventListener("message", handleMessage);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", persistCurrentPosition);
    return () => {
      persistCurrentPosition();
      window.clearInterval(retryId);
      window.removeEventListener("message", handleMessage);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", persistCurrentPosition);
      dispatchWatchPlayback(false);
    };
  }, [
    disableYoutubeCaptions,
    embedStartSeconds,
    subscribeYoutubeEvents,
    video.id,
    video.youtubeId,
  ]);

  // Smooth local clock interpolation between YouTube infoDelivery ticks (~250ms)
  useEffect(() => {
    if (!isPlaying || isScrubbing) return;
    const id = window.setInterval(() => {
      const { baseSec, basePerfMs } = clockRef.current;
      const elapsed = Math.max(0, (performance.now() - basePerfMs) / 1000);
      setCurrentTimeSec(baseSec + Math.min(elapsed, 2));
    }, 100);
    return () => window.clearInterval(id);
  }, [isPlaying, isScrubbing]);

  const activeCueIndex = useMemo(
    () => findActiveCueIndex(cues, currentTimeSec),
    [cues, currentTimeSec]
  );
  const activeCue = activeCueIndex >= 0 ? cues[activeCueIndex] : null;
  const nextCueStartSec =
    activeCueIndex >= 0 && activeCueIndex + 1 < cues.length
      ? cues[activeCueIndex + 1].startSec
      : undefined;

  const cancelHoverClose = useCallback(() => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  const closeLookupPopup = useCallback(
    (resumeIfPausedByPopup = true) => {
      cancelHoverClose();
      lookupAbortRef.current?.abort();
      lookupAbortRef.current = null;
      setActiveLookup(null);
      if (resumeIfPausedByPopup && pausedByPopupRef.current) {
        pausedByPopupRef.current = false;
        sendYoutubeCommand("playVideo");
      } else if (!resumeIfPausedByPopup) {
        pausedByPopupRef.current = false;
      }
    },
    [cancelHoverClose, sendYoutubeCommand]
  );

  useEffect(() => {
    if (!activeLookup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLookupPopup(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeLookup, closeLookupPopup]);

  const scheduleHoverClose = useCallback(() => {
    cancelHoverClose();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      hoverCloseTimerRef.current = null;
      setActiveLookup((cur) => {
        if (!cur || cur.pinned) return cur;
        if (pausedByPopupRef.current) {
          pausedByPopupRef.current = false;
          sendYoutubeCommand("playVideo");
        }
        return null;
      });
    }, 220);
  }, [cancelHoverClose, sendYoutubeCommand]);

  const computeDesktopAnchor = useCallback((el: HTMLElement) => {
    const wrap = playerWrapRef.current;
    if (!wrap) return { anchorLeft: 16, anchorBottom: 92 };
    const wr = wrap.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const popWidth = 290;
    const rawLeft = r.left - wr.left + r.width / 2 - popWidth / 2;
    const anchorLeft = Math.max(12, Math.min(rawLeft, Math.max(12, wr.width - popWidth - 12)));
    const maxBottom = Math.max(56, wr.height - 210);
    const anchorBottom = Math.max(56, Math.min(wr.bottom - r.top + 10, maxBottom));
    return { anchorLeft, anchorBottom };
  }, []);

  const triggerWordLookup = useCallback(
    async (
      ev: WatchSubtitleWordEvent,
      opts: { mode: "desktop" | "mobile"; pinned: boolean; pausePlayback: boolean }
    ) => {
      cancelHoverClose();
      setLookupDisplayMode(opts.mode);

      if (opts.pausePlayback && isPlayingRef.current) {
        pausedByPopupRef.current = true;
        sendYoutubeCommand("pauseVideo");
      }

      const anchor =
        opts.mode === "desktop" ? computeDesktopAnchor(ev.element) : {};

      const cleanWord = ev.word.trim();
      if (!cleanWord) return;

      const cleanKey = cleanWord.toLowerCase();
      const cacheScope =
        video.language === "FR"
          ? (getFrenchHomographCacheScope(cleanWord, ev.precedingText) ?? "")
          : "";
      const hasFrHomographScope = video.language === "FR" && cacheScope.length > 0;

      // 1. Instant local match from curriculum / Study items
      // Skip context-blind matches for French context homographs and enforce JP reading matches.
      if (!hasFrHomographScope) {
        let localDirect: WordDefinitionEntry | undefined;
        if (video.language === "JP" && ev.readingHint) {
          const variants = studyWordLookup.exactVariants?.get(cleanKey);
          if (variants && variants.length > 0) {
            localDirect = variants.find((entry) =>
              jpReadingMatchesFurigana(entry.reading, ev.readingHint)
            );
          } else {
            const candidate = studyWordLookup.exactMap.get(cleanKey);
            if (candidate && jpReadingMatchesFurigana(candidate.reading, ev.readingHint)) {
              localDirect = candidate;
            }
          }
        } else {
          localDirect = studyWordLookup.exactMap.get(cleanKey);
        }
        if (localDirect) {
          setActiveLookup({
            key: ev.key,
            entry: localDirect,
            contextSentence: ev.contextSentence,
            pinned: opts.pinned,
            ...anchor,
          });
          return;
        }

        // 2. Instant 0ms match from preprocessed video word glosses (cached alongside captions)
        const preprocessed = preprocessedWordMap.get(cleanKey);
        const preprocessedReadingOk =
          video.language !== "JP" ||
          !ev.readingHint ||
          !preprocessed?.reading ||
          jpReadingMatchesFurigana(preprocessed.reading, ev.readingHint);
        if (preprocessed && preprocessedReadingOk) {
          setActiveLookup({
            key: ev.key,
            entry: {
              ...preprocessed,
              word: cleanWord,
              reading: preprocessed.reading ?? ev.readingHint,
            },
            contextSentence: ev.contextSentence,
            pinned: opts.pinned,
            ...anchor,
          });
          return;
        }
      }

      const normalizedHint = ev.readingHint?.trim().toLowerCase() ?? "";
      const normalizedScope = cacheScope.trim().toLowerCase();
      const cacheKey = `${video.language}:${locale}:${cleanKey}${normalizedHint ? `:${normalizedHint}` : ""}${normalizedScope ? `:${normalizedScope}` : ""}`;

      // 3. Shared in-memory / localStorage word lookup cache
      const cached =
        wordLookupCacheRef.current.get(cacheKey) ?? readSharedWordLookupCache(cacheKey);
      if (cached) {
        wordLookupCacheRef.current.set(cacheKey, cached);
        setActiveLookup({
          key: ev.key,
          entry: cached,
          contextSentence: ev.contextSentence,
          pinned: opts.pinned,
          ...anchor,
        });
        return;
      }

      if (!aiAllowed) {
        setActiveLookup({
          key: ev.key,
          entry: {
            key: cacheKey,
            word: cleanWord,
            reading: ev.readingHint,
            meaning: isPt
              ? "Tradução por IA disponível apenas para contas convidadas."
              : "AI word lookup is available for invited accounts.",
            fromGlossary: false,
          },
          contextSentence: ev.contextSentence,
          failed: true,
          pinned: opts.pinned,
          ...anchor,
        });
        return;
      }

      // 3. Live context-aware lookup via /api/read/lookup-word
      lookupAbortRef.current?.abort();
      const reqId = ++lookupReqIdRef.current;
      const controller = new AbortController();
      lookupAbortRef.current = controller;

      setActiveLookup({
        key: ev.key,
        entry: {
          key: cacheKey,
          word: cleanWord,
          reading: ev.readingHint,
          meaning: isPt ? "Traduzindo..." : "Translating...",
          fromGlossary: false,
        },
        contextSentence: ev.contextSentence,
        loading: true,
        pinned: opts.pinned,
        ...anchor,
      });

      try {
        const res = await fetch("/api/read/lookup-word", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            word: cleanWord,
            language: video.language,
            contextSentence: ev.contextSentence.slice(0, 420),
            uiLocale: locale,
          }),
        });
        const rawData = (await res.json().catch(() => null)) as unknown;
        const data =
          rawData && typeof rawData === "object" && !Array.isArray(rawData)
            ? (rawData as Record<string, unknown>)
            : null;
        if (controller.signal.aborted || lookupReqIdRef.current !== reqId || !mountedRef.current) {
          return;
        }
        const rawMeaning = typeof data?.meaning === "string" ? data.meaning.trim() : "";
        const apiErr =
          typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
        if (!res.ok || !rawMeaning) {
          setActiveLookup((prev) =>
            prev && prev.key === ev.key
              ? {
                  ...prev,
                  loading: false,
                  failed: true,
                  entry: {
                    ...prev.entry,
                    meaning:
                      apiErr ??
                      (isPt
                        ? "Não foi possível traduzir esta palavra."
                        : "Could not translate this word."),
                  },
                }
              : prev
          );
          return;
        }

        const cleanBaseWord =
          typeof data?.baseWord === "string" && data.baseWord.trim()
            ? data.baseWord.trim()
            : undefined;
        const cleanLevel =
          typeof data?.level === "string" && data.level.trim() ? data.level.trim() : undefined;
        const cleanReading =
          typeof data?.reading === "string" && data.reading.trim()
            ? data.reading.trim()
            : undefined;
        const surfaceWord =
          typeof data?.word === "string" && data.word.trim() ? data.word.trim() : cleanWord;

        const entry: WordDefinitionEntry = {
          key: cacheKey,
          word: surfaceWord,
          ...(cleanBaseWord ? { baseWord: cleanBaseWord } : {}),
          reading:
            cleanReading ||
            (cleanBaseWord && cleanBaseWord !== surfaceWord ? undefined : ev.readingHint),
          meaning: normalizeCardDefinition(rawMeaning),
          ...(cleanLevel ? { level: cleanLevel } : {}),
          fromGlossary: false,
        };
        wordLookupCacheRef.current.set(cacheKey, entry);
        writeSharedWordLookupCache(cacheKey, entry);
        setActiveLookup((prev) =>
          prev && prev.key === ev.key
            ? { ...prev, entry, loading: false, failed: false }
            : prev
        );
      } catch {
        if (controller.signal.aborted || lookupReqIdRef.current !== reqId || !mountedRef.current) {
          return;
        }
        setActiveLookup((prev) =>
          prev && prev.key === ev.key
            ? {
                ...prev,
                loading: false,
                failed: true,
                entry: {
                  ...prev.entry,
                  meaning: isPt
                    ? "Sem conexão para traduzir agora."
                    : "Unable to look up this word right now.",
                },
              }
            : prev
        );
      } finally {
        if (lookupAbortRef.current === controller) {
          lookupAbortRef.current = null;
        }
      }
    },
    [
      aiAllowed,
      cancelHoverClose,
      computeDesktopAnchor,
      isPt,
      locale,
      preprocessedWordMap,
      sendYoutubeCommand,
      studyWordLookup,
      video.language,
    ]
  );

  const exitFullscreen = useCallback(async () => {
    setPseudoFullscreen(false);
    try {
      screen.orientation?.unlock?.();
    } catch {
      // Ignore orientation unlock errors
    }
    interface WebkitFullscreenDocument extends Document {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    }
    const doc = document as WebkitFullscreenDocument;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      try {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        // Ignore fullscreen exit errors
      }
    }
  }, []);

  const enterFullscreen = useCallback(async () => {
    interface WebkitFullscreenElement extends HTMLDivElement {
      webkitRequestFullscreen?: () => Promise<void> | void;
    }
    const el = playerWrapRef.current as WebkitFullscreenElement | null;
    if (!el) return;

    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      } else {
        setPseudoFullscreen(true);
        return;
      }
      // Lock Android Chrome to landscape once native fullscreen is active
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(pointer: coarse)").matches
      ) {
        try {
          interface LockableOrientation extends ScreenOrientation {
            lock?: (orientation: "landscape") => Promise<void>;
          }
          const orientation = screen.orientation as LockableOrientation | undefined;
          await orientation?.lock?.("landscape");
        } catch {
          // Orientation lock is optional and not supported on all devices
        }
      }
    } catch {
      // Graceful borderless fallback (e.g. iPhone Safari)
      setPseudoFullscreen(true);
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    closeLookupPopup(false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (inFullscreen) {
      void exitFullscreen();
    } else {
      void enterFullscreen();
    }
  }, [closeLookupPopup, enterFullscreen, exitFullscreen, inFullscreen]);

  // Sync native fullscreen changes and release orientation lock on exit / unmount
  useEffect(() => {
    const handleFsChange = () => {
      interface WebkitFullscreenDocument extends Document {
        webkitFullscreenElement?: Element | null;
      }
      const doc = document as WebkitFullscreenDocument;
      const activeEl = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      const active = Boolean(activeEl && activeEl === playerWrapRef.current);
      setIsNativeFullscreen(active);
      if (active) {
        playerWrapRef.current?.focus({ preventScroll: true });
      } else {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        try {
          screen.orientation?.unlock?.();
        } catch {
          // Ignore unlock errors
        }
      }
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
      try {
        screen.orientation?.unlock?.();
      } catch {
        // Ignore unlock errors
      }
    };
  }, []);

  // Allow Escape to exit pseudo-fullscreen when no lookup popup or Tutor drawer is open
  useEffect(() => {
    if (!pseudoFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !activeLookup &&
        !document.querySelector('[role="dialog"]')
      ) {
        setPseudoFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeLookup, pseudoFullscreen]);

  const handleDesktopWordHover = useCallback(
    (ev: WatchSubtitleWordEvent) => {
      if (
        typeof window !== "undefined" &&
        (window.matchMedia("(pointer: coarse)").matches ||
          !window.matchMedia("(min-width: 640px)").matches)
      ) {
        return;
      }
      if (activeLookup?.pinned && activeLookup.key !== ev.key) return;
      void triggerWordLookup(ev, {
        mode: "desktop",
        pinned: Boolean(activeLookup?.pinned && activeLookup.key === ev.key),
        pausePlayback: true,
      });
    },
    [activeLookup, triggerWordLookup]
  );

  const handleOverlayWordClick = useCallback(
    (ev: WatchSubtitleWordEvent) => {
      const useMobileSheet =
        typeof window !== "undefined" &&
        (window.matchMedia("(pointer: coarse)").matches ||
          !window.matchMedia("(min-width: 640px)").matches);
      if (useMobileSheet) {
        void triggerWordLookup(ev, {
          mode: "mobile",
          pinned: true,
          pausePlayback: true,
        });
        return;
      }
      if (activeLookup?.pinned && activeLookup.key === ev.key) {
        closeLookupPopup(true);
        return;
      }
      void triggerWordLookup(ev, {
        mode: "desktop",
        pinned: true,
        pausePlayback: true,
      });
    },
    [activeLookup, closeLookupPopup, triggerWordLookup]
  );

  const handleMobileWordClick = useCallback(
    (ev: WatchSubtitleWordEvent) => {
      void triggerWordLookup(ev, {
        mode: "mobile",
        pinned: true,
        pausePlayback: true,
      });
    },
    [triggerWordLookup]
  );

  const matchingStudyItem = useMemo(() => {
    if (!activeLookup || activeLookup.addedVocabId) return null;
    return findMatchingStudyItem(
      allItems,
      video.language,
      activeLookup.entry.word,
      activeLookup.entry.baseWord,
      activeLookup.entry.reading
    );
  }, [activeLookup, allItems, video.language]);

  const handleSaveWordToStudy = useCallback(
    (studyWord: string, entry: WordDefinitionEntry, contextSentence: string) => {
      const created = addCustomVocabItem({
        language: video.language,
        word: studyWord,
        reading: entry.reading,
        meaning: normalizeCardDefinition(entry.meaning),
        contextSentence,
        sourceTitle: video.title,
      });
      setActiveLookup((prev) => (prev ? { ...prev, addedVocabId: created.id } : null));
    },
    [addCustomVocabItem, video.language, video.title]
  );

  const handleUndoSaveWord = useCallback(
    (createdId: string) => {
      removeCustomVocabItem(createdId);
      setActiveLookup((prev) => (prev ? { ...prev, addedVocabId: null } : null));
    },
    [removeCustomVocabItem]
  );

  const handleAskNookWord = useCallback(
    (word: string, contextSentence: string) => {
      // Keep fullscreen open (AskDrawer portals into the active fullscreen element) and pause playback
      pausedByPopupRef.current = false;
      sendYoutubeCommand("pauseVideo");
      closeLookupPopup(false);
      openAsk({
        quote: contextSentence,
        draft: isPt
          ? `Explique "${word}" nesta frase do vídeo.`
          : `Explain "${word}" in this line from the video.`,
      });
    },
    [closeLookupPopup, isPt, openAsk, sendYoutubeCommand]
  );

  const effectiveDurationSec = useMemo(() => {
    if (durationSec > 0) return durationSec;
    if (cues.length > 0) {
      const last = cues[cues.length - 1];
      const cueEnd = last.startSec + Math.max(1, last.durationSec);
      if (Number.isFinite(cueEnd) && cueEnd > 0) return cueEnd;
    }
    const parsedLabelSec = parseWatchDurationLabelSec(video.durationLabel);
    if (typeof parsedLabelSec === "number" && parsedLabelSec > 0) return parsedLabelSec;
    return 0;
  }, [cues, durationSec, video.durationLabel]);

  const handleSeekToCue = useCallback(
    (cue: SubtitleCue) => {
      closeLookupPopup(false);
      seekLockUntilMsRef.current = performance.now() + 450;
      clockRef.current = { baseSec: cue.startSec, basePerfMs: performance.now() };
      setCurrentTimeSec(cue.startSec);
      sendYoutubeCommand("seekTo", [cue.startSec, true]);
      sendYoutubeCommand("playVideo");
    },
    [closeLookupPopup, sendYoutubeCommand]
  );

  const handleSeekToSec = useCallback(
    (sec: number) => {
      const clamped = Math.max(
        0,
        effectiveDurationSec > 0 ? Math.min(effectiveDurationSec, sec) : sec
      );
      seekLockUntilMsRef.current = performance.now() + 450;
      clockRef.current = { baseSec: clamped, basePerfMs: performance.now() };
      setCurrentTimeSec(clamped);
      sendYoutubeCommand("seekTo", [clamped, true]);
    },
    [effectiveDurationSec, sendYoutubeCommand]
  );

  const handleScrubStateChange = useCallback((scrubbing: boolean) => {
    isScrubbingRef.current = scrubbing;
    setIsScrubbing(scrubbing);
    setFsControlsVisible(true);
  }, []);

  const getLivePlaybackSec = useCallback(() => {
    const { baseSec, basePerfMs } = clockRef.current;
    if (!isPlayingRef.current) return baseSec;
    const elapsed = Math.max(0, (performance.now() - basePerfMs) / 1000);
    return baseSec + Math.min(elapsed, 2);
  }, []);

  const handlePrevCue = useCallback(() => {
    if (cues.length === 0) return;
    const targetIdx = resolveWatchPrevCueIndex(cues, getLivePlaybackSec());
    if (targetIdx >= 0 && cues[targetIdx]) {
      handleSeekToCue(cues[targetIdx]);
    }
  }, [cues, getLivePlaybackSec, handleSeekToCue]);

  const handleReplayCue = useCallback(() => {
    if (cues.length === 0) return;
    const targetIdx = resolveWatchReplayCueIndex(cues, getLivePlaybackSec());
    if (targetIdx >= 0 && cues[targetIdx]) {
      handleSeekToCue(cues[targetIdx]);
    }
  }, [cues, getLivePlaybackSec, handleSeekToCue]);

  const handleTogglePlay = useCallback(() => {
    setFsControlsVisible(true);
    if (isPlaying) {
      pausedByPopupRef.current = false;
      sendYoutubeCommand("pauseVideo");
    } else {
      closeLookupPopup(false);
      sendYoutubeCommand("playVideo");
    }
  }, [closeLookupPopup, isPlaying, sendYoutubeCommand]);

  const clearFsHideTimer = useCallback(() => {
    if (fsHideTimerRef.current !== null) {
      window.clearTimeout(fsHideTimerRef.current);
      fsHideTimerRef.current = null;
    }
  }, []);

  const forceShowFsControls =
    !inFullscreen || !isPlaying || isScrubbing || Boolean(activeLookup) || !hasPlayedOnce;
  const effectiveFsControlsVisible = forceShowFsControls || fsControlsVisible;

  const scheduleFsHide = useCallback(() => {
    clearFsHideTimer();
    if (forceShowFsControls) {
      return;
    }
    fsHideTimerRef.current = window.setTimeout(() => {
      fsHideTimerRef.current = null;
      if (!isPlayingRef.current) return;
      setFsControlsVisible(false);
    }, 3000);
  }, [clearFsHideTimer, forceShowFsControls]);

  const bumpFsControls = useCallback(() => {
    setFsControlsVisible(true);
    scheduleFsHide();
  }, [scheduleFsHide]);

  useEffect(() => {
    if (forceShowFsControls) {
      clearFsHideTimer();
      return;
    }
    scheduleFsHide();
    return clearFsHideTimer;
  }, [clearFsHideTimer, forceShowFsControls, scheduleFsHide]);

  const handlePointerMoveFullscreen = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      bumpFsControls();
    },
    [bumpFsControls]
  );

  const handleVideoSurfaceClick = useCallback(() => {
    if (activeLookup) {
      closeLookupPopup(true);
      return;
    }
    if (inFullscreen && !effectiveFsControlsVisible) {
      bumpFsControls();
      return;
    }
    if (inFullscreen) {
      bumpFsControls();
    }
    handleTogglePlay();
  }, [
    activeLookup,
    bumpFsControls,
    closeLookupPopup,
    effectiveFsControlsVisible,
    handleTogglePlay,
    inFullscreen,
  ]);

  const handleToggleYoutubeControls = useCallback(() => {
    const liveSec = Math.floor(getLivePlaybackSec());
    isPlayingRef.current = false;
    pausedByPopupRef.current = false;
    setIsPlaying(false);
    setControlsSwitchStartSec(liveSec);
    setHasPlayedOnce(false);
    setUseYoutubeControls((prev) => !prev);
  }, [getLivePlaybackSec]);

  // Desktop keyboard shortcuts on the Watch view:
  // Space = play/pause, ArrowLeft = previous subtitle line, R = replay current line.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isSpace = e.code === "Space" || e.key === " ";
      const isPrev = e.key === "ArrowLeft" && cues.length > 0;
      const isReplay = (e.code === "KeyR" || e.key === "r" || e.key === "R") && cues.length > 0;
      if (!isSpace && !isPrev && !isReplay) return;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
        if (target.closest('[role="dialog"], a[href]')) {
          return;
        }
      }

      e.preventDefault();
      if (document.activeElement instanceof HTMLElement && document.activeElement !== playerWrapRef.current) {
        document.activeElement.blur();
      }
      if (isSpace) {
        handleTogglePlay();
      } else if (isPrev) {
        handlePrevCue();
      } else {
        handleReplayCue();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [cues.length, handlePrevCue, handleReplayCue, handleTogglePlay]);

  const handleToggleHighlight = useCallback(() => {
    setHighlightEnabled((prev) => {
      const next = !prev;
      saveWatchHighlightEnabled(next);
      return next;
    });
  }, []);

  const handleCycleSubtitleSize = useCallback(() => {
    setSubtitleSize((prev) => {
      const next = cycleWatchSubtitleSize(prev);
      saveWatchSubtitleSize(next);
      return next;
    });
  }, []);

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
    const markingWatched = !isWatched;
    if (markingWatched) {
      isWatchedRef.current = true;
      clearWatchResumeSeconds(video.youtubeId);
    }
    toggleWatchVideoCompleted(video.id, markingWatched, {
      title: video.title,
      language: video.language,
    });
    if (markingWatched) {
      onBack();
    }
  };

  const handleQuizComplete = useCallback(() => {
    if (isWatched) return;
    isWatchedRef.current = true;
    clearWatchResumeSeconds(video.youtubeId);
    toggleWatchVideoCompleted(video.id, true, {
      title: video.title,
      language: video.language,
    });
  }, [isWatched, toggleWatchVideoCompleted, video.id, video.language, video.title, video.youtubeId]);

  return (
    <div className="space-y-4">
      {/* Top navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={onBack}
          className="font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ← {t.desk.watch}
        </button>
        <button
          type="button"
          onClick={handleToggleYoutubeControls}
          className="text-[11px] text-[var(--nook-ink-subtle)] transition-colors hover:text-[var(--nook-ink)]"
          title={
            useYoutubeControls
              ? isPt
                ? "Voltar para a barra de controles do Nook"
                : "Switch back to Nook player bar"
              : isPt
                ? "Mostrar barra nativa do YouTube para trocar qualidade ou faixa de áudio"
                : "Show YouTube controls to change video quality or audio track"
          }
        >
          {useYoutubeControls
            ? isPt
              ? "Usar controles do Nook"
              : "Use Nook controls"
            : isPt
              ? "Controles do YouTube"
              : "YouTube controls"}
        </button>
      </div>

      {/* Main video + study surface */}
      <div className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
        {/* Embedded 16:9 YouTube player (also the Nook fullscreen wrapper) */}
        <div
          ref={playerWrapRef}
          tabIndex={-1}
          onPointerMove={inFullscreen && !useYoutubeControls ? handlePointerMoveFullscreen : undefined}
          className={
            pseudoFullscreen
              ? "fixed inset-0 z-50 flex h-dvh w-screen items-center justify-center bg-black outline-none"
              : isNativeFullscreen
                ? "relative flex h-full w-full items-center justify-center bg-black outline-none"
                : "relative aspect-video w-full bg-black outline-none"
          }
        >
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
          />

          {/* Transparent video tap/click layer once playback has started:
              in fullscreen with bar hidden -> reveals bar; when bar is visible (or in normal mode) -> pauses/resumes */}
          {!useYoutubeControls && hasPlayedOnce && (
            <div
              onClick={handleVideoSurfaceClick}
              onPointerMove={inFullscreen ? handlePointerMoveFullscreen : undefined}
              className="absolute inset-0 z-[5] cursor-pointer"
              aria-hidden="true"
            />
          )}

          {/* Fullscreen controls: unified auto-hiding Nook bar (default) or fallback overlay when YouTube controls are enabled */}
          {inFullscreen && !useYoutubeControls && (
            <WatchPlayerBar
              variant="fullscreen"
              visible={effectiveFsControlsVisible}
              isPt={isPt}
              isPlaying={isPlaying}
              currentTimeSec={currentTimeSec}
              durationSec={effectiveDurationSec}
              hasCues={cues.length > 0}
              highlightEnabled={highlightEnabled}
              subtitleSize={subtitleSize}
              isFullscreen={inFullscreen}
              onTogglePlay={handleTogglePlay}
              onPrevCue={handlePrevCue}
              onReplayCue={handleReplayCue}
              onSeek={handleSeekToSec}
              onScrubStateChange={handleScrubStateChange}
              onToggleHighlight={handleToggleHighlight}
              onCycleSubtitleSize={handleCycleSubtitleSize}
              onToggleFullscreen={handleToggleFullscreen}
              onInteract={bumpFsControls}
            />
          )}

          {inFullscreen && useYoutubeControls && (
            <>
              {cues.length > 0 && (
                <div className="absolute left-3 top-16 z-20 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevCue}
                    aria-label={isPt ? "Legenda anterior" : "Previous line"}
                    className="group relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/75 text-white/90 backdrop-blur-xs transition-colors hover:border-[#86B89A]/50 hover:text-[#86B89A]"
                  >
                    <WatchPrevCueIcon />
                    <WatchControlTooltip
                      label={isPt ? "Legenda anterior" : "Previous line"}
                      align="left"
                      placement="bottom"
                      overlay
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleReplayCue}
                    aria-label={isPt ? "Repetir legenda" : "Replay line"}
                    className="group relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/75 text-white/90 backdrop-blur-xs transition-colors hover:border-[#86B89A]/50 hover:text-[#86B89A]"
                  >
                    <WatchReplayCueIcon />
                    <WatchControlTooltip
                      label={isPt ? "Repetir legenda" : "Replay line"}
                      align="left"
                      placement="bottom"
                      overlay
                    />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isPt ? "Sair da tela cheia" : "Exit fullscreen"}
                className="group absolute bottom-2 right-2.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/80 text-white/90 backdrop-blur-xs transition-colors hover:border-[#86B89A]/50 hover:text-[#86B89A]"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
                <WatchControlTooltip
                  label={isPt ? "Sair da tela cheia" : "Exit fullscreen"}
                  align="right"
                  placement="top"
                  overlay
                />
              </button>
            </>
          )}

          {/* Live subtitles overlay: bottom-anchored above controls for all subtitle sizes */}
          {cues.length > 0 && (
            <div
              className={`pointer-events-none absolute inset-x-0 z-10 justify-center px-4 transition-[bottom] duration-200 sm:px-6 ${
                inFullscreen
                  ? !useYoutubeControls && !effectiveFsControlsVisible
                    ? "bottom-6 flex"
                    : "bottom-24 flex"
                  : useYoutubeControls
                    ? "bottom-[76px] hidden sm:flex"
                    : "bottom-5 hidden sm:flex"
              }`}
            >
              <WatchSubtitleLine
                cue={activeCue}
                cueIndex={activeCueIndex}
                nextCueStartSec={nextCueStartSec}
                currentTimeSec={currentTimeSec}
                language={video.language}
                highlightEnabled={highlightEnabled}
                variant="overlay"
                isFullscreen={inFullscreen}
                subtitleSize={subtitleSize}
                studiedKanji={studiedKanji}
                masteredWords={masteredWords}
                emptyLabel=""
                activeWordKey={activeLookup?.key ?? null}
                onWordHover={handleDesktopWordHover}
                onWordHoverLeave={scheduleHoverClose}
                onWordClick={handleOverlayWordClick}
              />
            </div>
          )}

          {/* Desktop floating word lookup popover */}
          {lookupDisplayMode === "desktop" && (
            <WatchWordPopup
              active={activeLookup}
              isPt={isPt}
              canSaveToStudy={isAdmin}
              canAsk={canAsk}
              matchingStudyItem={matchingStudyItem}
              units={units}
              mode="desktop"
              onSaveToStudy={handleSaveWordToStudy}
              onUndoSave={handleUndoSaveWord}
              onAskNook={handleAskNookWord}
              onClose={() => closeLookupPopup(true)}
              onMouseEnter={cancelHoverClose}
              onMouseLeave={scheduleHoverClose}
            />
          )}

          {/* Mobile fullscreen word lookup card (rendered inside fullscreenElement so it stays visible) */}
          {inFullscreen && lookupDisplayMode === "mobile" && (
            <WatchWordPopup
              active={activeLookup}
              isPt={isPt}
              canSaveToStudy={isAdmin}
              canAsk={canAsk}
              matchingStudyItem={matchingStudyItem}
              units={units}
              mode="mobile"
              insideFullscreen
              onSaveToStudy={handleSaveWordToStudy}
              onUndoSave={handleUndoSaveWord}
              onAskNook={handleAskNookWord}
              onClose={() => closeLookupPopup(true)}
            />
          )}
        </div>

        {/* Unified Nook player bar docked directly beneath the video in normal mode */}
        {!useYoutubeControls && (
          <WatchPlayerBar
            variant="docked"
            isPt={isPt}
            isPlaying={isPlaying}
            currentTimeSec={currentTimeSec}
            durationSec={effectiveDurationSec}
            hasCues={cues.length > 0}
            highlightEnabled={highlightEnabled}
            subtitleSize={subtitleSize}
            isFullscreen={inFullscreen}
            onTogglePlay={handleTogglePlay}
            onPrevCue={handlePrevCue}
            onReplayCue={handleReplayCue}
            onSeek={handleSeekToSec}
            onScrubStateChange={handleScrubStateChange}
            onToggleHighlight={handleToggleHighlight}
            onCycleSubtitleSize={handleCycleSubtitleSize}
            onToggleFullscreen={handleToggleFullscreen}
          />
        )}

        <div className="space-y-4 p-4 sm:p-5">
          {/* Interactive timed subtitles (Android portrait bar + mobile/fallback controls + scrollable lines list) */}
          <div className="flex flex-col gap-2.5">
            {/* Mobile portrait: subtitle bar directly below the video */}
            {cues.length > 0 && (
              <div className="sm:hidden">
                <WatchSubtitleLine
                  cue={activeCue}
                  cueIndex={activeCueIndex}
                  nextCueStartSec={nextCueStartSec}
                  currentTimeSec={currentTimeSec}
                  language={video.language}
                  highlightEnabled={highlightEnabled}
                  variant="bar"
                  subtitleSize={subtitleSize}
                  studiedKanji={studiedKanji}
                  masteredWords={masteredWords}
                  emptyLabel={
                    isPt
                      ? "Dê play para acompanhar as legendas aqui"
                      : "Press play to follow subtitles here"
                  }
                  activeWordKey={activeLookup?.key ?? null}
                  onWordClick={handleMobileWordClick}
                />
              </div>
            )}

            <div className={useYoutubeControls ? undefined : "sm:hidden"}>
              <WatchSubtitleControls
                isPt={isPt}
                highlightEnabled={highlightEnabled}
                subtitleSize={subtitleSize}
                isFullscreen={inFullscreen}
                onToggleHighlight={handleToggleHighlight}
                onCycleSubtitleSize={handleCycleSubtitleSize}
                onToggleFullscreen={handleToggleFullscreen}
              />
            </div>

            {captionsStatus === "loading" && cues.length === 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                <span
                  className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[var(--nook-accent)]"
                  aria-hidden="true"
                />
                <span>
                  {shouldAutoTranscribeWatchVideo(video.channel, video.title)
                    ? isPt
                      ? "Transcrevendo o áudio pela primeira vez, pode levar 1 ou 2 minutos (fica salvo depois)..."
                      : "Transcribing the audio for the first time, this can take 1 or 2 minutes (saved after)..."
                    : isPt
                      ? "Carregando legendas sincronizadas..."
                      : "Loading synced subtitles..."}
                </span>
              </div>
            )}

            {captionsStatus === "unavailable" && cues.length === 0 && aiAllowed && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                <span>
                  {captionsUnavailableReason === "low_credits"
                    ? isPt
                      ? "Créditos de transcrição baixos no momento (veja em Ajustes)."
                      : "Transcription credits are low right now (check Settings)."
                    : isPt
                      ? "Não foi possível carregar as legendas agora."
                      : "Could not load synced subtitles right now."}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const preferTranscribe = shouldAutoTranscribeWatchVideo(
                      video.channel,
                      video.title
                    );
                    void fetchCaptions(preferTranscribe ? "generate" : "auto", false);
                  }}
                  className="font-medium text-[var(--nook-accent)] underline underline-offset-2 hover:opacity-80"
                >
                  {isPt ? "Tentar novamente" : "Try again"}
                </button>
              </div>
            )}

            {cues.length > 0 && (
              <>
                <WatchSubtitleLinesList
                  cues={cues}
                  activeCueIndex={activeCueIndex}
                  language={video.language}
                  studiedKanji={studiedKanji}
                  masteredWords={masteredWords}
                  onSelectCue={(cue) => handleSeekToCue(cue)}
                />

                {aiAllowed && trackKind !== "generated" && (
                  <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 px-0.5 text-[11.5px] text-[var(--nook-ink-subtle)]">
                    <span>
                      {isPt ? "Legenda não bate?" : "Captions don't match?"}
                    </span>
                    <button
                      type="button"
                      disabled={transcribing}
                      onClick={handleTranscribeAudio}
                      className="font-medium text-[var(--nook-accent)] underline underline-offset-2 transition-opacity hover:opacity-80 disabled:cursor-wait disabled:no-underline disabled:opacity-55"
                    >
                      {transcribing
                        ? isPt
                          ? "Transcrevendo..."
                          : "Transcribing..."
                        : isPt
                          ? "Transcrever áudio"
                          : "Transcribe audio"}
                    </button>
                    {transcribeError && (
                      <span className="w-full text-right text-[11px] text-[var(--nook-danger)]">
                        {transcribeError}
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile portrait word lookup bottom sheet (outside fullscreen) */}
          {!inFullscreen && lookupDisplayMode === "mobile" && (
            <WatchWordPopup
              active={activeLookup}
              isPt={isPt}
              canSaveToStudy={isAdmin}
              canAsk={canAsk}
              matchingStudyItem={matchingStudyItem}
              units={units}
              mode="mobile"
              onSaveToStudy={handleSaveWordToStudy}
              onUndoSave={handleUndoSaveWord}
              onAskNook={handleAskNookWord}
              onClose={() => closeLookupPopup(true)}
            />
          )}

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

          {/* Optional collapsible Read along transcript (fallback when timed cues are unavailable) */}
          {cues.length === 0 && video.transcript && video.transcript.trim().length > 0 && (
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
              masteredWords={masteredWords}
              locale={locale}
              heading={
                isPt ? "Perguntas de compreensão" : "Comprehension check"
              }
              onAllAnswered={handleQuizComplete}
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
                            transcriptLimitWarning.clear();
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
                          disabled={submittingLate || lateTranscript.trim().length < 40}
                          onClick={async () => {
                            const cleaned = lateTranscript.trim();
                            if (submittingLate || cleaned.length < 40) return;
                            setSubmittingLate(true);
                            try {
                              const ok = await onGenerateFromTranscript(cleaned);
                              if (!mountedRef.current) return;
                              if (ok !== false) {
                                setLateTranscript("");
                                transcriptLimitWarning.clear();
                                setLatePasteOverride(null);
                              }
                            } finally {
                              if (mountedRef.current) setSubmittingLate(false);
                            }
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
                  onClick={() => {
                    isWatchedRef.current = true;
                    clearWatchResumeSeconds(video.youtubeId);
                    saveWatchProgressRef.current(video.id, 0);
                    onDeleteCustom();
                  }}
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
                  ? "Mover para Vídeos"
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
