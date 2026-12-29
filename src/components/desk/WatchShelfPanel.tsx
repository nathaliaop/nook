"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { dispatchDeskActivity } from "@/components/ActiveStudyTimeTracker";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import {
  CURATED_WATCH_VIDEOS,
  type WatchVideoItem,
} from "@/data/watch-videos";
import { useMessages } from "@/i18n/useMessages";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import {
  getDeskTabThreadKey,
  getDeskVideoThreadKey,
} from "@/lib/ask-threads";
import { isOfflineOrNetworkMessage } from "@/lib/audio/recorder";
import {
  buildCustomWatchVideo,
  extractYoutubeVideoId,
  getYoutubeThumbnailUrl,
  inferWatchVideoLanguage,
  sanitizeCustomWatchVideo,
  toWatchCompletedId,
} from "@/lib/custom-videos";
import { DESK_CLOSE_ITEM_EVENT, saveLastDeskPath } from "@/lib/session-nav";
import {
  formatSubtitleTimestamp,
  getInflightWatchCaptionPrewarm,
  getWatchCaptionPrewarmKey,
  loadCachedWatchCaptions,
  resolveWatchVideoProgress,
  saveCachedWatchCaptions,
  shouldAutoTranscribeWatchVideo,
  trackWatchCaptionPrewarm,
  type WatchVideoProgressInfo,
  type WatchWordGloss,
} from "@/lib/watch-subtitles";
import type { SubtitleCue } from "@/lib/youtube-captions";
import type { Language } from "@/types/nook";
import { WatchVideoView, type WatchQuizGenStatus } from "./WatchVideoView";

const prewarmedWatchCaptionKeys = new Set<string>();

type CaptionCheckState = "idle" | "checking" | "ready" | "warning";

interface OembedPreviewMeta {
  lookupKey: string;
  videoId: string;
  title: string | null;
  authorName: string | null;
  captionLanguage: string | null;
  captionState: CaptionCheckState;
  captionSource: "youtube" | "supadata" | null;
}

function parseWatchOembedPayload(raw: unknown): {
  title: string | null;
  authorName: string | null;
  captionsAvailable: boolean;
  captionLanguage: string | null;
  captionSource: "youtube" | "supadata" | null;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      title: null,
      authorName: null,
      captionsAvailable: false,
      captionLanguage: null,
      captionSource: null,
    };
  }
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === "string" && obj.title.trim() ? obj.title.trim() : null;
  const authorName =
    typeof obj.authorName === "string" && obj.authorName.trim() ? obj.authorName.trim() : null;
  const captionLanguage =
    typeof obj.captionLanguage === "string" && obj.captionLanguage.trim()
      ? obj.captionLanguage.trim()
      : null;
  const captionSource =
    obj.captionSource === "youtube" || obj.captionSource === "supadata"
      ? obj.captionSource
      : null;
  return {
    title,
    authorName,
    captionsAvailable: Boolean(obj.captionsAvailable),
    captionLanguage,
    captionSource,
  };
}

interface BackgroundQuizRequest {
  video: WatchVideoItem;
  manualTranscript?: string;
}

export function WatchShelfPanel() {
  const {
    state,
    hydrated,
    cloudSyncReady,
    langFilter,
    readingProgress,
    customVideos,
    addCustomVideo,
    deleteCustomVideo,
    togglePinnedDeskItem,
    aiAllowed,
    cloudUser,
  } = useNook();
  const { setPageContext, clearThread } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const cloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  useEffect(() => {
    cloudUserIdRef.current = cloudUser?.id ?? null;
  }, [cloudUser?.id]);

  const [shelfTab, setShelfTab] = useState<"unwatched" | "watched">("unwatched");
  const [openVideoId, setOpenVideoId] = useState<string | null>(null);
  const [urlSynced, setUrlSynced] = useState(false);
  const pushedVideoRef = useRef(false);
  const shelfScrollYRef = useRef<number | null>(null);
  const wasOpenVideoRef = useRef(false);
  const customVideosRef = useRef(customVideos);

  useEffect(() => {
    customVideosRef.current = customVideos;
  }, [customVideos]);

  // Add YouTube link inline drawer
  const [addOpen, setAddOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [manualComposerLang, setManualComposerLang] = useState<Language | null>(null);
  const [previewMeta, setPreviewMeta] = useState<OembedPreviewMeta | null>(null);
  const [pastedTranscript, setPastedTranscript] = useState("");
  const transcriptLimitWarning = useInputLimitWarning(
    AI_INPUT_LIMITS.watchRawTranscriptChars,
    { autoClearMs: 7_000 }
  );
  const [savingMode, setSavingMode] = useState<"quiz" | "plain" | null>(null);
  const savingRef = useRef(false);
  const savingCustom = savingMode !== null;
  const [composerError, setComposerError] = useState<string | null>(null);

  // Per-video background quiz generation tracking
  const [quizStatusByVideoId, setQuizStatusByVideoId] = useState<
    Record<string, WatchQuizGenStatus>
  >({});
  const lastQuizRequestRef = useRef<Record<string, BackgroundQuizRequest>>({});

  const parsedPreviewId = useMemo(
    () => extractYoutubeVideoId(urlInput),
    [urlInput]
  );

  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  // Sync open video (?video=<id>) and shelf tab (?view=watched) with URL so refresh and back work cleanly
  useEffect(() => {
    let cancelled = false;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const vid = params.get("video");
      setOpenVideoId(vid);
      if (!vid) {
        pushedVideoRef.current = false;
      }
      setShelfTab(params.get("view") === "watched" ? "watched" : "unwatched");
      setUrlSynced(true);
    };
    const onDeskCloseItem = () => {
      pushedVideoRef.current = false;
      setOpenVideoId(null);
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete("video");
        const nextUrl = `${url.pathname}${url.search}`;
        window.history.replaceState(null, "", nextUrl);
        saveLastDeskPath(nextUrl);
      } catch {
        // Ignore history API errors
      }
    };
    queueMicrotask(() => {
      if (!cancelled) syncFromUrl();
    });
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener(DESK_CLOSE_ITEM_EVENT, onDeskCloseItem);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener(DESK_CLOSE_ITEM_EVENT, onDeskCloseItem);
    };
  }, [searchKey]);

  const handleSelectShelfTab = useCallback((nextTab: "unwatched" | "watched") => {
    shelfScrollYRef.current = null;
    setShelfTab(nextTab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "watch");
      if (nextTab === "watched") {
        url.searchParams.set("view", "watched");
      } else {
        url.searchParams.delete("view");
      }
      const nextUrl = `${url.pathname}${url.search}`;
      window.history.replaceState(null, "", nextUrl);
      saveLastDeskPath(nextUrl);
    } catch {
      // Ignore history API errors
    }
  }, []);

  const openVideo = useCallback((id: string) => {
    if (!wasOpenVideoRef.current && typeof window !== "undefined") {
      shelfScrollYRef.current = window.scrollY;
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "watch");
      url.searchParams.set("video", id);
      const nextUrl = `${url.pathname}${url.search}`;
      window.history.pushState(null, "", nextUrl);
      saveLastDeskPath(nextUrl);
      pushedVideoRef.current = true;
    } catch {
      // Ignore history API errors
    }
    setOpenVideoId(id);
  }, []);

  useLayoutEffect(() => {
    if (openVideoId) {
      wasOpenVideoRef.current = true;
      window.scrollTo(0, 0);
      return;
    }
    if (!wasOpenVideoRef.current) return;
    wasOpenVideoRef.current = false;
    const savedY = shelfScrollYRef.current;
    shelfScrollYRef.current = null;
    const targetY = savedY !== null && savedY > 0 ? savedY : 0;
    window.scrollTo(0, targetY);
    const rafId = window.requestAnimationFrame(() => {
      window.scrollTo(0, targetY);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [openVideoId]);

  const closeVideo = useCallback(() => {
    try {
      const hasVideoParam = new URLSearchParams(window.location.search).has("video");
      if (pushedVideoRef.current && hasVideoParam) {
        pushedVideoRef.current = false;
        window.history.back();
        return;
      }
      if (hasVideoParam) {
        const url = new URL(window.location.href);
        url.searchParams.delete("video");
        const nextUrl = `${url.pathname}${url.search}`;
        window.history.replaceState(null, "", nextUrl);
        saveLastDeskPath(nextUrl);
      }
    } catch {
      // Ignore history API errors
    }
    pushedVideoRef.current = false;
    setOpenVideoId(null);
  }, []);

  const allVideos = useMemo(
    () => [...customVideos, ...CURATED_WATCH_VIDEOS],
    [customVideos]
  );

  const duplicateVideo = useMemo(
    () =>
      parsedPreviewId
        ? allVideos.find((v) => v.youtubeId === parsedPreviewId) ?? null
        : null,
    [allVideos, parsedPreviewId]
  );

  const watchedSet = useMemo(
    () => new Set(readingProgress.completedIds),
    [readingProgress.completedIds]
  );

  const isVideoWatched = useCallback(
    (videoId: string) => watchedSet.has(toWatchCompletedId(videoId)),
    [watchedSet]
  );

  // Primitive (string) queue key so foreground syncs that only replace array identities
  // (customVideos, readingProgress) do not restart the prewarm loop mid-request.
  const prewarmQueueJson = useMemo(
    () =>
      JSON.stringify(
        allVideos
          .filter((v) => !isVideoWatched(v.id))
          .map((v) => ({
            youtubeId: v.youtubeId,
            language: v.language,
            channel: v.channel,
            title: v.title,
          }))
      ),
    [allVideos, isVideoWatched]
  );
  const cloudUserId = cloudUser?.id ?? null;

  // Quietly pre-warm captions for unwatched videos one at a time while on the Watch shelf
  // so opening any unwatched video loads synced subtitles immediately from cache.
  useEffect(() => {
    if (!hydrated || !urlSynced || !aiAllowed || openVideoId) return;
    if (cloudUserId && !cloudSyncReady) return;

    type PrewarmTarget = Pick<WatchVideoItem, "youtubeId" | "language" | "channel" | "title">;
    let unwatchedQueue: PrewarmTarget[] = [];
    try {
      unwatchedQueue = JSON.parse(prewarmQueueJson) as PrewarmTarget[];
    } catch {
      unwatchedQueue = [];
    }
    if (unwatchedQueue.length === 0) return;

    // Cleanup only stops the loop: an in-flight (possibly paid Supadata) request is never
    // aborted, so it finishes, writes the local cache, and can be joined by WatchVideoView.
    let cancelled = false;

    void (async () => {
      let generatePausedLowCredits = false;
      for (const video of unwatchedQueue) {
        if (cancelled) break;
        const preferTranscribe = shouldAutoTranscribeWatchVideo(video.channel, video.title);
        const mode: "auto" | "generate" = preferTranscribe ? "generate" : "auto";
        if (mode === "generate" && generatePausedLowCredits) continue;
        const warmKey = `${video.language}:${video.youtubeId}:${mode}`;
        if (prewarmedWatchCaptionKeys.has(warmKey)) continue;
        const inflightKey = getWatchCaptionPrewarmKey(video.youtubeId, video.language);
        if (getInflightWatchCaptionPrewarm(inflightKey)) continue;

        const localCached = loadCachedWatchCaptions(video.youtubeId, video.language);
        const needsProofreadUpgrade = Boolean(
          localCached &&
            (localCached.trackKind === "generated" || localCached.trackKind === "asr") &&
            !localCached.proofreadReady
        );
        if (
          localCached &&
          localCached.cues.length > 0 &&
          !needsProofreadUpgrade &&
          (!preferTranscribe || localCached.trackKind === "generated")
        ) {
          prewarmedWatchCaptionKeys.add(warmKey);
          continue;
        }

        prewarmedWatchCaptionKeys.add(warmKey);
        let authOrQuotaBreak = false;
        const work = (async () => {
          type PrewarmResponse = {
            status?: string;
            jobId?: string;
            cues?: SubtitleCue[];
            source?: "cache" | "youtube" | "supadata";
            trackKind?: "asr" | "manual" | "generated" | "unknown";
            languageCode?: string | null;
            furiganaReady?: boolean;
            proofreadReady?: boolean;
            wordGlosses?: WatchWordGloss[];
            transcribePausedLowCredits?: boolean;
          };
          let res: Response | null = null;
          let data: PrewarmResponse | null = null;
          let resumeJobId: string | undefined;

          for (let round = 0; round < 6; round++) {
            res = await fetch("/api/watch/captions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                youtubeId: video.youtubeId,
                language: video.language,
                mode,
                uiLocale: locale,
                ...(resumeJobId ? { jobId: resumeJobId } : {}),
              }),
            });
            if (res.status === 401 || res.status === 402 || res.status === 429) {
              authOrQuotaBreak = true;
              break;
            }
            if (!res.ok) break;
            data = (await res.json().catch(() => null)) as PrewarmResponse | null;
            if (data?.status === "pending" && typeof data.jobId === "string") {
              resumeJobId = data.jobId;
              continue;
            }
            break;
          }

          if (authOrQuotaBreak) {
            prewarmedWatchCaptionKeys.delete(warmKey);
            return;
          }
          if (!res || !res.ok) return;

          if (data?.status === "ready" && Array.isArray(data.cues) && data.cues.length > 0) {
            saveCachedWatchCaptions(video.youtubeId, video.language, {
              cues: data.cues,
              source: data.source ?? "cache",
              trackKind: data.trackKind ?? "unknown",
              languageCode: data.languageCode ?? null,
              furiganaReady: Boolean(data.furiganaReady),
              proofreadReady: Boolean(data.proofreadReady),
              ...(Array.isArray(data.wordGlosses) && data.wordGlosses.length > 0
                ? { wordGlosses: data.wordGlosses }
                : {}),
              cachedAt: new Date().toISOString(),
            });
          }
          if (data?.transcribePausedLowCredits) {
            generatePausedLowCredits = true;
          }
        })();
        await trackWatchCaptionPrewarm(inflightKey, work);
        if (authOrQuotaBreak) break;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    aiAllowed,
    cloudSyncReady,
    cloudUserId,
    hydrated,
    locale,
    openVideoId,
    prewarmQueueJson,
    urlSynced,
  ]);

  const activeLookupKey =
    addOpen && parsedPreviewId && !duplicateVideo
      ? `${parsedPreviewId}:${aiAllowed ? 1 : 0}`
      : null;

  const activePreviewMeta =
    activeLookupKey && previewMeta?.lookupKey === activeLookupKey
      ? previewMeta
      : null;

  const loadingPreview = Boolean(activeLookupKey && !activePreviewMeta);
  const captionCheckState: CaptionCheckState = !activeLookupKey || !aiAllowed
    ? "idle"
    : activePreviewMeta
      ? activePreviewMeta.captionState
      : "checking";

  const inferredComposerLang = useMemo<Language | null>(
    () =>
      inferWatchVideoLanguage({
        title: activePreviewMeta?.title,
        authorName: activePreviewMeta?.authorName,
        captionLanguage: activePreviewMeta?.captionLanguage,
        transcript: pastedTranscript,
      }),
    [
      activePreviewMeta?.authorName,
      activePreviewMeta?.captionLanguage,
      activePreviewMeta?.title,
      pastedTranscript,
    ]
  );

  const resolvedComposerLang: Language | null =
    manualComposerLang ??
    inferredComposerLang ??
    (langFilter !== "ALL" ? langFilter : null);

  const needsLanguagePick = Boolean(
    parsedPreviewId &&
      !duplicateVideo &&
      !loadingPreview &&
      resolvedComposerLang === null
  );

  // Auto-fetch YouTube oEmbed metadata + optional caption availability check on paste
  useEffect(() => {
    if (!activeLookupKey || !parsedPreviewId) {
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams({ videoId: parsedPreviewId });
    if (aiAllowed) {
      params.set("checkCaptions", "1");
    }

    void (async () => {
      try {
        const res = await fetch(`/api/watch/oembed?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          if (!controller.signal.aborted) {
            setPreviewMeta({
              lookupKey: activeLookupKey,
              videoId: parsedPreviewId,
              title: null,
              authorName: null,
              captionLanguage: null,
              captionState: aiAllowed ? "warning" : "idle",
              captionSource: null,
            });
          }
          return;
        }
        const rawMeta = (await res.json().catch(() => null)) as unknown;
        const meta = parseWatchOembedPayload(rawMeta);
        if (controller.signal.aborted) return;
        setPreviewMeta({
          lookupKey: activeLookupKey,
          videoId: parsedPreviewId,
          title: meta.title,
          authorName: meta.authorName,
          captionLanguage: meta.captionLanguage,
          captionState: aiAllowed
            ? meta.captionsAvailable
              ? "ready"
              : "warning"
            : "idle",
          captionSource: meta.captionSource,
        });
      } catch {
        if (!controller.signal.aborted) {
          setPreviewMeta({
            lookupKey: activeLookupKey,
            videoId: parsedPreviewId,
            title: null,
            authorName: null,
            captionLanguage: null,
            captionState: aiAllowed ? "warning" : "idle",
            captionSource: null,
          });
        }
      }
    })();

    return () => controller.abort();
  }, [activeLookupKey, aiAllowed, parsedPreviewId]);

  const openVideoItem = useMemo(
    () =>
      openVideoId
        ? allVideos.find((v) => v.id === openVideoId) ?? null
        : null,
    [allVideos, openVideoId]
  );

  useEffect(() => {
    dispatchDeskActivity(openVideoItem ? "watch" : null);
    return () => dispatchDeskActivity(null);
  }, [openVideoItem]);

  // Register shelf-level Ask context when no video is currently open
  useEffect(() => {
    if (openVideoItem) return;
    setPageContext({
      label: `${t.nav.desk}: ${t.desk.watch}`,
      threadKey: openVideoId
        ? getDeskVideoThreadKey(openVideoId)
        : getDeskTabThreadKey("watch"),
      contextText: `Desk -> Watch (${langFilter}). Learner is browsing short native YouTube videos.`,
      language: langFilter,
      quickPrompts: isPt
        ? [
            "Explique uma expressão que ouvi",
            "Como praticar escuta com vídeos curtos?",
            "Qual a diferença entre essas duas palavras?",
          ]
        : [
            "Explain an expression I heard",
            "How should I study with short videos?",
            "Compare two expressions",
          ],
    });
    return () => setPageContext(null);
  }, [isPt, langFilter, openVideoId, openVideoItem, setPageContext, t.desk.watch, t.nav.desk]);

  const archivedCount = useMemo(
    () =>
      allVideos.filter(
        (v) =>
          (langFilter === "ALL" || v.language === langFilter) &&
          isVideoWatched(v.id)
      ).length,
    [allVideos, isVideoWatched, langFilter]
  );

  const visibleVideos = useMemo(() => {
    const byLang = allVideos.filter(
      (v) => langFilter === "ALL" || v.language === langFilter
    );
    return byLang.filter((v) =>
      shelfTab === "watched" ? isVideoWatched(v.id) : !isVideoWatched(v.id)
    );
  }, [allVideos, isVideoWatched, langFilter, shelfTab]);

  const pinnedWatchIds = state.settings.pinnedDeskItems?.watch;
  const pinnedWatchOrder = useMemo(() => {
    const order = new Map<string, number>();
    if (pinnedWatchIds) {
      pinnedWatchIds.forEach((id, idx) => order.set(id, idx));
    }
    return order;
  }, [pinnedWatchIds]);

  const { inProgressEntries, pinnedVideos, libraryVideos } = useMemo(() => {
    if (shelfTab !== "unwatched" || !hydrated) {
      return {
        inProgressEntries: [] as Array<{ video: WatchVideoItem; progress: WatchVideoProgressInfo }>,
        pinnedVideos: [] as WatchVideoItem[],
        libraryVideos: visibleVideos,
      };
    }
    const inProgress: Array<{ video: WatchVideoItem; progress: WatchVideoProgressInfo }> = [];
    const pinned: WatchVideoItem[] = [];
    const rest: WatchVideoItem[] = [];
    for (const video of visibleVideos) {
      const progress = resolveWatchVideoProgress(video, readingProgress.chapterProgress);
      if (progress) {
        inProgress.push({ video, progress });
      } else if (pinnedWatchOrder.has(video.id)) {
        pinned.push(video);
      } else {
        rest.push(video);
      }
    }
    inProgress.sort((a, b) => b.progress.updatedAt - a.progress.updatedAt);
    pinned.sort(
      (a, b) =>
        (pinnedWatchOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
        (pinnedWatchOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER)
    );
    return { inProgressEntries: inProgress, pinnedVideos: pinned, libraryVideos: rest };
    // Include openVideoId so closing a video immediately reflects its fresh local resume timestamp
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hydrated,
    openVideoId,
    pinnedWatchOrder,
    readingProgress.chapterProgress,
    shelfTab,
    visibleVideos,
  ]);

  const totalForLang = useMemo(
    () =>
      allVideos.filter((v) => langFilter === "ALL" || v.language === langFilter)
        .length,
    [allVideos, langFilter]
  );

  const quizAbortMapRef = useRef<Map<string, AbortController>>(new Map());
  const saveAbortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    const quizControllers = quizAbortMapRef.current;
    return () => {
      mountedRef.current = false;
      saveAbortRef.current?.abort();
      for (const ctrl of quizControllers.values()) {
        ctrl.abort();
      }
      quizControllers.clear();
    };
  }, []);

  const triggerBackgroundQuiz = useCallback(
    async (
      video: WatchVideoItem,
      options?: { manualTranscript?: string }
    ): Promise<boolean> => {
      const targetUserId = cloudUserIdRef.current;
      quizAbortMapRef.current.get(video.id)?.abort();
      const controller = new AbortController();
      quizAbortMapRef.current.set(video.id, controller);

      lastQuizRequestRef.current[video.id] = {
        video,
        manualTranscript: options?.manualTranscript,
      };
      setQuizStatusByVideoId((prev) => ({ ...prev, [video.id]: "loading" }));

      try {
        const res = await fetch("/api/ai/watch-quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            youtubeId: video.youtubeId,
            language: video.language,
            title: video.title,
            ...(options?.manualTranscript
              ? { manualTranscript: options.manualTranscript }
              : {}),
            uiLocale: locale,
          }),
        });
        if (
          controller.signal.aborted ||
          !mountedRef.current ||
          cloudUserIdRef.current !== targetUserId
        ) {
          return false;
        }
        if (!res.ok) {
          setQuizStatusByVideoId((prev) => ({ ...prev, [video.id]: "error" }));
          return false;
        }
        const rawData = (await res.json().catch(() => null)) as unknown;
        const data =
          rawData && typeof rawData === "object" && !Array.isArray(rawData)
            ? (rawData as {
                status?: unknown;
                reason?: unknown;
                comprehension?: unknown;
                keyPhrases?: unknown;
                levelBadge?: unknown;
              })
            : null;
        if (
          controller.signal.aborted ||
          !mountedRef.current ||
          cloudUserIdRef.current !== targetUserId
        ) {
          return false;
        }

        if (
          data?.status === "ready" &&
          Array.isArray(data.comprehension) &&
          data.comprehension.length > 0
        ) {
          const current = customVideosRef.current.find((v) => v.id === video.id);
          if (!current) {
            setQuizStatusByVideoId((prev) => ({ ...prev, [video.id]: "idle" }));
            return false;
          }
          const sanitized = sanitizeCustomWatchVideo({
            ...current,
            comprehension: data.comprehension,
            keyPhrases:
              Array.isArray(data.keyPhrases) && data.keyPhrases.length > 0
                ? data.keyPhrases
                : current.keyPhrases,
            ...(typeof data.levelBadge === "string" && data.levelBadge.trim()
              ? { levelBadge: data.levelBadge }
              : {}),
          });
          if (!sanitized?.comprehension || sanitized.comprehension.length === 0) {
            setQuizStatusByVideoId((prev) => ({ ...prev, [video.id]: "error" }));
            return false;
          }
          const saved = addCustomVideo(sanitized, targetUserId);
          if (!saved) return false;
          setQuizStatusByVideoId((prev) => ({ ...prev, [video.id]: "idle" }));
          return true;
        }

        setQuizStatusByVideoId((prev) => ({
          ...prev,
          [video.id]:
            data?.reason === "quota_exceeded"
              ? "quota_exceeded"
              : data?.status === "no_captions" && data?.reason !== "unavailable"
                ? "no_captions"
                : "error",
        }));
        return false;
      } catch {
        if (
          controller.signal.aborted ||
          !mountedRef.current ||
          cloudUserIdRef.current !== targetUserId
        ) {
          return false;
        }
        setQuizStatusByVideoId((prev) => ({ ...prev, [video.id]: "error" }));
        return false;
      } finally {
        if (quizAbortMapRef.current.get(video.id) === controller) {
          quizAbortMapRef.current.delete(video.id);
        }
      }
    },
    [addCustomVideo, locale]
  );

  const clearTranscriptLimitWarning = transcriptLimitWarning.clear;
  const resetComposer = useCallback(() => {
    setUrlInput("");
    setManualComposerLang(null);
    setPreviewMeta(null);
    setPastedTranscript("");
    clearTranscriptLimitWarning();
    setComposerError(null);
    setAddOpen(false);
  }, [clearTranscriptLimitWarning]);

  const handleSaveCustomVideo = async (options?: { skipQuiz?: boolean }) => {
    if (savingRef.current) return;
    if (duplicateVideo) {
      resetComposer();
      openVideo(duplicateVideo.id);
      return;
    }

    const youtubeId = extractYoutubeVideoId(urlInput);
    if (!youtubeId) {
      setComposerError(
        isPt
          ? "Cole um link válido do YouTube (ex. youtube.com/watch?v=... ou youtu.be/...)."
          : "Paste a valid YouTube link (e.g. youtube.com/watch?v=... or youtu.be/...)."
      );
      return;
    }

    const skipQuiz = Boolean(options?.skipQuiz);
    const targetUserId = cloudUserIdRef.current;
    savingRef.current = true;
    saveAbortRef.current?.abort();
    const controller = new AbortController();
    saveAbortRef.current = controller;
    setSavingMode(skipQuiz ? "plain" : "quiz");
    setComposerError(null);

    try {
      let resolvedTitle =
        previewMeta?.videoId === youtubeId && previewMeta.title
          ? previewMeta.title
          : "";
      let resolvedChannel =
        previewMeta?.videoId === youtubeId && previewMeta.authorName
          ? previewMeta.authorName
          : "YouTube";
      let resolvedCaptionLanguage =
        previewMeta?.videoId === youtubeId ? previewMeta.captionLanguage : null;

      if (!resolvedTitle) {
        try {
          const res = await fetch(
            `/api/watch/oembed?videoId=${encodeURIComponent(youtubeId)}`,
            { signal: controller.signal }
          );
          if (
            controller.signal.aborted ||
            !mountedRef.current ||
            cloudUserIdRef.current !== targetUserId
          ) {
            return;
          }
          if (res.ok) {
            const rawMeta = (await res.json().catch(() => null)) as unknown;
            const meta = parseWatchOembedPayload(rawMeta);
            if (
              controller.signal.aborted ||
              !mountedRef.current ||
              cloudUserIdRef.current !== targetUserId
            ) {
              return;
            }
            if (meta.title) {
              resolvedTitle = meta.title;
            }
            if (meta.authorName) {
              resolvedChannel = meta.authorName;
            }
            if (meta.captionLanguage) {
              resolvedCaptionLanguage = meta.captionLanguage;
            }
          }
        } catch {
          if (
            controller.signal.aborted ||
            !mountedRef.current ||
            cloudUserIdRef.current !== targetUserId
          ) {
            return;
          }
          // Offline or oEmbed unavailable: fall back cleanly to default title
        }
      }

      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }

      const latestDuplicate =
        customVideosRef.current.find((v) => v.youtubeId === youtubeId) ??
        CURATED_WATCH_VIDEOS.find((v) => v.youtubeId === youtubeId) ??
        null;
      if (latestDuplicate) {
        setSavingMode(null);
        resetComposer();
        openVideo(latestDuplicate.id);
        return;
      }

      const finalLanguage: Language | null =
        manualComposerLang ??
        inferWatchVideoLanguage({
          title: resolvedTitle,
          authorName: resolvedChannel === "YouTube" ? null : resolvedChannel,
          captionLanguage: resolvedCaptionLanguage,
          transcript: pastedTranscript,
        }) ??
        (langFilter !== "ALL" ? langFilter : null);

      setSavingMode(null);

      if (!finalLanguage) {
        if (activeLookupKey && !activePreviewMeta) {
          setPreviewMeta({
            lookupKey: activeLookupKey,
            videoId: youtubeId,
            title: resolvedTitle || null,
            authorName: resolvedChannel === "YouTube" ? null : resolvedChannel,
            captionLanguage: resolvedCaptionLanguage,
            captionState: aiAllowed ? "checking" : "idle",
            captionSource: null,
          });
        }
        setComposerError(
          isPt
            ? "Não deu para identificar o idioma pelo título. Escolha JP ou FR abaixo."
            : "Couldn't tell the language from the title. Pick JP or FR below."
        );
        return;
      }

      const manualTranscript = pastedTranscript.trim();
      const shouldGenerateQuiz =
        !skipQuiz &&
        aiAllowed &&
        (manualTranscript.length >= 40 || captionCheckState !== "warning");

      const created = buildCustomWatchVideo({
        language: finalLanguage,
        youtubeId,
        title: resolvedTitle,
        channel: resolvedChannel,
      });
      if (!addCustomVideo(created, targetUserId)) {
        return;
      }
      resetComposer();
      handleSelectShelfTab("unwatched");
      openVideo(created.id);

      if (shouldGenerateQuiz) {
        void triggerBackgroundQuiz(created, {
          ...(manualTranscript.length >= 40 ? { manualTranscript } : {}),
        });
      }
    } finally {
      if (saveAbortRef.current === controller) {
        saveAbortRef.current = null;
        savingRef.current = false;
        if (mountedRef.current) {
          setSavingMode(null);
        }
      }
    }
  };

  const handleDeleteCustom = (id: string) => {
    quizAbortMapRef.current.get(id)?.abort();
    quizAbortMapRef.current.delete(id);
    delete lastQuizRequestRef.current[id];
    setQuizStatusByVideoId((prev) => {
      if (!Object.hasOwn(prev, id)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    clearThread(getDeskVideoThreadKey(id), { cancelInFlight: true });
    deleteCustomVideo(id);
    closeVideo();
  };

  if (!urlSynced) {
    return (
      <div
        className="min-h-[260px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
        aria-hidden="true"
      />
    );
  }

  if (openVideoItem) {
    return (
      <WatchVideoView
        key={openVideoItem.id}
        video={openVideoItem}
        isWatched={isVideoWatched(openVideoItem.id)}
        onBack={closeVideo}
        onDeleteCustom={
          openVideoItem.origin === "custom"
            ? () => handleDeleteCustom(openVideoItem.id)
            : undefined
        }
        quizGenStatus={
          Object.hasOwn(quizStatusByVideoId, openVideoItem.id)
            ? quizStatusByVideoId[openVideoItem.id]
            : "idle"
        }
        onRetryQuiz={
          openVideoItem.origin === "custom"
            ? () => {
                const req = Object.hasOwn(lastQuizRequestRef.current, openVideoItem.id)
                  ? lastQuizRequestRef.current[openVideoItem.id]
                  : undefined;
                void triggerBackgroundQuiz(openVideoItem, {
                  manualTranscript: req?.manualTranscript,
                });
              }
            : undefined
        }
        onGenerateQuiz={
          aiAllowed && openVideoItem.origin === "custom"
            ? () => {
                void triggerBackgroundQuiz(openVideoItem);
              }
            : undefined
        }
        onGenerateFromTranscript={
          aiAllowed && openVideoItem.origin === "custom"
            ? (transcript) =>
                triggerBackgroundQuiz(openVideoItem, {
                  manualTranscript: transcript,
                })
            : undefined
        }
      />
    );
  }

  const hasManualTranscript = pastedTranscript.trim().length >= 40;
  const canOfferSkipQuiz = Boolean(
    aiAllowed &&
      parsedPreviewId &&
      !duplicateVideo &&
      (captionCheckState !== "warning" || hasManualTranscript)
  );

  const localizeLevelBadge = (
    badge: NonNullable<WatchVideoItem["levelBadge"]>
  ): string => {
    if (locale !== "pt") return badge;
    return badge
      .replace("Easy", "Leve")
      .replace("Steady", "Intermediário")
      .replace("Stretch", "Desafio");
  };

  return (
    <div className="space-y-4">
      {/* Sub-mode: Watch | Archive + Add YouTube link */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3">
          {(["unwatched", "watched"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleSelectShelfTab(tab)}
              className={`transition-colors ${
                shelfTab === tab
                  ? "font-semibold text-[var(--nook-ink)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {tab === "unwatched"
                ? t.desk.watch
                : `${t.desk.archive} (${archivedCount})`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !addOpen;
            setAddOpen(next);
            if (next) {
              setComposerError(null);
            } else {
              saveAbortRef.current?.abort();
              saveAbortRef.current = null;
              savingRef.current = false;
              setSavingMode(null);
            }
          }}
          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
            addOpen
              ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
              : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
          }`}
        >
          {addOpen
            ? t.common.close
            : isPt
              ? "+ Adicionar link do YouTube"
              : "+ Add YouTube link"}
        </button>
      </div>

      {/* Inline Add YouTube link drawer */}
      {addOpen && (
        <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
          <div className="text-xs font-semibold text-[var(--nook-ink)]">
            {isPt ? "Adicionar vídeo do YouTube" : "Add a YouTube video"}
          </div>

          <input
            type="url"
            disabled={savingCustom}
            value={urlInput}
            onChange={(e) => {
              const nextUrl = e.target.value;
              const nextId = extractYoutubeVideoId(nextUrl);
              if (nextId !== parsedPreviewId) {
                setPastedTranscript("");
                clearTranscriptLimitWarning();
                setManualComposerLang(null);
              }
              setUrlInput(nextUrl);
              if (composerError) setComposerError(null);
            }}
            placeholder={
              isPt
                ? "https://www.youtube.com/watch?v=... ou https://youtu.be/..."
                : "https://www.youtube.com/watch?v=... or https://youtu.be/..."
            }
            className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none disabled:opacity-60"
          />

          {/* Auto-fetched thumbnail and title (no manual Title field) */}
          {parsedPreviewId && (
            <div className="flex items-center gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getYoutubeThumbnailUrl(parsedPreviewId)}
                alt=""
                className="h-14 w-24 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                <div className="truncate font-medium text-[var(--nook-ink)]">
                  {duplicateVideo
                    ? duplicateVideo.title
                    : activePreviewMeta?.title
                      ? activePreviewMeta.title
                      : loadingPreview
                        ? isPt
                          ? "Buscando título do vídeo..."
                          : "Fetching video title..."
                        : isPt
                          ? "Vídeo pronto para salvar"
                          : "Video ready to save"}
                </div>
                <div className="truncate text-[var(--nook-ink-muted)]">
                  {duplicateVideo
                    ? duplicateVideo.channel
                    : activePreviewMeta?.authorName
                      ? activePreviewMeta.authorName
                      : `youtube.com/watch?v=${parsedPreviewId}`}
                </div>
              </div>
              {!duplicateVideo && !loadingPreview && resolvedComposerLang && (
                <button
                  type="button"
                  onClick={() =>
                    setManualComposerLang(
                      resolvedComposerLang === "JP" ? "FR" : "JP"
                    )
                  }
                  title={
                    isPt
                      ? "Idioma detectado. Toque para trocar."
                      : "Detected language. Tap to switch."
                  }
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    langFilter !== "ALL" && resolvedComposerLang !== langFilter
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                      : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                  }`}
                >
                  {resolvedComposerLang}
                </button>
              )}
            </div>
          )}

          {/* Only ask JP vs FR if the title and channel give no clear language signal */}
          {needsLanguagePick && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs">
              <span className="text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Idioma do vídeo"
                  : "Video language"}
              </span>
              <div className="inline-flex items-center gap-1.5">
                {(["JP", "FR"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => {
                      setManualComposerLang(l);
                      if (composerError) setComposerError(null);
                    }}
                    className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Duplicate detection notice */}
          {duplicateVideo && (
            <div className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs">
              <div className="font-medium text-[var(--nook-accent)]">
                {isPt ? "Já está na sua estante" : "Already on your shelf"}
              </div>
              <p className="mt-0.5 leading-relaxed text-[var(--nook-ink-muted)]">
                {isVideoWatched(duplicateVideo.id)
                  ? isPt
                    ? `Este vídeo já está em ${t.desk.archive}.`
                    : `This video is already in ${t.desk.archive}.`
                  : isPt
                    ? "Este vídeo já está em Vídeos."
                    : "This video is already in Watch."}
              </p>
            </div>
          )}

          {/* Pre-save caption status / warning (AI invite-only) */}
          {aiAllowed && parsedPreviewId && !duplicateVideo && (
            <>
              {captionCheckState === "checking" && (
                <div className="flex items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                  <span
                    className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[var(--nook-accent)]"
                    aria-hidden="true"
                  />
                  <span>
                    {isPt
                      ? "Verificando legendas para gerar o quiz..."
                      : "Checking captions for quiz generation..."}
                  </span>
                </div>
              )}

              {captionCheckState === "ready" && (
                <div className="flex items-center gap-2 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-accent)]">
                  <span className="font-semibold" aria-hidden="true">
                    ✓
                  </span>
                  <span>
                    {activePreviewMeta?.captionSource === "supadata"
                      ? isPt
                        ? "Transcrição automática pronta. Ao salvar, o nook busca as legendas e gera 3 perguntas e expressões-chave enquanto você assiste."
                        : "Auto-transcript ready. On save, nook fetches captions automatically and generates 3 questions and key phrases while you watch."
                      : isPt
                        ? "Legendas encontradas. Vamos gerar 3 perguntas de compreensão enquanto você assiste."
                        : "Captions found. 3 comprehension questions will generate while you watch."}
                  </span>
                </div>
              )}

              {captionCheckState === "warning" && (
                <div
                  className={`space-y-2.5 rounded-xl border px-3.5 py-3 text-xs ${
                    hasManualTranscript
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                      : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div
                        className={`font-medium ${
                          hasManualTranscript
                            ? "text-[var(--nook-accent)]"
                            : "text-[var(--nook-warn)]"
                        }`}
                      >
                        {hasManualTranscript
                          ? isPt
                            ? "✓ Transcrição adicionada. O quiz será gerado enquanto você assiste."
                            : "✓ Transcript added. Quiz will generate while you watch."
                          : isPt
                            ? "Sem legendas automáticas disponíveis"
                            : "No captions available automatically"}
                      </div>
                      <p className="leading-relaxed text-[var(--nook-ink-muted)]">
                        {hasManualTranscript
                          ? isPt
                            ? "A transcrição que você colou será usada para gerar 3 perguntas sobre o vídeo."
                            : "Your pasted transcript will be used to generate 3 verified questions."
                          : isPt
                            ? "Salve sem quiz ou cole a transcrição do YouTube abaixo para gerar 3 perguntas."
                            : "Save without a quiz, or paste the YouTube transcript below for 3 verified questions."}
                      </p>
                    </div>
                    {pastedTranscript.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPastedTranscript("");
                          transcriptLimitWarning.clear();
                        }}
                        className="shrink-0 font-medium text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
                      >
                        {isPt ? "Limpar" : "Clear"}
                      </button>
                    )}
                  </div>

                  <textarea
                    rows={3}
                    maxLength={AI_INPUT_LIMITS.watchRawTranscriptChars}
                    value={pastedTranscript}
                    onChange={(e) => {
                      const next = e.target.value.slice(
                        0,
                        AI_INPUT_LIMITS.watchRawTranscriptChars
                      );
                      setPastedTranscript(next);
                      transcriptLimitWarning.notifyValueLength(next.length);
                    }}
                    onPaste={transcriptLimitWarning.handlePaste}
                    onKeyDown={transcriptLimitWarning.handleKeyDown}
                    placeholder={
                      isPt
                        ? "Opcional: cole a transcrição do YouTube aqui (no YouTube, clique em ...mais e depois em Mostrar transcrição)"
                        : "Optional: paste YouTube transcript here (On YouTube: ...more, then Show transcript)"
                    }
                    className="w-full resize-y rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-2.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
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
                </div>
              )}
            </>
          )}

          {composerError && (() => {
            const isOfflineNotice = isOfflineOrNetworkMessage(composerError);
            return (
              <div
                className={
                  isOfflineNotice
                    ? "flex items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]"
                    : "rounded-xl border border-[var(--nook-danger-border)] bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]"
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
                <span>{composerError}</span>
              </div>
            );
          })()}

          <div className="flex flex-wrap items-center justify-end gap-2.5 text-xs">
            {canOfferSkipQuiz && (
              <button
                type="button"
                disabled={!urlInput.trim() || savingCustom || needsLanguagePick || (loadingPreview && !duplicateVideo)}
                onClick={() => void handleSaveCustomVideo({ skipQuiz: true })}
                className="shrink-0 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)] disabled:opacity-40"
              >
                {savingMode === "plain"
                  ? isPt
                    ? "Salvando..."
                    : "Saving..."
                  : isPt
                    ? "Salvar sem quiz"
                    : "Save without quiz"}
              </button>
            )}
            <button
              type="button"
              disabled={!urlInput.trim() || savingCustom || needsLanguagePick || (loadingPreview && !duplicateVideo)}
              onClick={() => void handleSaveCustomVideo()}
              className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {duplicateVideo
                ? isPt
                  ? "Abrir vídeo existente"
                  : "Open existing video"
                : savingMode === "quiz"
                  ? isPt
                    ? "Salvando..."
                    : "Saving..."
                  : aiAllowed && captionCheckState === "ready"
                    ? isPt
                      ? "Salvar e gerar quiz"
                      : "Save and generate quiz"
                    : aiAllowed && captionCheckState === "warning"
                      ? hasManualTranscript
                        ? isPt
                          ? "Salvar e gerar quiz"
                          : "Save and generate quiz"
                        : isPt
                          ? "Salvar sem quiz"
                          : "Save without quiz"
                      : isPt
                        ? "Salvar e assistir"
                        : "Save and watch"}
            </button>
          </div>
        </div>
      )}

      {/* Video grid or calm empty state */}
      {visibleVideos.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
          {shelfTab === "watched"
            ? isPt
              ? "Vídeos que você marcar como assistidos ficam guardados aqui."
              : "Videos you finish will rest quietly here."
            : totalForLang === 0 && langFilter === "JP"
              ? isPt
                ? "Ainda não há vídeos selecionados de japonês aqui. Você já pode colar qualquer link do YouTube em “+ Adicionar link do YouTube”."
                : "No curated Japanese videos here yet. You can paste any YouTube link with “+ Add YouTube link” right away."
              : isPt
                ? `Você já assistiu a todos os vídeos desta estante. Reveja qualquer vídeo em ${t.desk.archive} ou adicione um novo link do YouTube.`
                : `You’ve watched everything on this shelf. Revisit any favorite under ${t.desk.archive} or add a new YouTube link.`}
        </div>
      ) : (
        <div className="space-y-4">
          {inProgressEntries.length > 0 && (
            <div className="space-y-2">
              <div className="px-0.5 text-xs font-medium text-[var(--nook-accent)]">
                {isPt ? "Continuar assistindo" : "Continue watching"}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {inProgressEntries.map(({ video, progress }) => {
                  const watched = isVideoWatched(video.id);
                  const isPinned = pinnedWatchOrder.has(video.id);
                  const subtitle = isPt
                    ? video.portugueseTitle ?? video.englishTitle
                    : video.englishTitle;
                  const showSubtitle =
                    Boolean(subtitle) &&
                    subtitle.trim().toLowerCase() !== video.title.trim().toLowerCase() &&
                    subtitle.trim().toLowerCase() !== video.channel.trim().toLowerCase();
                  const totalLabel = progress.durationSec
                    ? formatSubtitleTimestamp(progress.durationSec)
                    : video.durationLabel;
                  return (
                    <div
                      key={video.id}
                      className="group relative overflow-hidden rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] transition-colors hover:bg-[var(--nook-surface-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => openVideo(video.id)}
                        className="block w-full text-left"
                      >
                        <div className="relative aspect-video w-full overflow-hidden bg-[var(--nook-bg)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getYoutubeThumbnailUrl(video.youtubeId)}
                            alt={video.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <div
                            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25"
                            aria-hidden="true"
                          >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white shadow-sm backdrop-blur-[2px] transition-transform group-hover:scale-105">
                              <svg
                                className="ml-0.5 h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <polygon points="6 4 20 12 6 20 6 4" />
                              </svg>
                            </span>
                          </div>
                          <span className="pointer-events-none absolute bottom-2.5 right-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-white tabular-nums">
                            <span className="text-[#9AD1B0]">
                              {formatSubtitleTimestamp(progress.timeSec)}
                            </span>
                            {totalLabel ? ` / ${totalLabel}` : ""}
                          </span>
                          {progress.pct !== null && (
                            <div
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-black/60"
                              aria-hidden="true"
                            >
                              <div
                                className="h-full bg-[var(--nook-accent)]"
                                style={{ width: `${progress.pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="space-y-1 p-3.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-medium text-[var(--nook-accent)]">
                              {langFilter === "ALL" ? `${video.language} / ` : ""}
                              {video.channel}
                            </span>
                            {progress.pct !== null ? (
                              <span className="shrink-0 font-medium tabular-nums text-[var(--nook-accent)]">
                                {progress.pct}%
                              </span>
                            ) : (
                              <span className="shrink-0 text-[var(--nook-ink-muted)]">
                                {watched
                                  ? isPt
                                    ? "Assistido ✓"
                                    : "Watched ✓"
                                  : video.levelBadge
                                    ? localizeLevelBadge(video.levelBadge)
                                    : isPt
                                      ? "Seu link"
                                      : "Your link"}
                              </span>
                            )}
                          </div>
                          <div className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--nook-ink)]">
                            {video.title}
                          </div>
                          {showSubtitle && (
                            <div className="truncate text-xs text-[var(--nook-ink-muted)]">
                              {subtitle}
                            </div>
                          )}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePinnedDeskItem("watch", video.id)}
                        aria-pressed={isPinned}
                        aria-label={
                          isPinned
                            ? isPt
                              ? `Desafixar ${video.title}`
                              : `Unpin ${video.title}`
                            : isPt
                              ? `Fixar ${video.title} no topo`
                              : `Pin ${video.title} to top`
                        }
                        title={
                          isPinned
                            ? isPt
                              ? "Desafixar"
                              : "Unpin"
                            : isPt
                              ? "Fixar no topo"
                              : "Pin to top"
                        }
                        className={`absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
                          isPinned
                            ? "bg-[var(--nook-accent)] text-white shadow-sm ring-1 ring-white/25"
                            : "bg-black/55 text-white/85 hover:bg-black/75 hover:text-white"
                        }`}
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill={isPinned ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 17v5" />
                          <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {pinnedVideos.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 px-0.5 text-xs font-medium text-[var(--nook-accent)]">
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 17v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                </svg>
                <span>{isPt ? "Fixados" : "Pinned"}</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {pinnedVideos.map((video) => {
                  const subtitle = isPt
                    ? video.portugueseTitle ?? video.englishTitle
                    : video.englishTitle;
                  const showSubtitle =
                    Boolean(subtitle) &&
                    subtitle.trim().toLowerCase() !== video.title.trim().toLowerCase() &&
                    subtitle.trim().toLowerCase() !== video.channel.trim().toLowerCase();
                  return (
                    <div
                      key={video.id}
                      className="group relative overflow-hidden rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] transition-colors hover:bg-[var(--nook-surface-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => openVideo(video.id)}
                        className="block w-full text-left"
                      >
                        <div className="relative aspect-video w-full overflow-hidden bg-[var(--nook-bg)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getYoutubeThumbnailUrl(video.youtubeId)}
                            alt={video.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <div
                            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25"
                            aria-hidden="true"
                          >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white shadow-sm backdrop-blur-[2px] transition-transform group-hover:scale-105">
                              <svg
                                className="ml-0.5 h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <polygon points="6 4 20 12 6 20 6 4" />
                              </svg>
                            </span>
                          </div>
                          {video.durationLabel && (
                            <span className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white">
                              {video.durationLabel}
                            </span>
                          )}
                        </div>
                        <div className="space-y-1 p-3.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-medium text-[var(--nook-accent)]">
                              {langFilter === "ALL" ? `${video.language} / ` : ""}
                              {video.channel}
                            </span>
                            <span className="shrink-0 text-[var(--nook-ink-muted)]">
                              {video.levelBadge
                                ? localizeLevelBadge(video.levelBadge)
                                : isPt
                                  ? "Seu link"
                                  : "Your link"}
                            </span>
                          </div>
                          <div className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--nook-ink)]">
                            {video.title}
                          </div>
                          {showSubtitle && (
                            <div className="truncate text-xs text-[var(--nook-ink-muted)]">
                              {subtitle}
                            </div>
                          )}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePinnedDeskItem("watch", video.id)}
                        aria-pressed={true}
                        aria-label={isPt ? `Desafixar ${video.title}` : `Unpin ${video.title}`}
                        title={isPt ? "Desafixar" : "Unpin"}
                        className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--nook-accent)] text-white shadow-sm ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:opacity-90"
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 17v5" />
                          <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {libraryVideos.length > 0 && (
            <div className="space-y-2">
              {(inProgressEntries.length > 0 || pinnedVideos.length > 0) && (
                <div className="px-0.5 text-xs font-medium text-[var(--nook-ink-muted)]">
                  {isPt ? "Biblioteca" : "Library"}
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {libraryVideos.map((video) => {
                  const watched = isVideoWatched(video.id);
                  const subtitle = isPt
                    ? video.portugueseTitle ?? video.englishTitle
                    : video.englishTitle;
                  const showSubtitle =
                    Boolean(subtitle) &&
                    subtitle.trim().toLowerCase() !== video.title.trim().toLowerCase() &&
                    subtitle.trim().toLowerCase() !== video.channel.trim().toLowerCase();
                  return (
                    <div
                      key={video.id}
                      className="group relative overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => openVideo(video.id)}
                        className="block w-full text-left"
                      >
                        <div className="relative aspect-video w-full overflow-hidden bg-[var(--nook-bg)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getYoutubeThumbnailUrl(video.youtubeId)}
                            alt={video.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <div
                            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25"
                            aria-hidden="true"
                          >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white shadow-sm backdrop-blur-[2px] transition-transform group-hover:scale-105">
                              <svg
                                className="ml-0.5 h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <polygon points="6 4 20 12 6 20 6 4" />
                              </svg>
                            </span>
                          </div>
                          {video.durationLabel && (
                            <span className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white">
                              {video.durationLabel}
                            </span>
                          )}
                        </div>
                        <div className="space-y-1 p-3.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-medium text-[var(--nook-accent)]">
                              {langFilter === "ALL" ? `${video.language} / ` : ""}
                              {video.channel}
                            </span>
                            <span className="shrink-0 text-[var(--nook-ink-muted)]">
                              {watched
                                ? isPt
                                  ? "Assistido ✓"
                                  : "Watched ✓"
                                : video.levelBadge
                                  ? localizeLevelBadge(video.levelBadge)
                                  : isPt
                                    ? "Seu link"
                                    : "Your link"}
                            </span>
                          </div>
                          <div className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--nook-ink)]">
                            {video.title}
                          </div>
                          {showSubtitle && (
                            <div className="truncate text-xs text-[var(--nook-ink-muted)]">
                              {subtitle}
                            </div>
                          )}
                        </div>
                      </button>
                      {shelfTab === "unwatched" && (
                        <button
                          type="button"
                          onClick={() => togglePinnedDeskItem("watch", video.id)}
                          aria-pressed={false}
                          aria-label={
                            isPt
                              ? `Fixar ${video.title} no topo`
                              : `Pin ${video.title} to top`
                          }
                          title={isPt ? "Fixar no topo" : "Pin to top"}
                          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white/85 backdrop-blur-sm transition-colors hover:bg-black/75 hover:text-white"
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
                            <path d="M12 17v5" />
                            <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                          </svg>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
