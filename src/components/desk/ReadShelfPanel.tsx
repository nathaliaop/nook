"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import type { ExtractedArticleLanguage } from "@/lib/article-extract";
import { buildPastedReadingItem } from "@/lib/custom-readings";
import { inferWatchVideoLanguage } from "@/lib/custom-videos";
import { summarizeUnlockedCurriculum } from "@/lib/furigana";
import { isNewStudyItem, MASTERED_INTERVAL_DAYS } from "@/lib/fsrs";
import {
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
} from "@/lib/koreader-study";
import {
  canonicalizeBcp47Tag,
  sanitizeKoreaderSyncSettings,
} from "@/lib/language-settings";
import {
  getReadingSourceBadgeClass,
  getReadingSourceKind,
  getReadingSourceLabel,
} from "@/lib/reading-source";
import { finalizeJapaneseRomaji, japaneseKanaToRomaji } from "@/lib/romaji";
import type { Language, StudyItem, VocabPayload } from "@/types/nook";
import { GradedReaderView } from "./GradedReaderView";
import { TadokuBookView } from "./TadokuBookView";

type WordSource = "stories" | "external" | "notes";
type WordMemoryStatus = "unreviewed" | "active" | "perennial";

interface UnifiedWordRow {
  id: string;
  source: WordSource;
  languageTag: string;
  front: string;
  reading?: string;
  meaning: string;
  subtitle: string;
  status: WordMemoryStatus;
  canEdit: boolean;
}

function isClassNotesStudyItem(item: StudyItem): boolean {
  if (isReaderVocabStudyItem(item)) return false;
  const ref = item.sourceRef?.trim() ?? "";
  return ref.startsWith("Google Docs") || /\bNotes\b/i.test(ref);
}

function extractItemFrontAndMeaning(item: StudyItem): {
  front: string;
  reading?: string;
  meaning: string;
  canEdit: boolean;
} {
  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
    const p = item.payload as VocabPayload;
    return {
      front: p.word,
      reading: p.reading,
      meaning: p.meaning,
      canEdit: true,
    };
  }
  const p = item.payload as unknown as Record<string, unknown>;
  const front =
    (typeof p.sentence === "string" && p.sentence) ||
    (typeof p.prompt === "string" && p.prompt) ||
    (typeof p.sourceSentence === "string" && p.sourceSentence) ||
    (typeof p.word === "string" && p.word) ||
    item.id;
  const meaning =
    (typeof p.translation === "string" && p.translation) ||
    (typeof p.meaning === "string" && p.meaning) ||
    (typeof p.explanation === "string" && p.explanation) ||
    (typeof p.answer === "string" && p.answer) ||
    "";
  return { front, meaning, canEdit: false };
}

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
    allItems,
    langFilter,
    weakSpots,
    readingProgress,
    customReadings,
    addCustomReading,
    deleteCustomReading,
    editItem,
    deleteItem,
    removeCustomVocabItem,
    koreaderCards,
    isAdmin,
    aiAllowed,
    aiStatusLoaded,
    cloudUser,
  } = useNook();
  const { setPageContext, clearThread } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [shelfTab, setShelfTab] = useState<"unread" | "read" | "words">("unread");
  const [wordSourceFilter, setWordSourceFilter] = useState<"all" | WordSource>("all");
  const [wordSearch, setWordSearch] = useState("");
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [openWordMenuKey, setOpenWordMenuKey] = useState<string | null>(null);
  const [editFront, setEditFront] = useState("");
  const [editMeaning, setEditMeaning] = useState("");
  const [openReadingId, setOpenReadingId] = useState<string | null>(null);
  const [openedCustomReading, setOpenedCustomReading] =
    useState<GradedReadingItem | null>(null);
  const [urlSynced, setUrlSynced] = useState(false);
  const pushedStoryRef = useRef(false);
  const [builtInReadings, setBuiltInReadings] = useState<GradedReadingItem[]>(
    () => getCachedGradedReadings() ?? []
  );
  const [builtInReadingsSettled, setBuiltInReadingsSettled] = useState(
    () => getCachedGradedReadings() !== null
  );
  const [ptReadingReady, setPtReadingReady] = useState(() =>
    areGradedReadingPtOverlaysLoaded()
  );

  const koreaderSync = useMemo(
    () => sanitizeKoreaderSyncSettings(state.settings.koreaderSync),
    [state.settings.koreaderSync]
  );

  const savedWords = useMemo<UnifiedWordRow[]>(() => {
    const rows: UnifiedWordRow[] = [];
    const resolveStatus = (rev: (typeof state.reviewStates)[string]): WordMemoryStatus => {
      if (isNewStudyItem(rev)) return "unreviewed";
      if ((rev?.fsrsCard?.scheduled_days ?? 0) >= MASTERED_INTERVAL_DAYS) {
        return "perennial";
      }
      return "active";
    };

    // 1. Story-mined words (Desk -> Read)
    for (const item of allItems) {
      if (!isReaderVocabStudyItem(item)) continue;
      if (langFilter !== "ALL" && item.language !== langFilter) continue;
      const payload = item.payload as VocabPayload;
      const rev = state.reviewStates[item.id];
      const overrides = rev?.customOverrides;
      const subtitle =
        item.sourceRef && item.sourceRef !== "Reader"
          ? item.sourceRef
          : payload.askHint?.replace(/^Saved from reading:\s*/i, "").trim() || "";
      rows.push({
        id: item.id,
        source: "stories",
        languageTag: item.language,
        front: overrides?.front?.trim() || payload.word,
        reading: payload.reading,
        meaning: overrides?.meaning?.trim() || payload.meaning,
        subtitle,
        status: resolveStatus(rev),
        canEdit: true,
      });
    }

    // 2. External (KOReader / Kindle) cards (admin-only when enabled)
    if (isAdmin && koreaderSync.enabled) {
      const enabledLangs = new Set(koreaderSync.languages);
      for (const card of koreaderCards) {
        const canonical = canonicalizeBcp47Tag(card.language) ?? card.language;
        if (enabledLangs.size > 0 && !enabledLangs.has(canonical)) continue;
        const coreLang = koreaderCardMatchesCoreLanguage(canonical);
        if (langFilter === "JP" && coreLang !== "JP") continue;
        if (langFilter === "FR" && coreLang !== "FR") continue;
        const rev = state.reviewStates[card.external_id];
        const overrides = rev?.customOverrides;
        const defs = Array.isArray(card.definitions) ? card.definitions : [];
        const meaningBase =
          card.definition?.trim() || defs[0]?.text?.trim() || "";
        rows.push({
          id: card.external_id,
          source: "external",
          languageTag: coreLang ?? canonical.toUpperCase(),
          front: overrides?.front?.trim() || card.word,
          reading: card.phonetic?.trim() || undefined,
          meaning: overrides?.meaning?.trim() || meaningBase,
          subtitle: card.book?.trim() || "Kindle",
          status: resolveStatus(rev),
          canEdit: true,
        });
      }
    }

    // 3. Google Docs class notes cards (admin/synced notes)
    for (const item of allItems) {
      if (!isClassNotesStudyItem(item)) continue;
      if (langFilter !== "ALL" && item.language !== langFilter) continue;
      const rev = state.reviewStates[item.id];
      const overrides = rev?.customOverrides;
      const extracted = extractItemFrontAndMeaning(item);
      rows.push({
        id: item.id,
        source: "notes",
        languageTag: item.language,
        front: overrides?.front?.trim() || extracted.front,
        reading: extracted.reading,
        meaning: overrides?.meaning?.trim() || extracted.meaning,
        subtitle: item.sourceRef?.trim() || (isPt ? "Notas" : "Class notes"),
        status: resolveStatus(rev),
        canEdit: extracted.canEdit,
      });
    }

    return rows;
  }, [
    allItems,
    isAdmin,
    isPt,
    koreaderCards,
    koreaderSync.enabled,
    koreaderSync.languages,
    langFilter,
    state.reviewStates,
  ]);

  const wordSourceCounts = useMemo(() => {
    let stories = 0;
    let external = 0;
    let notes = 0;
    for (const row of savedWords) {
      if (row.source === "stories") stories += 1;
      else if (row.source === "external") external += 1;
      else notes += 1;
    }
    return { stories, external, notes };
  }, [savedWords]);

  const activeWordSourceCount =
    (wordSourceCounts.stories > 0 ? 1 : 0) +
    (wordSourceCounts.external > 0 ? 1 : 0) +
    (wordSourceCounts.notes > 0 ? 1 : 0);

  const effectiveWordSourceFilter: "all" | WordSource =
    wordSourceFilter !== "all" && wordSourceCounts[wordSourceFilter] === 0
      ? "all"
      : wordSourceFilter;

  const filteredSavedWords = useMemo(() => {
    const rawQ = wordSearch.trim();
    const fold = (value: string) =>
      value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    const toHiragana = (value: string) =>
      value.replace(/[\u30a1-\u30f6]/g, (ch) =>
        String.fromCharCode(ch.charCodeAt(0) - 0x60)
      );
    const q = fold(rawQ);
    const isLatinQuery = Boolean(rawQ && /^[a-zA-Z'\-\s]+$/.test(rawQ));
    const kanaQuery = isLatinQuery
      ? toHiragana(finalizeJapaneseRomaji(rawQ.toLowerCase()).trim())
      : "";
    const hasKanaQuery = Boolean(kanaQuery && /[\u3040-\u309f]/.test(kanaQuery));

    return savedWords.filter((row) => {
      if (effectiveWordSourceFilter !== "all" && row.source !== effectiveWordSourceFilter) {
        return false;
      }
      if (!q) return true;
      if (
        fold(row.front).includes(q) ||
        (row.reading ? fold(row.reading).includes(q) : false) ||
        fold(row.meaning).includes(q) ||
        fold(row.subtitle).includes(q)
      ) {
        return true;
      }
      if (hasKanaQuery) {
        if (
          toHiragana(row.front).includes(kanaQuery) ||
          (row.reading ? toHiragana(row.reading).includes(kanaQuery) : false)
        ) {
          return true;
        }
      }
      if (isLatinQuery) {
        if (
          japaneseKanaToRomaji(row.front).includes(q) ||
          (row.reading ? japaneseKanaToRomaji(row.reading).includes(q) : false)
        ) {
          return true;
        }
      }
      return false;
    });
  }, [effectiveWordSourceFilter, savedWords, wordSearch]);

  // Sync open story (?story=<id>) and shelf tab (?view=read|words) with URL so refresh and back work cleanly
  useEffect(() => {
    let cancelled = false;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const storyId = params.get("story");
      setOpenReadingId(storyId);
      if (!storyId) {
        pushedStoryRef.current = false;
        setOpenedCustomReading(null);
      }
      const view = params.get("view");
      setShelfTab(view === "read" ? "read" : view === "words" ? "words" : "unread");
      setUrlSynced(true);
    };
    queueMicrotask(() => {
      if (!cancelled) syncFromUrl();
    });
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, []);

  const handleSelectShelfTab = useCallback((nextTab: "unread" | "read" | "words") => {
    setShelfTab(nextTab);
    setEditingWordId(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "read");
      if (nextTab === "read" || nextTab === "words") {
        url.searchParams.set("view", nextTab);
      } else {
        url.searchParams.delete("view");
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors
    }
  }, []);

  const openStory = useCallback((id: string, fallbackItem?: GradedReadingItem) => {
    if (fallbackItem) {
      setOpenedCustomReading(fallbackItem);
    }
    setOpenReadingId(id);
    window.scrollTo(0, 0);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "read");
      url.searchParams.set("story", id);
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
      pushedStoryRef.current = true;
    } catch {
      // Ignore history API errors
    }
  }, []);

  useEffect(() => {
    if (!openReadingId) return;
    window.scrollTo(0, 0);
  }, [openReadingId]);

  useEffect(() => {
    dispatchDeskActivity(openReadingId ? "read" : null);
    return () => dispatchDeskActivity(null);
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
        window.history.replaceState(null, "", `${url.pathname}${url.search}`);
      }
    } catch {
      // Ignore history API errors
    }
    pushedStoryRef.current = false;
    setOpenedCustomReading(null);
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
  const [extractedSource, setExtractedSource] = useState<{
    title: string;
    body: string;
    detectedLanguage: ExtractedArticleLanguage;
    sourceHost: string;
  } | null>(null);
  const [translatingTo, setTranslatingTo] = useState<Language | null>(null);
  const [translatedPreview, setTranslatedPreview] = useState<{
    targetLanguage: Language;
    title: string;
    titleRuby?: string;
    blurb: string;
    paragraphs: Array<{ text: string; english: string }>;
  } | null>(null);
  const [pasteTitle, setPasteTitle] = useState("");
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

  const hasPasteInput = pasteBody.trim().length > 0 || pasteTitle.trim().length > 0;

  const inferredPasteLang = useMemo<Language | null>(
    () =>
      inferWatchVideoLanguage({
        title: pasteTitle,
        transcript: pasteBody,
      }),
    [pasteBody, pasteTitle]
  );

  const resolvedPasteLang: Language | null =
    manualPasteLang ??
    inferredPasteLang ??
    (langFilter !== "ALL" ? langFilter : null);

  const needsPasteLangPick = Boolean(
    pasteBody.trim().length > 0 && resolvedPasteLang === null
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
      openReadingId
        ? TADOKU_BOOKS.find((b) => b.id === openReadingId) ?? null
        : null,
    [openReadingId]
  );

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
      langFilter === "ALL" || langFilter === "JP"
        ? TADOKU_BOOKS.filter((b) => completedSet.has(b.id)).length
        : 0;
    return nativeCount + tadokuCount;
  }, [allReadings, completedSet, langFilter]);

  const visibleTadokuBooks = useMemo(() => {
    if (langFilter !== "ALL" && langFilter !== "JP") return [];
    return TADOKU_BOOKS.filter((book) =>
      shelfTab === "read" ? completedSet.has(book.id) : !completedSet.has(book.id)
    );
  }, [completedSet, langFilter, shelfTab]);

  const { inProgressItems, libraryItems } = useMemo(() => {
    const byLang = allReadings.filter(
      (item) => langFilter === "ALL" || item.language === langFilter
    );
    const filtered = byLang.filter((item) =>
      shelfTab === "read" ? completedSet.has(item.id) : !completedSet.has(item.id)
    );

    if (shelfTab !== "unread") {
      return { inProgressItems: [] as GradedReadingItem[], libraryItems: filtered };
    }

    const inProgress: GradedReadingItem[] = [];
    const rest: GradedReadingItem[] = [];
    for (const item of filtered) {
      const isInProgressBook =
        item.format === "book" &&
        ((readingProgress.chapterProgress[item.id] ?? 0) > 0 ||
          (readingProgress.completedChapters[item.id]?.length ?? 0) > 0);
      if (isInProgressBook) {
        inProgress.push(item);
      } else {
        rest.push(item);
      }
    }
    return { inProgressItems: inProgress, libraryItems: rest };
  }, [
    allReadings,
    completedSet,
    langFilter,
    readingProgress.chapterProgress,
    readingProgress.completedChapters,
    shelfTab,
  ]);

  const resetUrlImport = () => {
    setArticleUrl("");
    setExtractedSource(null);
    setTranslatedPreview(null);
    setTranslatingTo(null);
  };

  const composerAbortRef = useRef<AbortController | null>(null);
  const generateAbortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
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
    setTranslatedPreview(null);
    try {
      const res = await fetch("/api/read/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ url: raw, uiLocale: locale }),
      });
      if (controller.signal.aborted || !mountedRef.current) return;
      const data = (await res.json().catch(() => ({}))) as {
        title?: string;
        body?: string;
        detectedLanguage?: ExtractedArticleLanguage;
        sourceHost?: string;
        error?: string;
      };
      if (controller.signal.aborted || !mountedRef.current) return;
      if (!res.ok || !data.body) {
        throw new Error(
          data.error ||
            (isPt
              ? "Não foi possível extrair o artigo desse link."
              : "Could not extract an article from that link.")
        );
      }
      const detected: ExtractedArticleLanguage = data.detectedLanguage ?? "OTHER";
      const extractedTitle = (data.title ?? "").trim();
      const extractedBody = data.body.trim();
      setPasteTitle(extractedTitle);
      setPasteBody(extractedBody);
      setExtractedSource({
        title: extractedTitle,
        body: extractedBody,
        detectedLanguage: detected,
        sourceHost: data.sourceHost ?? "",
      });
      if (detected === "JP" || detected === "FR") {
        setManualPasteLang(detected);
      } else {
        setManualPasteLang(null);
      }
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setComposerError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Não foi possível buscar esse link agora."
            : "Could not fetch that link right now."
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
    const sourceTitle = extractedSource?.title ?? pasteTitle.trim();
    const sourceBody = extractedSource?.body ?? pasteBody.trim();
    if (!sourceBody) return;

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
      const data = (await res.json().catch(() => ({}))) as {
        title?: string;
        titleRuby?: string;
        blurb?: string;
        paragraphs?: Array<{ text: string; english: string }>;
        error?: string;
      };
      if (controller.signal.aborted || !mountedRef.current) return;
      if (!res.ok || !Array.isArray(data.paragraphs) || data.paragraphs.length === 0) {
        throw new Error(
          data.error ||
            (isPt
              ? "Não foi possível traduzir o artigo agora."
              : "Could not translate that article right now.")
        );
      }
      const nextTitle = (data.title ?? sourceTitle).trim();
      const plainParagraphs = data.paragraphs.map((p) =>
        p.text.replace(/\[[^\]]+\]/g, "")
      );
      setTranslatedPreview({
        targetLanguage,
        title: nextTitle,
        titleRuby: data.titleRuby,
        blurb: data.blurb ?? "",
        paragraphs: data.paragraphs,
      });
      setManualPasteLang(targetLanguage);
      setPasteTitle(nextTitle);
      setPasteBody(plainParagraphs.join("\n\n"));
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setComposerError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Não foi possível traduzir o artigo agora."
            : "Could not translate that article right now."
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
      const created: GradedReadingItem = {
        id: `custom-${lang.toLowerCase()}-${now}-${Math.random().toString(36).slice(2, 6)}`,
        language: lang,
        format: "short",
        origin: "custom",
        sourceKind: "ai",
        title: translatedPreview.title,
        titleRuby: translatedPreview.titleRuby,
        englishTitle: extractedSource?.title || translatedPreview.title,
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
            title: translatedPreview.title,
            paragraphs: translatedPreview.paragraphs,
            glossary: [],
          },
        ],
      };
      addCustomReading(created);
      setPasteTitle("");
      setPasteBody("");
      setManualPasteLang(null);
      resetUrlImport();
      setComposerError(null);
      setAddOpen(false);
      handleSelectShelfTab("unread");
      openStory(created.id, created);
      return;
    }

    const body = pasteBody.trim();
    if (!body || !resolvedPasteLang) return;
    const created = buildPastedReadingItem({
      language: resolvedPasteLang,
      title: pasteTitle,
      rawText: body,
    });
    addCustomReading(created);
    setPasteTitle("");
    setPasteBody("");
    setManualPasteLang(null);
    resetUrlImport();
    setComposerError(null);
    setAddOpen(false);
    handleSelectShelfTab("unread");
    openStory(created.id, created);
  };

  const handleGenerateStory = async () => {
    if (!aiAllowed || generating) return;
    generateAbortRef.current?.abort();
    const controller = new AbortController();
    generateAbortRef.current = controller;
    setGenerating(true);
    setComposerError(null);
    try {
      const unlockedBoundary = summarizeUnlockedCurriculum(
        units,
        state.unitStates,
        activeComposerLang
      );
      const langWeak = weakSpots
        .filter((w) => w.item.language === activeComposerLang)
        .slice(0, 4)
        .map((w) =>
          "word" in w.item.payload
            ? w.item.payload.word
            : "baseVerb" in w.item.payload
              ? w.item.payload.baseVerb
              : ""
        )
        .filter(Boolean);

      const res = await fetch("/api/ai/generate-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          language: activeComposerLang,
          genre: genGenre,
          topic: genTopic.trim() || undefined,
          unlockedBoundary,
          weakSpots: langWeak,
          uiLocale: locale,
        }),
      });
      if (controller.signal.aborted || !mountedRef.current) return;
      const data = (await res.json().catch(() => ({}))) as {
        title?: string;
        titleRuby?: string;
        englishTitle?: string;
        levelBadge?: GradedReadingItem["levelBadge"];
        readTimeLabel?: string;
        blurb?: string;
        paragraphs?: Array<{ text: string; english: string }>;
        glossary?: Array<{ word: string; reading?: string; meaning: string }>;
        comprehension?: GradedReadingItem["chapters"][number]["comprehension"];
        error?: string;
      };
      if (controller.signal.aborted || !mountedRef.current) return;
      if (!res.ok || !data.title || !Array.isArray(data.paragraphs) || data.paragraphs.length === 0) {
        throw new Error(
          data.error ??
            (isPt
              ? "Não foi possível gerar a história agora. Tente novamente."
              : "Unable to generate a story right now. Please try again.")
        );
      }

      const id = `custom-ai-${activeComposerLang.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const created: GradedReadingItem = {
        id,
        language: activeComposerLang,
        format: "short",
        origin: "custom",
        sourceKind: "ai",
        title: data.title,
        titleRuby: data.titleRuby,
        englishTitle: data.englishTitle ?? data.title,
        levelBadge:
          data.levelBadge ??
          (activeComposerLang === "JP" ? "Steady (N4)" : "Steady (B1)"),
        readTimeLabel: data.readTimeLabel ?? "3 min",
        blurb: data.blurb ?? "",
        chapters: [
          {
            title: data.title,
            titleRuby: data.titleRuby,
            paragraphs: data.paragraphs,
            glossary: data.glossary ?? [],
            ...(data.comprehension && data.comprehension.length > 0
              ? { comprehension: data.comprehension }
              : {}),
          },
        ],
      };

      addCustomReading(created);
      setGenTopic("");
      setAddOpen(false);
      handleSelectShelfTab("unread");
      openStory(created.id, created);
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setComposerError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Erro ao gerar história."
            : "Failed to generate story."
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
    clearThread(getDeskStoryThreadKey(id));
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
    const doneChapters = new Set(readingProgress.completedChapters[openReading.id] ?? []);
    const savedChapter = readingProgress.chapterProgress[openReading.id];
    let initialChapterIndex = 0;
    if (chapterCount > 1) {
      if (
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
        key={openReading.id}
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
      const doneCount = readingProgress.completedChapters[item.id]?.length ?? 0;
      if (doneCount > 0) {
        return isPt
          ? `${doneCount}/${item.chapters.length} lidos`
          : `${doneCount}/${item.chapters.length} read`;
      }
      const savedChapter = readingProgress.chapterProgress[item.id] ?? 0;
      if (savedChapter > 0) {
        return isPt
          ? `Cap. ${savedChapter + 1} de ${item.chapters.length}`
          : `Ch. ${savedChapter + 1} of ${item.chapters.length}`;
      }
    }
    return localizeLevelBadge(item.levelBadge);
  };

  return (
    <div className="space-y-4">
      {/* Sub-mode: Read | Done | Saved + Generate / Add */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {(["unread", "read", "words"] as const).map((tab) => (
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
                : tab === "read"
                  ? `${t.desk.archive} (${archivedCount})`
                  : isPt
                    ? `Palavras (${savedWords.length})`
                    : `Words (${savedWords.length})`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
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
            {addOpen && addMode === "generate" ? (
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
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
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
                setAddOpen(false);
              } else {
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
            {addOpen && addMode === "paste" ? (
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
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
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
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAddMode("paste");
                  setComposerError(null);
                }}
                className={
                  addMode === "paste"
                    ? "font-semibold text-[var(--nook-ink)]"
                    : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }
              >
                {isPt ? "Colar texto ou link" : "Paste text or link"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddMode("generate");
                  setComposerError(null);
                }}
                className={
                  addMode === "generate"
                    ? "font-semibold text-[var(--nook-ink)]"
                    : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }
              >
                {isPt ? "Criar leitura para meu nível (IA)" : "Write for my level (AI)"}
              </button>
            </div>

            {addMode === "generate" && langFilter === "ALL" && (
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

              {/* Prompt to translate when an extracted article is not in JP or FR */}
              {extractedSource &&
                extractedSource.detectedLanguage !== "JP" &&
                extractedSource.detectedLanguage !== "FR" &&
                !translatedPreview && (
                  <div className="space-y-2 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] p-3 text-xs">
                    <div className="text-[var(--nook-ink)]">
                      {extractedSource.detectedLanguage === "EN"
                        ? isPt
                          ? "Este artigo está em inglês. Traduza para ler em:"
                          : "This article is in English. Translate it to read in:"
                        : extractedSource.detectedLanguage === "PT"
                          ? isPt
                            ? "Este artigo está em português. Traduza para ler em:"
                            : "This article is in Portuguese. Translate it to read in:"
                          : isPt
                            ? "Traduza este artigo para ler em:"
                            : "Translate this article to read in:"}
                    </div>
                    {aiAllowed ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={Boolean(translatingTo)}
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
                          disabled={Boolean(translatingTo)}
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
                      </div>
                    ) : (
                      <div className="text-[var(--nook-ink-muted)]">
                        {isPt
                          ? "A tradução automática usa IA (disponível com acesso de IA)."
                          : "Automatic translation uses AI (available with AI access)."}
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
                        disabled={Boolean(translatingTo)}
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
                <>
                  <input
                    type="text"
                    value={pasteTitle}
                    onChange={(e) => setPasteTitle(e.target.value)}
                    placeholder={
                      isPt ? "Título (opcional)..." : "Title (optional)..."
                    }
                    className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                  />
                  <textarea
                    rows={5}
                    value={pasteBody}
                    onChange={(e) => {
                      const next = e.target.value;
                      setPasteBody(next);
                      setTranslatedPreview(null);
                      if (!next.trim() && !pasteTitle.trim()) {
                        setManualPasteLang(null);
                        setExtractedSource(null);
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
                </>
              )}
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
                  disabled={generating}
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
          {composerError && (
            <div className="rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]">
              {composerError}
            </div>
          )}
        </div>
      )}

      {shelfTab === "words" ? (
        savedWords.length === 0 ? (
          <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
            {isPt
              ? "Nenhuma palavra salva ainda. Palavras salvas de histórias, leitura externa ou notas de aula aparecerão aqui."
              : "No saved words yet. Words saved from stories, external reading, or class notes will appear here."}
          </div>
        ) : (
          <div className="space-y-3">
            {(activeWordSourceCount > 1 || savedWords.length > 5) && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                {activeWordSourceCount > 1 && (() => {
                  const visibleChips = (
                    [
                      {
                        id: "all" as const,
                        label: isPt ? "Todos" : "All",
                        count: savedWords.length,
                        show: true,
                      },
                      {
                        id: "stories" as const,
                        label: isPt ? "Histórias" : "Stories",
                        count: wordSourceCounts.stories,
                        show: wordSourceCounts.stories > 0,
                      },
                      {
                        id: "external" as const,
                        label: isPt ? "Externo" : "External",
                        count: wordSourceCounts.external,
                        show: wordSourceCounts.external > 0,
                      },
                      {
                        id: "notes" as const,
                        label: isPt ? "Notas" : "Notes",
                        count: wordSourceCounts.notes,
                        show: wordSourceCounts.notes > 0,
                      },
                    ] as const
                  ).filter((chip) => chip.show);

                  const gridColsClass =
                    visibleChips.length === 4
                      ? "grid-cols-4"
                      : visibleChips.length === 3
                        ? "grid-cols-3"
                        : "grid-cols-2";

                  return (
                    <div
                      className={`grid ${gridColsClass} gap-0.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-1 sm:inline-flex sm:w-auto`}
                    >
                      {visibleChips.map((chip) => {
                        const active = effectiveWordSourceFilter === chip.id;
                        return (
                          <button
                            key={chip.id}
                            type="button"
                            onClick={() => {
                              setWordSourceFilter(chip.id);
                              setEditingWordId(null);
                              setOpenWordMenuKey(null);
                            }}
                            className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-center text-[11.5px] transition-colors sm:px-2.5 sm:py-1 sm:text-xs ${
                              active
                                ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                                : "font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                            }`}
                          >
                            {chip.label}
                            <span className="ml-1 hidden opacity-75 sm:inline">
                              ({chip.count})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}

                {savedWords.length > 5 && (
                  <input
                    type="search"
                    value={wordSearch}
                    onChange={(e) => setWordSearch(e.target.value)}
                    placeholder={isPt ? "Buscar palavras..." : "Search words..."}
                    aria-label={isPt ? "Buscar palavras" : "Search words"}
                    className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none sm:w-52"
                  />
                )}
              </div>
            )}

            {filteredSavedWords.length === 0 ? (
              <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 text-center text-xs text-[var(--nook-ink-muted)]">
                {isPt ? "Nenhuma palavra encontrada." : "No matching words."}
              </div>
            ) : (
              <div className="divide-y divide-[var(--nook-border)] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                {filteredSavedWords.map((row) => {
                  const isEditing = editingWordId === row.id;
                  const sourceLabel =
                    row.source === "stories"
                      ? isPt
                        ? "Histórias"
                        : "Stories"
                      : row.source === "external"
                        ? isPt
                          ? "Externo"
                          : "External"
                        : isPt
                          ? "Notas"
                          : "Notes";

                  return (
                    <div key={`${row.source}-${row.id}`} className="px-4 py-3">
                      {isEditing ? (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={editFront}
                              onChange={(e) => setEditFront(e.target.value)}
                              placeholder={isPt ? "Palavra" : "Word"}
                              className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={editMeaning}
                              onChange={(e) => setEditMeaning(e.target.value)}
                              placeholder={isPt ? "Significado" : "Meaning"}
                              className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                            />
                          </div>
                          <div className="flex items-center justify-end gap-1.5 text-xs">
                            <button
                              type="button"
                              onClick={() => setEditingWordId(null)}
                              className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                            >
                              {isPt ? "Cancelar" : "Cancel"}
                            </button>
                            <button
                              type="button"
                              disabled={!editFront.trim() || !editMeaning.trim()}
                              onClick={() => {
                                editItem(row.id, editFront.trim(), editMeaning.trim());
                                setEditingWordId(null);
                              }}
                              className="rounded-lg bg-[var(--nook-accent)] px-3 py-1 font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                            >
                              {isPt ? "Salvar" : "Save"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-semibold text-[var(--nook-ink)]">
                                {row.front}
                              </span>
                              {row.reading && row.reading !== row.front && (
                                <span className="text-xs text-[var(--nook-accent)]">
                                  {row.reading}
                                </span>
                              )}
                              <span className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--nook-ink-muted)]">
                                {row.languageTag}
                              </span>
                              {effectiveWordSourceFilter === "all" &&
                                activeWordSourceCount > 1 && (
                                  <span className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 text-[10px] text-[var(--nook-ink-muted)]">
                                    {sourceLabel}
                                  </span>
                                )}
                              <span
                                className={`text-[11px] ${
                                  row.status === "perennial"
                                    ? "text-[var(--nook-accent)]"
                                    : row.status === "active"
                                      ? "text-[var(--nook-ink-muted)]"
                                      : "text-[var(--nook-ink-subtle)]"
                                }`}
                              >
                                {row.status === "perennial"
                                  ? isPt
                                    ? "Perene"
                                    : "Perennial"
                                  : row.status === "active"
                                    ? isPt
                                      ? "Ativo"
                                      : "Active"
                                    : isPt
                                      ? "Novo"
                                      : "Unreviewed"}
                              </span>
                            </div>
                            {row.meaning && (
                              <p className="text-xs text-[var(--nook-ink-muted)]">
                                {row.meaning}
                              </p>
                            )}
                            {row.subtitle && (
                              <p className="text-[11px] text-[var(--nook-ink-subtle)]">
                                {row.subtitle}
                              </p>
                            )}
                          </div>
                          <div className="relative shrink-0">
                            <button
                              type="button"
                              aria-haspopup="menu"
                              aria-expanded={openWordMenuKey === `${row.source}-${row.id}`}
                              aria-label={isPt ? "Ações da palavra" : "Word actions"}
                              onClick={() => {
                                const rowKey = `${row.source}-${row.id}`;
                                setOpenWordMenuKey((prev) =>
                                  prev === rowKey ? null : rowKey
                                );
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                            >
                              <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                aria-hidden="true"
                              >
                                <circle cx="5" cy="12" r="1.75" />
                                <circle cx="12" cy="12" r="1.75" />
                                <circle cx="19" cy="12" r="1.75" />
                              </svg>
                            </button>
                            {openWordMenuKey === `${row.source}-${row.id}` && (
                              <>
                                <div
                                  className="fixed inset-0 z-20"
                                  aria-hidden="true"
                                  onClick={() => setOpenWordMenuKey(null)}
                                />
                                <div
                                  role="menu"
                                  className="absolute right-0 top-8 z-30 min-w-[112px] rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-1 shadow-xl"
                                >
                                  {row.canEdit && (
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenWordMenuKey(null);
                                        setEditingWordId(row.id);
                                        setEditFront(row.front);
                                        setEditMeaning(row.meaning);
                                      }}
                                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
                                    >
                                      <svg
                                        className="h-3.5 w-3.5 shrink-0 text-[var(--nook-ink-muted)]"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                      >
                                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                      </svg>
                                      <span>{isPt ? "Editar" : "Edit"}</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenWordMenuKey(null);
                                      if (row.source === "stories") {
                                        removeCustomVocabItem(row.id);
                                      } else {
                                        deleteItem(row.id);
                                      }
                                    }}
                                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nook-danger)] transition-colors hover:bg-[var(--nook-surface-2)]"
                                  >
                                    <svg
                                      className="h-3.5 w-3.5 shrink-0"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <path d="M3 6h18" />
                                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                    </svg>
                                    <span>{isPt ? "Excluir" : "Delete"}</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )
      ) : inProgressItems.length === 0 && libraryItems.length === 0 && visibleTadokuBooks.length === 0 ? (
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
                  const sourceKind = getReadingSourceKind(item);
                  const ptOverlay = getGradedReadingPtOverlay(item.id, locale);
                  const kindLabel = isClassic
                    ? isPt
                      ? `Clássico, ${item.chapters.length} cap.`
                      : `Classic, ${item.chapters.length} ch.`
                    : `${t.desk.miniBook}, ${item.chapters.length} ${isPt ? "cap." : "ch."}`;
                  const doneCount = readingProgress.completedChapters[item.id]?.length ?? 0;
                  const savedChapter = readingProgress.chapterProgress[item.id] ?? 0;
                  const totalChapters = Math.max(1, item.chapters.length);
                  const progressPct = Math.min(
                    100,
                    Math.round(
                      ((doneCount > 0 ? doneCount : savedChapter) / totalChapters) * 100
                    )
                  );

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openStory(item.id)}
                      className="space-y-1.5 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-4 text-left transition-colors hover:bg-[var(--nook-surface-2)]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[var(--nook-accent)]">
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
                          {ptOverlay?.portugueseTitle ?? item.englishTitle}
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
                  );
                })}
              </div>
            </div>
          )}

          {(libraryItems.length > 0 || visibleTadokuBooks.length > 0) && (
            <div className="space-y-2">
              {inProgressItems.length > 0 && (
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
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openStory(item.id)}
                      className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 text-left transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={
                            isBook || isClassic
                              ? "font-medium text-[var(--nook-accent)]"
                              : "text-[var(--nook-ink-muted)]"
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
                          {ptOverlay?.portugueseTitle ?? item.englishTitle}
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
                  );
                })}

                {visibleTadokuBooks.map((book) => {
                  const isBookRead = completedSet.has(book.id);
                  const subtitle = isPt ? book.portugueseTitle : book.englishTitle;
                  const levelText = isPt ? book.levelLabelPt : book.levelLabel;

                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => openStory(book.id)}
                      className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 text-left transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[var(--nook-accent)]">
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
