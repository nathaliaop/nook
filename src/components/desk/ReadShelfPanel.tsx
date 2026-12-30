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
import { AiInviteNotice } from "@/components/essays/AiInviteNotice";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import {
  getCachedGradedReadings,
  loadGradedReadings,
} from "@/data/graded-reading-loader";
import { TADOKU_BOOKS } from "@/data/tadoku-books";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import {
  areGradedReadingPtOverlaysLoaded,
  getGradedReadingPtOverlay,
  loadGradedReadingPtOverlays,
} from "@/i18n/localize";
import { useMessages } from "@/i18n/useMessages";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { getDeskStoryThreadKey, getDeskTabThreadKey } from "@/lib/ask-threads";
import { RubyText } from "@/components/study/RubyText";
import {
  detectArticleLanguage,
  type ExtractedArticleLanguage,
} from "@/lib/article-extract";
import { isOfflineOrNetworkMessage, localizeClientError } from "@/lib/audio/recorder";
import {
  buildPastedReadingItem,
  localizeReadingSubtitle,
  sanitizeCustomReadingItem,
} from "@/lib/custom-readings";
import { inferWatchVideoLanguage } from "@/lib/custom-videos";
import { summarizeUnlockedCurriculum } from "@/lib/furigana";
import {
  getReadingSourceBadgeClass,
  getReadingSourceKind,
  getReadingSourceLabel,
  reconcileExtractedSourceOnBodyChange,
  shouldPromptReadingTranslation,
  type ExtractedReadingSourceState,
} from "@/lib/reading-source";
import { DESK_CLOSE_ITEM_EVENT, saveLastDeskPath } from "@/lib/session-nav";
import type { Language } from "@/types/nook";
import { GradedReaderView } from "./GradedReaderView";
import { TadokuBookView } from "./TadokuBookView";

const STORY_GENRES = [
  { id: "cozy mystery", en: "Cozy mystery", pt: "Mistério leve" },
  { id: "fantasy and gentle sci-fi", en: "Fantasy and Sci-fi", pt: "Fantasia e ficção científica" },
  { id: "slice of life", en: "Slice of life", pt: "Cotidiano" },
  { id: "culture, tech, and AI essay", en: "Culture and Tech", pt: "Cultura e tecnologia" },
] as const;

export function ReadShelfPanel() {
  const {
    state,
    units,
    langFilter,
    weakSpots,
    readingProgress,
    customReadings,
    addCustomReading,
    deleteCustomReading,
    togglePinnedDeskItem,
    aiAllowed,
    isAdmin,
    aiStatusLoaded,
    cloudUser,
  } = useNook();
  const canAccessTadoku = aiAllowed || isAdmin;
  const { setPageContext, clearThread } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const cloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  useEffect(() => {
    cloudUserIdRef.current = cloudUser?.id ?? null;
  }, [cloudUser?.id]);

  const [shelfTab, setShelfTab] = useState<"unread" | "read">("unread");
  const [openReadingId, setOpenReadingId] = useState<string | null>(null);
  const [openedCustomReading, setOpenedCustomReading] =
    useState<GradedReadingItem | null>(null);
  const [urlSynced, setUrlSynced] = useState(false);
  const pushedStoryRef = useRef(false);
  const shelfScrollYRef = useRef<number | null>(null);
  const wasOpenReadingRef = useRef(false);
  const [builtInReadings, setBuiltInReadings] = useState<GradedReadingItem[]>(
    () => getCachedGradedReadings() ?? []
  );
  const [builtInReadingsSettled, setBuiltInReadingsSettled] = useState(
    () => getCachedGradedReadings() !== null
  );
  const [ptReadingReady, setPtReadingReady] = useState(() =>
    areGradedReadingPtOverlaysLoaded()
  );

  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const [openChapterParam, setOpenChapterParam] = useState<number | null>(null);

  // Sync open story (?story=<id>&chapter=<n>) and shelf tab (?view=read) with URL so refresh and back work cleanly
  useEffect(() => {
    let cancelled = false;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const storyId = params.get("story");
      const rawChapter = params.get("chapter");
      const parsedChapter = rawChapter ? Number(rawChapter) : NaN;
      setOpenReadingId(storyId);
      setOpenChapterParam(
        storyId && Number.isInteger(parsedChapter) && parsedChapter >= 1 ? parsedChapter : null
      );
      if (!storyId) {
        pushedStoryRef.current = false;
        setOpenedCustomReading(null);
      }
      const view = params.get("view");
      setShelfTab(view === "read" ? "read" : "unread");
      setUrlSynced(true);
    };
    const onDeskCloseItem = () => {
      pushedStoryRef.current = false;
      setOpenedCustomReading(null);
      setOpenReadingId(null);
      setOpenChapterParam(null);
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete("story");
        url.searchParams.delete("chapter");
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

  const handleSelectShelfTab = useCallback((nextTab: "unread" | "read") => {
    shelfScrollYRef.current = null;
    setShelfTab(nextTab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "read");
      if (nextTab === "read") {
        url.searchParams.set("view", nextTab);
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

  const openStory = useCallback((id: string, fallbackItem?: GradedReadingItem) => {
    if (!wasOpenReadingRef.current && typeof window !== "undefined") {
      shelfScrollYRef.current = window.scrollY;
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "read");
      url.searchParams.set("story", id);
      url.searchParams.delete("chapter");
      const nextUrl = `${url.pathname}${url.search}`;
      window.history.pushState(null, "", nextUrl);
      saveLastDeskPath(nextUrl);
      pushedStoryRef.current = true;
    } catch {
      // Ignore history API errors
    }
    if (fallbackItem) {
      setOpenedCustomReading(fallbackItem);
    }
    setOpenChapterParam(null);
    setOpenReadingId(id);
  }, []);

  useLayoutEffect(() => {
    if (openReadingId) {
      wasOpenReadingRef.current = true;
      window.scrollTo(0, 0);
      return;
    }
    if (!wasOpenReadingRef.current) return;
    wasOpenReadingRef.current = false;
    const savedY = shelfScrollYRef.current;
    shelfScrollYRef.current = null;
    const targetY = savedY !== null && savedY > 0 ? savedY : 0;
    window.scrollTo(0, targetY);
    const rafId = window.requestAnimationFrame(() => {
      window.scrollTo(0, targetY);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [openReadingId]);

  const closeStory = useCallback(() => {
    try {
      const hasStoryParam = new URLSearchParams(window.location.search).has("story");
      if (pushedStoryRef.current && hasStoryParam) {
        pushedStoryRef.current = false;
        window.history.back();
        return;
      }
      if (hasStoryParam) {
        const url = new URL(window.location.href);
        url.searchParams.delete("story");
        url.searchParams.delete("chapter");
        const nextUrl = `${url.pathname}${url.search}`;
        window.history.replaceState(null, "", nextUrl);
        saveLastDeskPath(nextUrl);
      }
    } catch {
      // Ignore history API errors
    }
    pushedStoryRef.current = false;
    setOpenedCustomReading(null);
    setOpenChapterParam(null);
    setOpenReadingId(null);
  }, []);

  // Add-text inline drawer (Paste text offline OR AI generate for my level)
  const [addOpen, setAddOpen] = useState(false);
  const [addMode, setAddMode] = useState<"paste" | "generate">("paste");
  const [composerLang, setComposerLang] = useState<Language>(
    langFilter === "FR" ? "FR" : "JP"
  );
  const [manualPasteLang, setManualPasteLang] = useState<Language | null>(null);
  const [articleUrl, setArticleUrl] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [extractedSource, setExtractedSource] = useState<ExtractedReadingSourceState | null>(null);
  const [bypassTranslationPrompt, setBypassTranslationPrompt] = useState(false);
  const replaceOnNextChangeRef = useRef(false);
  const [translatingTo, setTranslatingTo] = useState<Language | null>(null);
  const [translatedPreview, setTranslatedPreview] = useState<{
    targetLanguage: Language;
    sourceBody: string;
    title: string;
    titleRuby?: string;
    blurb: string;
    paragraphs: Array<{ text: string; english: string }>;
  } | null>(null);
  const [pasteBody, setPasteBody] = useState("");
  const [genGenre, setGenGenre] = useState<string>(STORY_GENRES[0].id);
  const [genTopic, setGenTopic] = useState("");
  const topicLimitWarning = useInputLimitWarning(AI_INPUT_LIMITS.readingTopicChars);
  const [generating, setGenerating] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (builtInReadings.length === 0) {
      void loadGradedReadings()
        .then((items) => {
          if (!cancelled) setBuiltInReadings(items);
        })
        .catch(() => {
          // Ignore chunk load failure when offline
        })
        .finally(() => {
          if (!cancelled) setBuiltInReadingsSettled(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [builtInReadings.length]);

  useEffect(() => {
    if (locale !== "pt" || ptReadingReady) return;
    let cancelled = false;
    void loadGradedReadingPtOverlays()
      .then(() => {
        if (!cancelled) setPtReadingReady(true);
      })
      .catch(() => {
        if (!cancelled) setPtReadingReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [locale, ptReadingReady]);

  const activeComposerLang: Language =
    langFilter === "ALL" ? composerLang : langFilter;

  const hasPasteInput = pasteBody.trim().length > 0;

  const inferredPasteLang = useMemo<Language | null>(
    () =>
      inferWatchVideoLanguage({
        title: extractedSource?.title ?? "",
        transcript: pasteBody,
      }),
    [extractedSource?.title, pasteBody]
  );

  const pastedArticleLang = useMemo<ExtractedArticleLanguage | null>(() => {
    if (extractedSource) return extractedSource.detectedLanguage;
    const trimmed = pasteBody.trim();
    if (trimmed.length < 20) return null;
    return detectArticleLanguage(trimmed);
  }, [extractedSource, pasteBody]);

  const needsTranslationPrompt = shouldPromptReadingTranslation({
    hasTranslatedPreview: Boolean(translatedPreview),
    bypassTranslationPrompt,
    pasteBody,
    extractedSource,
    pastedArticleLang,
  });

  const resolvedPasteLang: Language | null =
    manualPasteLang ??
    inferredPasteLang ??
    (langFilter !== "ALL" && !needsTranslationPrompt ? langFilter : null);

  const needsPasteLangPick = Boolean(
    !needsTranslationPrompt &&
      pasteBody.trim().length > 0 &&
      resolvedPasteLang === null
  );

  const allReadings = useMemo(
    () => [...customReadings, ...builtInReadings],
    [customReadings, builtInReadings]
  );

  const completedSet = useMemo(
    () => new Set(readingProgress.completedIds),
    [readingProgress.completedIds]
  );

  const openReading = useMemo(() => {
    if (!openReadingId) return null;
    const fromShelf = allReadings.find((r) => r.id === openReadingId);
    if (fromShelf) return fromShelf;
    if (openedCustomReading && openedCustomReading.id === openReadingId) {
      return openedCustomReading;
    }
    return null;
  }, [allReadings, openReadingId, openedCustomReading]);

  const openTadokuBook = useMemo(
    () =>
      canAccessTadoku && openReadingId
        ? TADOKU_BOOKS.find((b) => b.id === openReadingId) ?? null
        : null,
    [canAccessTadoku, openReadingId]
  );

  const openReadingIdRef = useRef<string | null>(openReadingId);
  const langFilterRef = useRef(langFilter);
  useEffect(() => {
    openReadingIdRef.current = openReadingId;
    langFilterRef.current = langFilter;
  }, [langFilter, openReadingId]);

  useEffect(() => {
    dispatchDeskActivity(openReading || openTadokuBook ? "read" : null);
    return () => dispatchDeskActivity(null);
  }, [openReading, openTadokuBook]);

  // When browsing the Read shelf (no open story yet), register the Read shelf Ask context.
  // Once a story or Tadoku book opens, its reader view owns the story-scoped Ask context instead.
  useEffect(() => {
    if (openReading || openTadokuBook) return;
    setPageContext({
      label: `${t.nav.desk}: ${t.desk.read}`,
      threadKey: openReadingId
        ? getDeskStoryThreadKey(openReadingId)
        : getDeskTabThreadKey("read"),
      contextText: `Desk -> Graded Reading (${langFilter}). Learner is browsing graded stories or chapters.`,
      language: langFilter,
      quickPrompts: isPt
        ? ["Explique uma expressão do texto", "Qual a diferença entre essas duas palavras?", "Dê um exemplo parecido"]
        : ["Explain a phrase from this story", "Compare two expressions", "Give a similar example"],
    });
    return () => setPageContext(null);
  }, [isPt, langFilter, openReading, openReadingId, openTadokuBook, setPageContext, t.desk.read, t.nav.desk]);

  const archivedCount = useMemo(() => {
    const nativeCount = allReadings.filter(
      (item) =>
        (langFilter === "ALL" || item.language === langFilter) &&
        completedSet.has(item.id)
    ).length;
    const tadokuCount =
      canAccessTadoku && (langFilter === "ALL" || langFilter === "JP")
        ? TADOKU_BOOKS.filter((b) => completedSet.has(b.id)).length
        : 0;
    return nativeCount + tadokuCount;
  }, [allReadings, canAccessTadoku, completedSet, langFilter]);

  const pinnedReadIds = state.settings.pinnedDeskItems?.read;
  const pinnedReadOrder = useMemo(() => {
    const order = new Map<string, number>();
    if (pinnedReadIds) {
      pinnedReadIds.forEach((id, idx) => order.set(id, idx));
    }
    return order;
  }, [pinnedReadIds]);

  const visibleTadokuBooks = useMemo(() => {
    if (!canAccessTadoku) return [];
    if (langFilter !== "ALL" && langFilter !== "JP") return [];
    return TADOKU_BOOKS.filter((book) =>
      shelfTab === "read" ? completedSet.has(book.id) : !completedSet.has(book.id)
    );
  }, [canAccessTadoku, completedSet, langFilter, shelfTab]);

  const { inProgressItems, pinnedShelfEntries, libraryItems, libraryTadokuBooks } = useMemo(() => {
    const byLang = allReadings.filter(
      (item) => langFilter === "ALL" || item.language === langFilter
    );
    const filtered = byLang.filter((item) =>
      shelfTab === "read" ? completedSet.has(item.id) : !completedSet.has(item.id)
    );

    if (shelfTab !== "unread") {
      return {
        inProgressItems: [] as GradedReadingItem[],
        pinnedShelfEntries: [] as Array<
          | { kind: "reading"; item: GradedReadingItem }
          | { kind: "tadoku"; book: (typeof TADOKU_BOOKS)[number] }
        >,
        libraryItems: filtered,
        libraryTadokuBooks: visibleTadokuBooks,
      };
    }

    const inProgress: GradedReadingItem[] = [];
    const pinnedEntries: Array<
      | { kind: "reading"; item: GradedReadingItem }
      | { kind: "tadoku"; book: (typeof TADOKU_BOOKS)[number] }
    > = [];
    const restReadings: GradedReadingItem[] = [];
    for (const item of filtered) {
      const totalChapters = item.chapters.length;
      const rawSaved = Object.hasOwn(readingProgress.chapterProgress, item.id)
        ? readingProgress.chapterProgress[item.id]
        : 0;
      const clampedSaved =
        totalChapters > 0 && Number.isFinite(rawSaved)
          ? Math.min(Math.max(0, Math.floor(rawSaved)), totalChapters - 1)
          : 0;
      const validDoneCount = new Set(
        (Object.hasOwn(readingProgress.completedChapters, item.id)
          ? readingProgress.completedChapters[item.id]
          : []
        ).filter(
          (idx) => Number.isInteger(idx) && idx >= 0 && idx < totalChapters
        )
      ).size;
      const isInProgressBook =
        item.format === "book" && (clampedSaved > 0 || validDoneCount > 0);
      if (isInProgressBook) {
        inProgress.push(item);
      } else if (pinnedReadOrder.has(item.id)) {
        pinnedEntries.push({ kind: "reading", item });
      } else {
        restReadings.push(item);
      }
    }

    const restTadoku: (typeof TADOKU_BOOKS)[number][] = [];
    for (const book of visibleTadokuBooks) {
      if (pinnedReadOrder.has(book.id)) {
        pinnedEntries.push({ kind: "tadoku", book });
      } else {
        restTadoku.push(book);
      }
    }

    pinnedEntries.sort((a, b) => {
      const idA = a.kind === "reading" ? a.item.id : a.book.id;
      const idB = b.kind === "reading" ? b.item.id : b.book.id;
      return (
        (pinnedReadOrder.get(idA) ?? Number.MAX_SAFE_INTEGER) -
        (pinnedReadOrder.get(idB) ?? Number.MAX_SAFE_INTEGER)
      );
    });

    return {
      inProgressItems: inProgress,
      pinnedShelfEntries: pinnedEntries,
      libraryItems: restReadings,
      libraryTadokuBooks: restTadoku,
    };
  }, [
    allReadings,
    completedSet,
    langFilter,
    pinnedReadOrder,
    readingProgress.chapterProgress,
    readingProgress.completedChapters,
    shelfTab,
    visibleTadokuBooks,
  ]);

  // Batch chapter word-gloss prewarming is disabled; words resolve on demand from
  // the user's deck, shared lookup cache, or live lookup when tapped.

  const resetUrlImport = () => {
    setArticleUrl("");
    setExtractedSource(null);
    setBypassTranslationPrompt(false);
    setTranslatedPreview(null);
    setTranslatingTo(null);
  };

  const composerAbortRef = useRef<AbortController | null>(null);
  const generateAbortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const abortComposerRequest = useCallback(() => {
    composerAbortRef.current?.abort();
    composerAbortRef.current = null;
    setFetchingUrl(false);
    setTranslatingTo(null);
  }, []);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      composerAbortRef.current?.abort();
      generateAbortRef.current?.abort();
    };
  }, []);

  const handleFetchArticleUrl = async () => {
    const raw = articleUrl.trim();
    if (!raw || fetchingUrl || translatingTo) return;
    composerAbortRef.current?.abort();
    const controller = new AbortController();
    composerAbortRef.current = controller;
    setFetchingUrl(true);
    setComposerError(null);
    try {
      const res = await fetch("/api/read/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ url: raw, uiLocale: locale }),
      });
      if (controller.signal.aborted || !mountedRef.current) return;
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (controller.signal.aborted || !mountedRef.current) return;
      const apiErr =
        typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
      const rawBody = typeof data?.body === "string" ? data.body.trim() : "";
      if (!res.ok || !rawBody) {
        throw new Error(
          apiErr ??
            (isPt
              ? "Não foi possível extrair o artigo desse link."
              : "Could not extract an article from that link.")
        );
      }
      const detected: ExtractedArticleLanguage =
        data?.detectedLanguage === "JP" ||
        data?.detectedLanguage === "FR" ||
        data?.detectedLanguage === "EN" ||
        data?.detectedLanguage === "PT" ||
        data?.detectedLanguage === "OTHER"
          ? data.detectedLanguage
          : "OTHER";
      const extractedTitle = typeof data?.title === "string" ? data.title.trim() : "";
      const extractedBody = rawBody;
      const sourceHost = typeof data?.sourceHost === "string" ? data.sourceHost : "";
      const sourceUrl =
        typeof data?.sourceUrl === "string" && data.sourceUrl.trim()
          ? data.sourceUrl.trim()
          : raw;
      setTranslatedPreview(null);
      setBypassTranslationPrompt(false);
      setPasteBody(extractedBody);
      setExtractedSource({
        title: extractedTitle,
        body: extractedBody,
        detectedLanguage: detected,
        sourceHost,
        sourceUrl,
      });
      if (detected === "JP" || detected === "FR") {
        setManualPasteLang(detected);
      } else {
        setManualPasteLang(null);
      }
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setComposerError(
        localizeClientError(err, isPt ? "pt" : "en", {
          en: "Could not fetch that link right now.",
          pt: "Não foi possível buscar esse link agora.",
        })
      );
    } finally {
      if (composerAbortRef.current === controller) {
        composerAbortRef.current = null;
      }
      if (!controller.signal.aborted && mountedRef.current) {
        setFetchingUrl(false);
      }
    }
  };

  const handleTranslateExtracted = async (targetLanguage: Language) => {
    if (!aiAllowed || translatingTo || fetchingUrl) return;
    const sourceTitle = extractedSource?.title ?? "";
    const sourceBody = translatedPreview
      ? (extractedSource?.body ?? translatedPreview.sourceBody)
      : pasteBody.trim();
    if (sourceBody.length < 20) {
      setComposerError(
        isPt
          ? "Adicione pelo menos 20 caracteres para traduzir o artigo."
          : "Add at least 20 characters before translating."
      );
      return;
    }

    composerAbortRef.current?.abort();
    const controller = new AbortController();
    composerAbortRef.current = controller;
    setTranslatingTo(targetLanguage);
    setComposerError(null);
    try {
      const unlockedBoundary = summarizeUnlockedCurriculum(
        units,
        state.unitStates,
        targetLanguage
      );
      const res = await fetch("/api/ai/translate-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          targetLanguage,
          title: sourceTitle.slice(0, 240),
          body: sourceBody.slice(0, 8_000),
          unlockedBoundary,
          uiLocale: locale,
        }),
      });
      if (controller.signal.aborted || !mountedRef.current) return;
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (controller.signal.aborted || !mountedRef.current) return;
      const apiErr =
        typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
      const cleanParagraphs = Array.isArray(data?.paragraphs)
        ? data.paragraphs
            .filter(
              (p): p is Record<string, unknown> =>
                Boolean(p && typeof p === "object" && !Array.isArray(p)) &&
                typeof (p as Record<string, unknown>).text === "string" &&
                (p as Record<string, unknown>).text !== ""
            )
            .map((p) => ({
              text: (p.text as string).trim(),
              english: typeof p.english === "string" ? p.english : "",
            }))
            .filter((p) => p.text.length > 0)
        : [];
      if (!res.ok || cleanParagraphs.length === 0) {
        throw new Error(
          apiErr ??
            (isPt
              ? "Não foi possível traduzir o artigo agora."
              : "Could not translate that article right now.")
        );
      }
      const nextTitle =
        (typeof data?.title === "string" && data.title.trim() ? data.title : sourceTitle).trim() ||
        (targetLanguage === "JP" ? "翻訳記事" : "Article traduit");
      const titleRuby =
        typeof data?.titleRuby === "string" && data.titleRuby.trim()
          ? data.titleRuby
          : undefined;
      const blurb = typeof data?.blurb === "string" ? data.blurb : "";
      const plainParagraphs = cleanParagraphs.map((p) =>
        p.text.replace(/\[[^\]]+\]/g, "")
      );
      setTranslatedPreview({
        targetLanguage,
        sourceBody,
        title: nextTitle,
        titleRuby,
        blurb,
        paragraphs: cleanParagraphs,
      });
      setManualPasteLang(targetLanguage);
      setPasteBody(plainParagraphs.join("\n\n"));
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setComposerError(
        localizeClientError(err, isPt ? "pt" : "en", {
          en: "Could not translate that article right now.",
          pt: "Não foi possível traduzir o artigo agora.",
        })
      );
    } finally {
      if (composerAbortRef.current === controller) {
        composerAbortRef.current = null;
      }
      if (!controller.signal.aborted && mountedRef.current) {
        setTranslatingTo(null);
      }
    }
  };

  const handleSavePasted = () => {
    if (translatedPreview && translatedPreview.paragraphs.length > 0) {
      const lang = translatedPreview.targetLanguage;
      const now = Date.now();
      const safeTitle =
        translatedPreview.title.trim() ||
        (lang === "JP" ? "翻訳記事" : "Article traduit");
      const sanitized = sanitizeCustomReadingItem({
        id: `custom-${lang.toLowerCase()}-${now}-${Math.random().toString(36).slice(2, 6)}`,
        language: lang,
        format: "short",
        origin: "custom",
        sourceKind: "translated",
        ...(extractedSource?.sourceHost ? { sourceAttribution: extractedSource.sourceHost } : {}),
        ...(extractedSource?.sourceUrl ? { sourceUrl: extractedSource.sourceUrl } : {}),
        title: safeTitle,
        ...(translatedPreview.titleRuby ? { titleRuby: translatedPreview.titleRuby } : {}),
        englishTitle: extractedSource?.title || safeTitle,
        levelBadge: lang === "JP" ? "Steady (N4)" : "Steady (B1)",
        readTimeLabel: `${Math.max(2, Math.min(8, Math.ceil(translatedPreview.paragraphs.length / 2)))} min`,
        blurb:
          translatedPreview.blurb ||
          (extractedSource?.sourceHost
            ? isPt
              ? `Traduzido de ${extractedSource.sourceHost}.`
              : `Translated from ${extractedSource.sourceHost}.`
            : isPt
              ? "Artigo traduzido para leitura."
              : "Translated article for reading."),
        chapters: [
          {
            title: safeTitle,
            paragraphs: translatedPreview.paragraphs,
            glossary: [],
          },
        ],
      });
      if (!sanitized) return;
      addCustomReading(sanitized);
      setPasteBody("");
      setManualPasteLang(null);
      resetUrlImport();
      setComposerError(null);
      setAddOpen(false);
      handleSelectShelfTab("unread");
      openStory(sanitized.id, sanitized);
      return;
    }

    const body = pasteBody.trim();
    if (!body || !resolvedPasteLang) return;
    const created = buildPastedReadingItem({
      language: resolvedPasteLang,
      title: extractedSource?.title,
      rawText: body,
      sourceUrl: extractedSource?.sourceUrl,
      sourceAttribution: extractedSource?.sourceHost,
    });
    const sanitized = sanitizeCustomReadingItem(created);
    if (!sanitized) {
      setComposerError(
        isPt
          ? "Cole um texto legível antes de salvar."
          : "Please paste some readable text before saving."
      );
      return;
    }
    addCustomReading(sanitized);
    setPasteBody("");
    setManualPasteLang(null);
    resetUrlImport();
    setComposerError(null);
    setAddOpen(false);
    handleSelectShelfTab("unread");
    openStory(sanitized.id, sanitized);
  };

  const handleGenerateStory = async () => {
    if (!aiAllowed || generating) return;
    const targetLang = activeComposerLang;
    const targetUserId = cloudUserIdRef.current;
    generateAbortRef.current?.abort();
    const controller = new AbortController();
    generateAbortRef.current = controller;
    setGenerating(true);
    setComposerError(null);
    try {
      const unlockedBoundary = summarizeUnlockedCurriculum(
        units,
        state.unitStates,
        targetLang
      );
      const langWeak = weakSpots
        .filter((w) => w.item.language === targetLang)
        .slice(0, 4)
        .map((w) =>
          "word" in w.item.payload
            ? w.item.payload.word
            : "baseVerb" in w.item.payload
              ? w.item.payload.baseVerb
              : ""
        )
        .filter(Boolean)
        .map((w) => w.slice(0, 60));

      const res = await fetch("/api/ai/generate-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          language: targetLang,
          genre: genGenre,
          topic: genTopic.trim() || undefined,
          unlockedBoundary,
          weakSpots: langWeak,
          uiLocale: locale,
        }),
      });
      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }
      const apiErr =
        typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
      const storyTitle = typeof data?.title === "string" ? data.title.trim() : "";
      if (!res.ok || !storyTitle || !Array.isArray(data?.paragraphs) || data.paragraphs.length === 0) {
        throw new Error(
          apiErr ??
            (isPt
              ? "Não foi possível gerar a história agora. Tente novamente."
              : "Unable to generate a story right now. Please try again.")
        );
      }

      const id = `custom-ai-${targetLang.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const titleRuby =
        typeof data.titleRuby === "string" && data.titleRuby.trim() ? data.titleRuby : undefined;
      const sanitizedCreated = sanitizeCustomReadingItem({
        id,
        language: targetLang,
        format: "short",
        origin: "custom",
        sourceKind: "ai",
        title: storyTitle,
        ...(titleRuby ? { titleRuby } : {}),
        englishTitle:
          typeof data.englishTitle === "string" && data.englishTitle.trim()
            ? data.englishTitle
            : storyTitle,
        levelBadge:
          typeof data.levelBadge === "string" && data.levelBadge.trim()
            ? data.levelBadge
            : targetLang === "JP"
              ? "Steady (N4)"
              : "Steady (B1)",
        readTimeLabel:
          typeof data.readTimeLabel === "string" && data.readTimeLabel.trim()
            ? data.readTimeLabel
            : "3 min",
        blurb: typeof data.blurb === "string" ? data.blurb : "",
        chapters: [
          {
            title: storyTitle,
            ...(titleRuby ? { titleRuby } : {}),
            paragraphs: data.paragraphs,
            glossary: Array.isArray(data.glossary) ? data.glossary : [],
            ...(Array.isArray(data.comprehension) && data.comprehension.length > 0
              ? { comprehension: data.comprehension }
              : {}),
          },
        ],
      });
      if (!sanitizedCreated) {
        throw new Error(
          isPt
            ? "Não foi possível gerar a história agora. Tente novamente."
            : "Unable to generate a story right now. Please try again."
        );
      }

      if (!addCustomReading(sanitizedCreated, targetUserId)) {
        return;
      }
      setGenTopic("");
      topicLimitWarning.clear();
      setAddOpen(false);
      if (
        !openReadingIdRef.current &&
        (langFilterRef.current === "ALL" || langFilterRef.current === targetLang)
      ) {
        handleSelectShelfTab("unread");
        openStory(sanitizedCreated.id, sanitizedCreated);
      }
    } catch (err) {
      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        cloudUserIdRef.current !== targetUserId
      ) {
        return;
      }
      setComposerError(
        localizeClientError(err, isPt ? "pt" : "en", {
          en: "Failed to generate story.",
          pt: "Erro ao gerar história.",
        })
      );
    } finally {
      if (generateAbortRef.current === controller) {
        generateAbortRef.current = null;
      }
      if (!controller.signal.aborted && mountedRef.current) {
        setGenerating(false);
      }
    }
  };

  const handleDeleteCustom = (id: string) => {
    clearThread(getDeskStoryThreadKey(id), { cancelInFlight: true });
    deleteCustomReading(id);
    closeStory();
  };

  if (
    !urlSynced ||
    (openReadingId && !openReading && !openTadokuBook && !builtInReadingsSettled) ||
    (locale === "pt" && !ptReadingReady && !openTadokuBook)
  ) {
    return (
      <div
        className="min-h-[260px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
        aria-hidden="true"
      />
    );
  }

  if (openTadokuBook) {
    return (
      <TadokuBookView
        key={openTadokuBook.id}
        book={openTadokuBook}
        isCompleted={completedSet.has(openTadokuBook.id)}
        onBack={closeStory}
      />
    );
  }

  if (openReading) {
    const chapterCount = openReading.chapters?.length ?? 0;
    const doneChapters = new Set(
      (Object.hasOwn(readingProgress.completedChapters, openReading.id)
        ? readingProgress.completedChapters[openReading.id]
        : []
      ).filter(
        (idx) => Number.isInteger(idx) && idx >= 0 && idx < chapterCount
      )
    );
    const rawSavedChapter = Object.hasOwn(readingProgress.chapterProgress, openReading.id)
      ? readingProgress.chapterProgress[openReading.id]
      : undefined;
    const savedChapter =
      chapterCount > 0 && typeof rawSavedChapter === "number" && Number.isFinite(rawSavedChapter)
        ? Math.min(Math.max(0, Math.floor(rawSavedChapter)), chapterCount - 1)
        : undefined;
    let initialChapterIndex = 0;
    if (chapterCount > 1) {
      if (openChapterParam !== null) {
        initialChapterIndex = Math.min(Math.max(0, openChapterParam - 1), chapterCount - 1);
      } else if (
        typeof savedChapter === "number" &&
        savedChapter >= 0 &&
        savedChapter < chapterCount &&
        !doneChapters.has(savedChapter)
      ) {
        initialChapterIndex = savedChapter;
      } else {
        const nextUnread = Array.from({ length: chapterCount }, (_, idx) => idx).find(
          (idx) => !doneChapters.has(idx)
        );
        initialChapterIndex = nextUnread ?? 0;
      }
    }
    return (
      <GradedReaderView
        key={`${openReading.id}:${openChapterParam ?? ""}`}
        reading={openReading}
        initialChapterIndex={initialChapterIndex}
        isCompleted={completedSet.has(openReading.id)}
        onBack={closeStory}
        onDeleteCustom={
          openReading.origin === "custom"
            ? () => handleDeleteCustom(openReading.id)
            : undefined
        }
      />
    );
  }

  const localizeLevelBadge = (badge: GradedReadingItem["levelBadge"]): string => {
    if (locale !== "pt") return badge;
    return badge
      .replace("Easy", "Leve")
      .replace("Steady", "Intermediário")
      .replace("Stretch", "Desafio");
  };

  const getRightBadge = (item: GradedReadingItem): string => {
    if (completedSet.has(item.id)) return t.desk.readBadge;
    if (item.format === "book") {
      const totalChapters = item.chapters.length;
      const doneCount = new Set(
        (Object.hasOwn(readingProgress.completedChapters, item.id)
          ? readingProgress.completedChapters[item.id]
          : []
        ).filter(
          (idx) => Number.isInteger(idx) && idx >= 0 && idx < totalChapters
        )
      ).size;
      if (doneCount > 0) {
        return isPt
          ? `${doneCount}/${totalChapters} lidos`
          : `${doneCount}/${totalChapters} read`;
      }
      const rawSaved = Object.hasOwn(readingProgress.chapterProgress, item.id)
        ? readingProgress.chapterProgress[item.id]
        : 0;
      const savedChapter =
        totalChapters > 0 && Number.isFinite(rawSaved)
          ? Math.min(Math.max(0, Math.floor(rawSaved)), totalChapters - 1)
          : 0;
      if (savedChapter > 0) {
        return isPt
          ? `Cap. ${savedChapter + 1} de ${totalChapters}`
          : `Ch. ${savedChapter + 1} of ${totalChapters}`;
      }
    }
    return localizeLevelBadge(item.levelBadge);
  };

  return (
    <div className="space-y-4">
      {/* Sub-mode: Read | Completed + Generate / Add */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3">
          {(["unread", "read"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleSelectShelfTab(tab)}
              className={`whitespace-nowrap transition-colors ${
                shelfTab === tab
                  ? "font-semibold text-[var(--nook-ink)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {tab === "unread"
                ? t.desk.read
                : `${t.desk.archive} (${archivedCount})`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              abortComposerRequest();
              if (addOpen && addMode === "generate") {
                setAddOpen(false);
              } else {
                setAddMode("generate");
                setAddOpen(true);
              }
              setComposerError(null);
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors sm:gap-1.5 sm:px-2.5 ${
              addOpen && addMode === "generate"
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {!(addOpen && addMode === "generate") && (
              <svg
                className="h-3.5 w-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1L12 3z" />
              </svg>
            )}
            <span>
              {addOpen && addMode === "generate"
                ? t.common.close
                : isPt
                  ? "Gerar"
                  : "Generate"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (addOpen && addMode === "paste") {
                abortComposerRequest();
                setAddOpen(false);
              } else {
                if (addMode !== "paste") abortComposerRequest();
                setAddMode("paste");
                setAddOpen(true);
              }
              setComposerError(null);
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors sm:gap-1.5 sm:px-2.5 ${
              addOpen && addMode === "paste"
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {!(addOpen && addMode === "paste") && (
              <svg
                className="h-3.5 w-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
            )}
            <span>
              {addOpen && addMode === "paste"
                ? t.common.close
                : isPt
                  ? "Adicionar"
                  : "Add"}
            </span>
          </button>
        </div>
      </div>

      {/* Inline Add text / Generate story panel */}
      {addOpen && (
        <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
          {addMode === "generate" && langFilter === "ALL" && (
            <div className="flex items-center justify-end text-xs">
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
            </div>
          )}

          {addMode === "paste" ? (
            <div className="space-y-3">
              {/* Article URL fetch row */}
              <div className="flex gap-2">
                <input
                  type="url"
                  value={articleUrl}
                  onChange={(e) => setArticleUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      articleUrl.trim() &&
                      !fetchingUrl &&
                      !translatingTo
                    ) {
                      e.preventDefault();
                      void handleFetchArticleUrl();
                    }
                  }}
                  placeholder={
                    isPt
                      ? "Cole o link de um artigo (https://...)..."
                      : "Paste an article link (https://...)..."
                  }
                  className="min-w-0 flex-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={!articleUrl.trim() || fetchingUrl || Boolean(translatingTo)}
                  onClick={() => void handleFetchArticleUrl()}
                  className="shrink-0 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-40"
                >
                  {fetchingUrl
                    ? isPt
                      ? "Buscando..."
                      : "Fetching..."
                    : isPt
                      ? "Extrair"
                      : "Fetch"}
                </button>
              </div>

              {/* Prompt to translate when an extracted or pasted text is not in JP or FR */}
              {needsTranslationPrompt && (
                <div className="space-y-2 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] p-3 text-xs">
                  <div className="text-[var(--nook-ink)]">
                    {pastedArticleLang === "EN"
                      ? isPt
                        ? extractedSource
                          ? "Este artigo está em inglês. Traduza para ler em:"
                          : "Este texto está em inglês. Traduza para ler em:"
                        : extractedSource
                          ? "This article is in English. Translate it to read in:"
                          : "This text is in English. Translate it to read in:"
                      : pastedArticleLang === "PT"
                        ? isPt
                          ? extractedSource
                            ? "Este artigo está em português. Traduza para ler em:"
                            : "Este texto está em português. Traduza para ler em:"
                          : extractedSource
                            ? "This article is in Portuguese. Translate it to read in:"
                            : "This text is in Portuguese. Translate it to read in:"
                        : isPt
                          ? "Traduza este artigo para ler em:"
                          : "Translate this article to read in:"}
                  </div>
                  {aiAllowed ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={Boolean(translatingTo) || fetchingUrl || pasteBody.trim().length < 20}
                        onClick={() => void handleTranslateExtracted("JP")}
                        className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-3 py-1.5 font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
                      >
                        {translatingTo === "JP"
                          ? isPt
                            ? "Traduzindo para japonês..."
                            : "Translating to Japanese..."
                          : isPt
                            ? "Traduzir para japonês"
                            : "Translate to Japanese"}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(translatingTo) || fetchingUrl || pasteBody.trim().length < 20}
                        onClick={() => void handleTranslateExtracted("FR")}
                        className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-3 py-1.5 font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:opacity-50"
                      >
                        {translatingTo === "FR"
                          ? isPt
                            ? "Traduzindo para francês..."
                            : "Translating to French..."
                          : isPt
                            ? "Traduzir para francês"
                            : "Translate to French"}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(translatingTo) || fetchingUrl}
                        onClick={() => setBypassTranslationPrompt(true)}
                        className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
                      >
                        {isPt ? "Manter original" : "Keep as original"}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-[var(--nook-ink-muted)]">
                        {isPt
                          ? "A tradução automática usa IA (disponível com acesso de IA)."
                          : "Automatic translation uses AI (available with AI access)."}
                      </div>
                      <button
                        type="button"
                        disabled={fetchingUrl}
                        onClick={() => setBypassTranslationPrompt(true)}
                        className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
                      >
                        {isPt ? "Manter original" : "Keep as original"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Translated preview card with quick switch between JP and FR */}
              {translatedPreview ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-accent)]">
                      {translatedPreview.targetLanguage === "JP"
                        ? isPt
                          ? "JP, Traduzido"
                          : "JP, Translated"
                        : isPt
                          ? "FR, Traduzido"
                          : "FR, Translated"}
                    </span>
                    {aiAllowed && (
                      <button
                        type="button"
                        disabled={Boolean(translatingTo) || fetchingUrl}
                        onClick={() =>
                          void handleTranslateExtracted(
                            translatedPreview.targetLanguage === "JP" ? "FR" : "JP"
                          )
                        }
                        className="text-xs text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:opacity-50"
                      >
                        {translatingTo
                          ? isPt
                            ? "Traduzindo..."
                            : "Translating..."
                          : translatedPreview.targetLanguage === "JP"
                            ? isPt
                              ? "Trocar para francês"
                              : "Switch to French"
                            : isPt
                              ? "Trocar para japonês"
                              : "Switch to Japanese"}
                      </button>
                    )}
                  </div>

                  <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-sm leading-relaxed text-[var(--nook-ink)]">
                    <div className="font-semibold">
                      {translatedPreview.targetLanguage === "JP" && translatedPreview.titleRuby ? (
                        <RubyText text={translatedPreview.titleRuby} showAll />
                      ) : (
                        translatedPreview.title
                      )}
                    </div>
                    {translatedPreview.paragraphs.slice(0, 3).map((p, idx) => (
                      <p key={idx} className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                        {translatedPreview.targetLanguage === "JP" ? (
                          <RubyText text={p.text} showAll />
                        ) : (
                          p.text
                        )}
                      </p>
                    ))}
                    {translatedPreview.paragraphs.length > 3 && (
                      <div className="text-[11px] text-[var(--nook-ink-subtle)]">
                        {isPt
                          ? `+${translatedPreview.paragraphs.length - 3} parágrafos na leitura completa`
                          : `+${translatedPreview.paragraphs.length - 3} more paragraphs in full reading`}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <textarea
                  rows={5}
                  value={pasteBody}
                  disabled={fetchingUrl || Boolean(translatingTo)}
                  onPaste={(e) => {
                    const el = e.currentTarget;
                    replaceOnNextChangeRef.current =
                      el.value.length > 0 &&
                      el.selectionStart === 0 &&
                      el.selectionEnd === el.value.length;
                  }}
                  onChange={(e) => {
                    const next = e.target.value;
                    const replacedEntireBody = replaceOnNextChangeRef.current;
                    replaceOnNextChangeRef.current = false;
                    setPasteBody(next);
                    setTranslatedPreview(null);
                    const trimmed = next.trim();
                    const nextDetected: ExtractedArticleLanguage = trimmed
                      ? detectArticleLanguage(trimmed)
                      : "OTHER";
                    const reconciled = reconcileExtractedSourceOnBodyChange(
                      extractedSource,
                      next,
                      nextDetected,
                      replacedEntireBody
                    );
                    setExtractedSource(reconciled.extractedSource);
                    if (reconciled.manualPasteLangUpdate !== undefined) {
                      setManualPasteLang(reconciled.manualPasteLangUpdate);
                    }
                    if (reconciled.resetTranslationBypass) {
                      setBypassTranslationPrompt(false);
                    }
                  }}
                  placeholder={
                    langFilter === "JP"
                      ? isPt
                        ? "Ou cole qualquer texto em japonês (NHK News Web Easy, artigo, conto)..."
                        : "Or paste any Japanese article, story, or class text (blank lines split paragraphs)..."
                      : langFilter === "FR"
                        ? isPt
                          ? "Ou cole qualquer texto em francês (RFI Savoirs, artigo, crônica)..."
                          : "Or paste any French article, story, or class text (blank lines split paragraphs)..."
                        : isPt
                          ? "Ou cole qualquer texto em japonês ou francês (linhas em branco separam parágrafos)..."
                          : "Or paste any Japanese or French article, story, or class text (blank lines split paragraphs)..."
                  }
                  className="min-h-[120px] w-full resize-y rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-sm leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                />
              )}
              {!needsTranslationPrompt && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    {translatedPreview ? null : hasPasteInput && resolvedPasteLang ? (
                      <button
                        type="button"
                        onClick={() =>
                          setManualPasteLang(
                            resolvedPasteLang === "JP" ? "FR" : "JP"
                          )
                        }
                        title={
                          isPt
                            ? "Idioma detectado. Toque para trocar."
                            : "Detected language. Tap to switch."
                        }
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          langFilter !== "ALL" && resolvedPasteLang !== langFilter
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                            : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                        }`}
                      >
                        {resolvedPasteLang}
                      </button>
                    ) : needsPasteLangPick ? (
                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-[var(--nook-ink-muted)]">
                          {isPt ? "Idioma" : "Language"}
                        </span>
                        {(["JP", "FR"] as const).map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setManualPasteLang(l)}
                            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    disabled={
                      Boolean(translatingTo) ||
                      fetchingUrl ||
                      (!translatedPreview && (!pasteBody.trim() || needsPasteLangPick))
                    }
                    onClick={handleSavePasted}
                    className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                  >
                    {isPt ? "Salvar e ler" : "Save and read"}
                  </button>
                </div>
              )}
            </div>
          ) : aiStatusLoaded && !aiAllowed ? (
            <AiInviteNotice
              featureName={isPt ? "Geração de leituras com IA" : "AI story generator"}
              isSignedIn={Boolean(cloudUser)}
            />
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {STORY_GENRES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGenGenre(g.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                      genGenre === g.id
                        ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] font-medium text-[var(--nook-accent)]"
                        : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {isPt ? g.pt : g.en}
                  </button>
                ))}
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  maxLength={AI_INPUT_LIMITS.readingTopicChars}
                  value={genTopic}
                  onChange={(e) => {
                    const next = e.target.value.slice(0, AI_INPUT_LIMITS.readingTopicChars);
                    setGenTopic(next);
                    topicLimitWarning.notifyValueLength(next.length);
                  }}
                  onPaste={topicLimitWarning.handlePaste}
                  onKeyDown={topicLimitWarning.handleKeyDown}
                  placeholder={
                    isPt ? "Tema opcional..." : "Optional topic..."
                  }
                  className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                />
                {topicLimitWarning.reason && (
                  <p className={INPUT_LIMIT_WARNING_CLASS}>
                    {formatInputLimitWarning({
                      reason: topicLimitWarning.reason,
                      maxChars: AI_INPUT_LIMITS.readingTopicChars,
                      isPt,
                    })}
                  </p>
                )}
              </div>
              <div className="flex justify-end text-xs">
                <button
                  type="button"
                  disabled={!aiAllowed || generating}
                  onClick={() => void handleGenerateStory()}
                  className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-50"
                >
                  {generating
                    ? isPt
                      ? "Escrevendo..."
                      : "Writing..."
                    : isPt
                      ? "Gerar leitura"
                      : "Write story"}
                </button>
              </div>
            </div>
          )}
          {composerError && (() => {
            const isOfflineNotice = isOfflineOrNetworkMessage(composerError);
            return (
              <div
                className={
                  isOfflineNotice
                    ? "flex items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]"
                    : "rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]"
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
        </div>
      )}

      {inProgressItems.length === 0 &&
      pinnedShelfEntries.length === 0 &&
      libraryItems.length === 0 &&
      libraryTadokuBooks.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
          {!builtInReadingsSettled
            ? isPt
              ? "Carregando estante..."
              : "Loading reading shelf..."
            : shelfTab === "read"
              ? t.desk.emptyReadShelf
              : t.desk.emptyUnreadShelf}
        </div>
      ) : (
        <div data-pt-reading-ready={ptReadingReady ? "1" : "0"} className="space-y-4">
          {inProgressItems.length > 0 && (
            <div className="space-y-2">
              <div className="px-0.5 text-xs font-medium text-[var(--nook-accent)]">
                {isPt ? "Continuar lendo" : "Continue reading"}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {inProgressItems.map((item) => {
                  const isClassic = item.origin === "classic";
                  const isPinned = pinnedReadOrder.has(item.id);
                  const sourceKind = getReadingSourceKind(item);
                  const ptOverlay = getGradedReadingPtOverlay(item.id, locale);
                  const kindLabel = isClassic
                    ? isPt
                      ? `Clássico, ${item.chapters.length} cap.`
                      : `Classic, ${item.chapters.length} ch.`
                    : `${t.desk.miniBook}, ${item.chapters.length} ${isPt ? "cap." : "ch."}`;
                  const chapterCount = item.chapters.length;
                  const doneCount = new Set(
                    (Object.hasOwn(readingProgress.completedChapters, item.id)
                      ? readingProgress.completedChapters[item.id]
                      : []
                    ).filter(
                      (idx) => Number.isInteger(idx) && idx >= 0 && idx < chapterCount
                    )
                  ).size;
                  const rawSaved = Object.hasOwn(readingProgress.chapterProgress, item.id)
                    ? readingProgress.chapterProgress[item.id]
                    : 0;
                  const savedChapter =
                    chapterCount > 0 && Number.isFinite(rawSaved)
                      ? Math.min(Math.max(0, Math.floor(rawSaved)), chapterCount - 1)
                      : 0;
                  const totalChapters = Math.max(1, chapterCount);
                  const progressPct = Math.min(
                    100,
                    Math.round(
                      ((doneCount > 0 ? doneCount : savedChapter) / totalChapters) * 100
                    )
                  );

                  return (
                    <div
                      key={item.id}
                      className="relative rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] transition-colors hover:bg-[var(--nook-surface-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => openStory(item.id)}
                        className="block w-full space-y-1.5 p-4 text-left"
                      >
                        <div className="flex items-center justify-between gap-2 pr-9 text-xs">
                          <span className="truncate font-medium text-[var(--nook-accent)]">
                            {langFilter === "ALL" ? `${item.language} / ` : ""}
                            {kindLabel}
                          </span>
                          <span className="shrink-0 font-medium text-[var(--nook-accent)]">
                            {getRightBadge(item)}
                          </span>
                        </div>

                        <div className="text-sm font-semibold text-[var(--nook-ink)]">
                          {item.title}
                        </div>
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <div className="min-w-0 truncate text-[var(--nook-ink-muted)]">
                            {ptOverlay?.portugueseTitle ?? localizeReadingSubtitle(item.englishTitle, locale)}
                            {item.author ? (
                              <span className="text-[var(--nook-ink-subtle)]"> ({item.author})</span>
                            ) : null}
                          </div>
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none ${getReadingSourceBadgeClass(sourceKind)}`}
                          >
                            {getReadingSourceLabel(sourceKind, locale)}
                          </span>
                        </div>

                        <div className="pt-1">
                          <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--nook-border)]">
                            <div
                              className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                              style={{ width: `${Math.max(8, progressPct)}%` }}
                            />
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePinnedDeskItem("read", item.id)}
                        aria-pressed={isPinned}
                        aria-label={
                          isPinned
                            ? isPt
                              ? `Desafixar ${item.title}`
                              : `Unpin ${item.title}`
                            : isPt
                              ? `Fixar ${item.title} no topo`
                              : `Pin ${item.title} to top`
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
                        className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                          isPinned
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                            : "border-transparent text-[var(--nook-ink-subtle)] hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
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

          {pinnedShelfEntries.length > 0 && (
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
                {pinnedShelfEntries.map((entry) => {
                  if (entry.kind === "tadoku") {
                    const { book } = entry;
                    const subtitle = isPt ? book.portugueseTitle : book.englishTitle;
                    const levelText = isPt ? book.levelLabelPt : book.levelLabel;
                    return (
                      <div
                        key={book.id}
                        className="relative rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] transition-colors hover:bg-[var(--nook-surface-2)]"
                      >
                        <button
                          type="button"
                          onClick={() => openStory(book.id)}
                          className="block w-full space-y-1.5 p-4 text-left"
                        >
                          <div className="flex items-center justify-between gap-2 pr-9 text-xs">
                            <span className="truncate font-medium text-[var(--nook-accent)]">
                              {langFilter === "ALL" ? "JP / " : ""}
                              {isPt ? "Livro Tadoku" : "Tadoku book"}
                            </span>
                            <span className="shrink-0 text-[var(--nook-ink-muted)]">
                              {levelText}
                            </span>
                          </div>

                          <div className="text-sm font-semibold text-[var(--nook-ink)]">
                            {book.title}
                          </div>
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <div className="min-w-0 truncate text-[var(--nook-ink-muted)]">
                              {subtitle}
                            </div>
                            <span
                              className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none ${getReadingSourceBadgeClass("original")}`}
                            >
                              Tadoku
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePinnedDeskItem("read", book.id)}
                          aria-pressed={true}
                          aria-label={isPt ? `Desafixar ${book.title}` : `Unpin ${book.title}`}
                          title={isPt ? "Desafixar" : "Unpin"}
                          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] transition-colors hover:opacity-90"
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
                  }

                  const { item } = entry;
                  const isBook = item.format === "book";
                  const isClassic = item.origin === "classic";
                  const sourceKind = getReadingSourceKind(item);
                  const ptOverlay = getGradedReadingPtOverlay(item.id, locale);
                  const kindLabel = isClassic
                    ? isPt
                      ? `Clássico, ${item.chapters.length} cap.`
                      : `Classic, ${item.chapters.length} ch.`
                    : isBook
                      ? `${t.desk.miniBook}, ${item.chapters.length} ${isPt ? "cap." : "ch."}`
                      : `${t.desk.shortRead}, ${item.readTimeLabel ?? "3 min"}`;

                  return (
                    <div
                      key={item.id}
                      className="relative rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] transition-colors hover:bg-[var(--nook-surface-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => openStory(item.id)}
                        className="block w-full space-y-1.5 p-4 text-left"
                      >
                        <div className="flex items-center justify-between gap-2 pr-9 text-xs">
                          <span
                            className={
                              isBook || isClassic
                                ? "truncate font-medium text-[var(--nook-accent)]"
                                : "truncate text-[var(--nook-ink-muted)]"
                            }
                          >
                            {langFilter === "ALL" ? `${item.language} / ` : ""}
                            {kindLabel}
                          </span>
                          <span className="shrink-0 text-[var(--nook-ink-muted)]">
                            {getRightBadge(item)}
                          </span>
                        </div>

                        <div className="text-sm font-semibold text-[var(--nook-ink)]">
                          {item.title}
                        </div>
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <div className="min-w-0 truncate text-[var(--nook-ink-muted)]">
                            {ptOverlay?.portugueseTitle ?? localizeReadingSubtitle(item.englishTitle, locale)}
                            {item.author ? (
                              <span className="text-[var(--nook-ink-subtle)]"> ({item.author})</span>
                            ) : null}
                          </div>
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none ${getReadingSourceBadgeClass(sourceKind)}`}
                          >
                            {getReadingSourceLabel(sourceKind, locale)}
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePinnedDeskItem("read", item.id)}
                        aria-pressed={true}
                        aria-label={isPt ? `Desafixar ${item.title}` : `Unpin ${item.title}`}
                        title={isPt ? "Desafixar" : "Unpin"}
                        className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] transition-colors hover:opacity-90"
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

          {(libraryItems.length > 0 || libraryTadokuBooks.length > 0) && (
            <div className="space-y-2">
              {(inProgressItems.length > 0 || pinnedShelfEntries.length > 0) && (
                <div className="px-0.5 text-xs font-medium text-[var(--nook-ink-muted)]">
                  {isPt ? "Biblioteca" : "Library"}
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {libraryItems.map((item) => {
                  const isBook = item.format === "book";
                  const isClassic = item.origin === "classic";
                  const sourceKind = getReadingSourceKind(item);
                  const ptOverlay = getGradedReadingPtOverlay(item.id, locale);
                  const kindLabel = isClassic
                    ? isPt
                      ? `Clássico, ${item.chapters.length} cap.`
                      : `Classic, ${item.chapters.length} ch.`
                    : isBook
                      ? `${t.desk.miniBook}, ${item.chapters.length} ${isPt ? "cap." : "ch."}`
                      : `${t.desk.shortRead}, ${item.readTimeLabel ?? "3 min"}`;

                  return (
                    <div
                      key={item.id}
                      className="relative rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => openStory(item.id)}
                        className="block w-full space-y-1.5 p-4 text-left"
                      >
                        <div
                          className={`flex items-center justify-between gap-2 text-xs ${
                            shelfTab === "unread" ? "pr-9" : ""
                          }`}
                        >
                          <span
                            className={
                              isBook || isClassic
                                ? "truncate font-medium text-[var(--nook-accent)]"
                                : "truncate text-[var(--nook-ink-muted)]"
                            }
                          >
                            {langFilter === "ALL" ? `${item.language} / ` : ""}
                            {kindLabel}
                          </span>
                          <span className="shrink-0 text-[var(--nook-ink-muted)]">
                            {getRightBadge(item)}
                          </span>
                        </div>

                        <div className="text-sm font-semibold text-[var(--nook-ink)]">
                          {item.title}
                        </div>
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <div className="min-w-0 truncate text-[var(--nook-ink-muted)]">
                            {ptOverlay?.portugueseTitle ?? localizeReadingSubtitle(item.englishTitle, locale)}
                            {item.author ? (
                              <span className="text-[var(--nook-ink-subtle)]"> ({item.author})</span>
                            ) : null}
                          </div>
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none ${getReadingSourceBadgeClass(sourceKind)}`}
                          >
                            {getReadingSourceLabel(sourceKind, locale)}
                          </span>
                        </div>
                      </button>
                      {shelfTab === "unread" && (
                        <button
                          type="button"
                          onClick={() => togglePinnedDeskItem("read", item.id)}
                          aria-pressed={false}
                          aria-label={
                            isPt
                              ? `Fixar ${item.title} no topo`
                              : `Pin ${item.title} to top`
                          }
                          title={isPt ? "Fixar no topo" : "Pin to top"}
                          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[var(--nook-ink-subtle)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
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

                {libraryTadokuBooks.map((book) => {
                  const isBookRead = completedSet.has(book.id);
                  const subtitle = isPt ? book.portugueseTitle : book.englishTitle;
                  const levelText = isPt ? book.levelLabelPt : book.levelLabel;

                  return (
                    <div
                      key={book.id}
                      className="relative rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => openStory(book.id)}
                        className="block w-full space-y-1.5 p-4 text-left"
                      >
                        <div
                          className={`flex items-center justify-between gap-2 text-xs ${
                            shelfTab === "unread" ? "pr-9" : ""
                          }`}
                        >
                          <span className="truncate font-medium text-[var(--nook-accent)]">
                            {langFilter === "ALL" ? "JP / " : ""}
                            {isPt ? "Livro Tadoku" : "Tadoku book"}
                          </span>
                          <span className="shrink-0 text-[var(--nook-ink-muted)]">
                            {isBookRead ? t.desk.readBadge : levelText}
                          </span>
                        </div>

                        <div className="text-sm font-semibold text-[var(--nook-ink)]">
                          {book.title}
                        </div>
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <div className="min-w-0 truncate text-[var(--nook-ink-muted)]">
                            {subtitle}
                          </div>
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none ${getReadingSourceBadgeClass("original")}`}
                          >
                            Tadoku
                          </span>
                        </div>
                      </button>
                      {shelfTab === "unread" && (
                        <button
                          type="button"
                          onClick={() => togglePinnedDeskItem("read", book.id)}
                          aria-pressed={false}
                          aria-label={
                            isPt
                              ? `Fixar ${book.title} no topo`
                              : `Pin ${book.title} to top`
                          }
                          title={isPt ? "Fixar no topo" : "Pin to top"}
                          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[var(--nook-ink-subtle)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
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
