"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import {
  CURATED_WATCH_VIDEOS,
  type WatchVideoItem,
} from "@/data/watch-videos";
import { useMessages } from "@/i18n/useMessages";
import {
  getDeskTabThreadKey,
  getDeskVideoThreadKey,
} from "@/lib/ask-threads";
import {
  buildCustomWatchVideo,
  extractYoutubeVideoId,
  getYoutubeThumbnailUrl,
  toWatchCompletedId,
} from "@/lib/custom-videos";
import type { Language } from "@/types/nook";
import { WatchVideoView } from "./WatchVideoView";

export function WatchShelfPanel() {
  const {
    langFilter,
    readingProgress,
    customVideos,
    addCustomVideo,
    deleteCustomVideo,
  } = useNook();
  const { setPageContext, clearThread } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [shelfTab, setShelfTab] = useState<"unwatched" | "watched">("unwatched");
  const [openVideoId, setOpenVideoId] = useState<string | null>(null);
  const pushedVideoRef = useRef(false);

  // Add YouTube link inline drawer
  const [addOpen, setAddOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [composerLang, setComposerLang] = useState<Language>(
    langFilter === "JP" ? "JP" : "FR"
  );
  const [savingCustom, setSavingCustom] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);

  const activeComposerLang: Language =
    langFilter === "ALL" ? composerLang : langFilter;

  const parsedPreviewId = useMemo(
    () => extractYoutubeVideoId(urlInput),
    [urlInput]
  );

  // Sync open video with URL ?video=<id> so mobile back / swipe-back closes the player cleanly
  useEffect(() => {
    const syncFromUrl = () => {
      const vid = new URLSearchParams(window.location.search).get("video");
      setOpenVideoId(vid);
      if (!vid) {
        pushedVideoRef.current = false;
      }
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const openVideo = useCallback((id: string) => {
    setOpenVideoId(id);
    window.scrollTo(0, 0);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "watch");
      url.searchParams.set("video", id);
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
      pushedVideoRef.current = true;
    } catch {
      // Ignore history API errors
    }
  }, []);

  useEffect(() => {
    if (!openVideoId) return;
    window.scrollTo(0, 0);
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
        window.history.replaceState(null, "", `${url.pathname}${url.search}`);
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

  const watchedSet = useMemo(
    () => new Set(readingProgress.completedIds),
    [readingProgress.completedIds]
  );

  const isVideoWatched = useCallback(
    (videoId: string) => watchedSet.has(toWatchCompletedId(videoId)),
    [watchedSet]
  );

  const openVideoItem = useMemo(
    () =>
      openVideoId
        ? allVideos.find((v) => v.id === openVideoId) ?? null
        : null,
    [allVideos, openVideoId]
  );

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

  const totalForLang = useMemo(
    () =>
      allVideos.filter((v) => langFilter === "ALL" || v.language === langFilter)
        .length,
    [allVideos, langFilter]
  );

  const handleSaveCustomVideo = async () => {
    const youtubeId = extractYoutubeVideoId(urlInput);
    if (!youtubeId) {
      setComposerError(
        isPt
          ? "Cole um link válido do YouTube (ex. youtube.com/watch?v=... ou youtu.be/...)."
          : "Paste a valid YouTube link (e.g. youtube.com/watch?v=... or youtu.be/...)."
      );
      return;
    }

    setSavingCustom(true);
    setComposerError(null);

    let resolvedTitle = titleInput.trim();
    let resolvedChannel = "YouTube";

    try {
      const res = await fetch(
        `/api/watch/oembed?videoId=${encodeURIComponent(youtubeId)}`
      );
      if (res.ok) {
        const meta = (await res.json()) as {
          title?: string | null;
          authorName?: string | null;
        };
        if (!resolvedTitle && meta.title) {
          resolvedTitle = meta.title;
        }
        if (meta.authorName) {
          resolvedChannel = meta.authorName;
        }
      }
    } catch {
      // Offline or oEmbed unavailable: fall back cleanly to manual/default title
    } finally {
      setSavingCustom(false);
    }

    const created = buildCustomWatchVideo({
      language: activeComposerLang,
      youtubeId,
      title: resolvedTitle,
      channel: resolvedChannel,
    });
    addCustomVideo(created);
    setUrlInput("");
    setTitleInput("");
    setComposerError(null);
    setAddOpen(false);
    setShelfTab("unwatched");
    openVideo(created.id);
  };

  const handleDeleteCustom = (id: string) => {
    clearThread(getDeskVideoThreadKey(id));
    deleteCustomVideo(id);
    closeVideo();
  };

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
      />
    );
  }

  const localizeLevelBadge = (
    badge: NonNullable<WatchVideoItem["levelBadge"]>
  ): string => {
    if (locale !== "pt") return badge;
    return badge
      .replace("Easy", "Leve")
      .replace("Steady", "Fluente")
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
              onClick={() => setShelfTab(tab)}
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
            setAddOpen((v) => !v);
            setComposerError(null);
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
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--nook-ink)]">
              {isPt ? "Adicionar vídeo do YouTube" : "Add a YouTube video"}
            </span>

            {langFilter === "ALL" && (
              <div className="inline-flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] p-0.5 text-xs font-medium">
                {(["JP", "FR"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setComposerLang(l)}
                    className={`rounded-md px-2 py-0.5 transition-colors ${
                      activeComposerLang === l
                        ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
          </div>

          <input
            type="url"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (composerError) setComposerError(null);
            }}
            placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
            className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />

          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder={
              isPt
                ? "Título (opcional, preenchido automaticamente pelo YouTube)..."
                : "Title (optional, auto-filled from YouTube)..."
            }
            className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
          />

          {parsedPreviewId && (
            <div className="flex items-center gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getYoutubeThumbnailUrl(parsedPreviewId)}
                alt=""
                className="h-14 w-24 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 text-xs text-[var(--nook-ink-muted)]">
                <div className="font-medium text-[var(--nook-ink)]">
                  {titleInput.trim() ||
                    (isPt
                      ? "Prévia pronta para salvar"
                      : "Thumbnail ready to save")}
                </div>
                <div className="truncate font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                  youtube.com/watch?v={parsedPreviewId}
                </div>
              </div>
            </div>
          )}

          {composerError && (
            <div className="rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]">
              {composerError}
            </div>
          )}

          <div className="flex justify-end text-xs">
            <button
              type="button"
              disabled={!urlInput.trim() || savingCustom}
              onClick={() => void handleSaveCustomVideo()}
              className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
            >
              {savingCustom
                ? isPt
                  ? "Salvando..."
                  : "Saving..."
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
                ? "Você já assistiu tudo desta estante. Reveja qualquer vídeo em Arquivo ou adicione um novo link do YouTube."
                : "You’ve watched everything on this shelf. Revisit any favorite under Archive or add a new YouTube link."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleVideos.map((video) => {
            const watched = isVideoWatched(video.id);
            const subtitle = isPt
              ? video.portugueseTitle ?? video.englishTitle
              : video.englishTitle;
            const showSubtitle =
              Boolean(subtitle) &&
              subtitle.trim().toLowerCase() !== video.title.trim().toLowerCase() &&
              subtitle.trim().toLowerCase() !== video.channel.trim().toLowerCase();

            return (
              <button
                key={video.id}
                type="button"
                onClick={() => openVideo(video.id)}
                className="group overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] text-left transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
              >
                {/* 16:9 YouTube thumbnail */}
                <div className="relative aspect-video w-full overflow-hidden bg-[var(--nook-bg)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getYoutubeThumbnailUrl(video.youtubeId)}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />

                  {/* Subtle center play badge */}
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

                  {/* Quiet duration pill */}
                  {video.durationLabel && (
                    <span className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white">
                      {video.durationLabel}
                    </span>
                  )}
                </div>

                {/* Card metadata */}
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
            );
          })}
        </div>
      )}
    </div>
  );
}
