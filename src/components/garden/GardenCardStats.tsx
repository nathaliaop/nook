"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { buildDefiItemStatusMap } from "@/lib/defi-lessons";
import {
  computeCardLifecycleStats,
  DAILY_NEW_CARDS_CAP,
  estimateStageGraduationDays,
  isAiOnlyExerciseType,
  isNewStudyItem,
  isStudyStreamExcludedType,
  LESSON_ROOTED_THRESHOLD,
  MASTERED_INTERVAL_DAYS,
  resolveWeakSpotFlags,
  SPRINT_MASTERY_THRESHOLD,
  todayIsoDate,
} from "@/lib/fsrs";
import {
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
} from "@/lib/koreader-study";
import {
  canonicalizeBcp47Tag,
  sanitizeKoreaderSyncSettings,
} from "@/lib/language-settings";
import {
  readGardenRootsTab,
  saveGardenRootsTab,
  type GardenRootsTabKey,
} from "@/lib/session-nav";
import type { LanguageFilter, ReviewState } from "@/types/nook";

type RootsTab = GardenRootsTabKey;

const ROOTS_LANG_ORDER = ["JP", "FR", "EN", "PT-BR", "PT"];

function sortRootsLanguages(langs: Iterable<string>): string[] {
  return Array.from(new Set(langs)).sort((a, b) => {
    const ia = ROOTS_LANG_ORDER.indexOf(a);
    const ib = ROOTS_LANG_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
}

// Solid sage-green shade ramps matching AiCreditsCard (calibrated for dark and light surfaces)
const DARK_GREEN_RAMP = [
  "#A5D3B8",
  "#86B89A",
  "#689B7E",
  "#4D7E63",
  "#264737",
];
const LIGHT_GREEN_RAMP = [
  "#2E5640",
  "#3F6E54",
  "#55886C",
  "#71A387",
  "#B5D5C3",
];

function formatPct(count: number, total: number, locale: "en" | "pt"): string {
  if (total <= 0 || count <= 0) return "0%";
  const raw = (count / total) * 100;
  const formatted = raw < 10 ? raw.toFixed(1) : Math.round(raw).toString();
  return locale === "pt" ? `${formatted.replace(".", ",")}%` : `${formatted}%`;
}

function formatNum(n: number, locale: "en" | "pt"): string {
  return n.toLocaleString(locale === "pt" ? "pt-BR" : "en-US");
}

function computeBarWidths(counts: number[], total: number): number[] {
  if (total <= 0) return counts.map(() => 0);
  // Subtle minimum sliver (2.5%) so non-zero active stages remain visible
  const minSliver = 2.5;
  const raw = counts.map((c) => (c > 0 ? Math.max(minSliver, (c / total) * 100) : 0));
  const sum = raw.reduce((acc, v) => acc + v, 0);
  if (sum <= 0) return raw;
  return raw.map((v) => (v / sum) * 100);
}

export function GardenCardStats() {
  const { state, allItems, langFilter, studiedLanguages, aiAllowed, isAdmin, koreaderCards, nowMs } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const isLightTheme = state.settings.theme === "light";
  const ramp = isLightTheme ? LIGHT_GREEN_RAMP : DARK_GREEN_RAMP;
  const accentHex = isLightTheme ? "#3F6E54" : "#86B89A";

  const koreaderSync = useMemo(
    () => sanitizeKoreaderSyncSettings(state.settings.koreaderSync),
    [state.settings.koreaderSync]
  );
  const showKoreaderExternal = isAdmin && koreaderSync.enabled;

  const textbookItems = useMemo(
    () => allItems.filter((item) => !isReaderVocabStudyItem(item)),
    [allItems]
  );

  // Unified External bucket = Desk Stories saved words + KOReader synced words (respects global langFilter)
  const externalEntries = useMemo(() => {
    const entries: Array<{ languageTag: string; review: ReviewState | undefined }> = [];

    for (const item of allItems) {
      if (!isReaderVocabStudyItem(item)) continue;
      if (langFilter !== "ALL" && item.language !== langFilter) continue;
      const rev = Object.hasOwn(state.reviewStates, item.id)
        ? state.reviewStates[item.id]
        : undefined;
      entries.push({ languageTag: item.language, review: rev });
    }

    if (showKoreaderExternal && koreaderSync.languages.length > 0) {
      const allowedLanguages = new Set(koreaderSync.languages);
      for (const card of koreaderCards) {
        const canonical = canonicalizeBcp47Tag(card.language) ?? card.language;
        if (!allowedLanguages.has(canonical)) continue;
        const coreLang = koreaderCardMatchesCoreLanguage(canonical);
        if (langFilter === "JP" && coreLang !== "JP") continue;
        if (langFilter === "FR" && coreLang !== "FR") continue;
        const rev = Object.hasOwn(state.reviewStates, card.external_id)
          ? state.reviewStates[card.external_id]
          : undefined;
        entries.push({
          languageTag: coreLang ?? canonical.toUpperCase(),
          review: rev,
        });
      }
    }

    return entries;
  }, [
    allItems,
    koreaderCards,
    koreaderSync.languages,
    langFilter,
    showKoreaderExternal,
    state.reviewStates,
  ]);

  const showExternal = externalEntries.length > 0;

  const [tab, setTab] = useState<RootsTab>("all");
  const effectiveTab: RootsTab = !showExternal && tab === "external" ? "all" : tab;

  useEffect(() => {
    let cancelled = false;
    const saved = readGardenRootsTab();
    if (saved) {
      queueMicrotask(() => {
        if (!cancelled) setTab(saved);
      });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const [rootsLangFilter, setRootsLangFilter] = useState<string>("ALL");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!langMenuRef.current || !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLangMenuOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langMenuOpen]);

  // Per-core-language textbook stats (only needed to know which languages exist in each tab)
  const textbookStatsByCoreLang = useMemo(() => {
    const buildFor = (filter: LanguageFilter) =>
      computeCardLifecycleStats({
        items: textbookItems,
        unitStates: state.unitStates,
        reviewStates: state.reviewStates,
        langFilter: filter,
        aiEnabled: aiAllowed,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      });
    return {
      JP: langFilter === "FR" ? null : buildFor("JP"),
      FR: langFilter === "JP" ? null : buildFor("FR"),
    };
  }, [
    textbookItems,
    state.unitStates,
    state.reviewStates,
    langFilter,
    aiAllowed,
    state.settings.defiUnlockedLessons,
    state.settings.defiSprintLessons,
    state.settings.defiVocabPrepLessons,
  ]);

  const availableTabLanguages = useMemo(() => {
    const langs: string[] = [];
    const addCoreIfPresent = (
      selector: (s: NonNullable<typeof textbookStatsByCoreLang.JP>) => number
    ) => {
      if (textbookStatsByCoreLang.JP && selector(textbookStatsByCoreLang.JP) > 0) {
        langs.push("JP");
      }
      if (textbookStatsByCoreLang.FR && selector(textbookStatsByCoreLang.FR) > 0) {
        langs.push("FR");
      }
    };

    if (effectiveTab === "external") {
      for (const entry of externalEntries) langs.push(entry.languageTag);
    } else if (effectiveTab === "vocab") {
      addCoreIfPresent((s) => s.vocabPrep);
    } else if (effectiveTab === "sprint") {
      addCoreIfPresent((s) => s.sprint);
    } else if (effectiveTab === "maint") {
      addCoreIfPresent((s) => s.known + s.maintenance + s.weakSpots + s.unreviewed);
    } else {
      addCoreIfPresent((s) => s.totalUnlocked);
      for (const entry of externalEntries) {
        if (entry.languageTag === "JP" || entry.languageTag === "FR") {
          langs.push(entry.languageTag);
        }
      }
    }

    return sortRootsLanguages(langs);
  }, [effectiveTab, externalEntries, textbookStatsByCoreLang]);

  const effectiveRootsLang =
    rootsLangFilter !== "ALL" && availableTabLanguages.includes(rootsLangFilter)
      ? rootsLangFilter
      : "ALL";

  const effectiveTextbookLangFilter: LanguageFilter | "NONE" =
    effectiveRootsLang === "ALL"
      ? langFilter
      : effectiveRootsLang === "JP" || effectiveRootsLang === "FR"
        ? effectiveRootsLang
        : "NONE";

  const stats = useMemo(
    () =>
      computeCardLifecycleStats({
        items: effectiveTextbookLangFilter === "NONE" ? [] : textbookItems,
        unitStates: state.unitStates,
        reviewStates: state.reviewStates,
        langFilter:
          effectiveTextbookLangFilter === "NONE" ? "ALL" : effectiveTextbookLangFilter,
        aiEnabled: aiAllowed,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      }),
    [
      effectiveTextbookLangFilter,
      textbookItems,
      state.unitStates,
      state.reviewStates,
      aiAllowed,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons,
    ]
  );

  const masteryHorizon = useMemo(() => {
    if (
      !isAdmin ||
      effectiveTextbookLangFilter === "NONE" ||
      (studiedLanguages.length > 1 && effectiveTextbookLangFilter !== "ALL")
    ) {
      return null;
    }
    let totalCurriculum = 0;
    let masteredCount = 0;
    let unseenCount = 0;
    let jpUnseen = 0;
    let frUnseen = 0;

    for (const item of textbookItems) {
      if (isStudyStreamExcludedType(item.exerciseType)) continue;
      if (!aiAllowed && isAiOnlyExerciseType(item.exerciseType)) continue;
      if (!studiedLanguages.includes(item.language)) continue;
      const rev = Object.hasOwn(state.reviewStates, item.id)
        ? state.reviewStates[item.id]
        : undefined;
      const isUnseen = isNewStudyItem(rev);

      if (isUnseen) {
        if (item.language === "JP") jpUnseen += 1;
        else if (item.language === "FR") frUnseen += 1;
      }

      if (effectiveTextbookLangFilter !== "ALL" && item.language !== effectiveTextbookLangFilter) {
        continue;
      }
      totalCurriculum += 1;
      if ((rev?.fsrsCard?.scheduled_days ?? 0) >= MASTERED_INTERVAL_DAYS) {
        masteredCount += 1;
      }
      if (isUnseen) {
        unseenCount += 1;
      }
    }

    if (totalCurriculum === 0) return null;
    const target = Math.ceil(totalCurriculum * 0.95);
    if (masteredCount >= target) {
      return { done: true as const, monthLabel: "", durationLabel: "" };
    }

    // Holiday break with no weekly classes: Dec 20, 2026 through Jan 5, 2027 (classes resume Jan 6, 2027).
    // Weekly inflow when classes are running: ~35 JP cards/wk + ~28.5 FR cards/wk.
    const CLASS_BREAK_START_MS = Date.UTC(2026, 11, 20);
    const CLASS_BREAK_END_MS = Date.UTC(2027, 0, 6);
    const studiesJp = studiedLanguages.includes("JP");
    const studiesFr = studiedLanguages.includes("FR");
    const jpDailyInflow = studiesJp ? 35 / 7 : 0;
    const frDailyInflow = studiesFr ? 28.5 / 7 : 0;

    // Simulate shared daily new-card cap across JP + FR so once the smaller backlog finishes,
    // remaining daily slots roll over to the other language (guaranteeing max(JP, FR) === All).
    let remJp = studiesJp ? jpUnseen : 0;
    let remFr = studiesFr ? frUnseen : 0;
    let jpDoneDay = remJp <= 0 ? 0 : -1;
    let frDoneDay = remFr <= 0 ? 0 : -1;

    const MAX_SIM_DAYS = 2500;
    for (let day = 1; day <= MAX_SIM_DAYS && (remJp > 0 || remFr > 0); day += 1) {
      const dayMs = nowMs + (day - 1) * 86_400_000;
      const inBreak = dayMs >= CLASS_BREAK_START_MS && dayMs < CLASS_BREAK_END_MS;
      const jpIn = inBreak ? 0 : jpDailyInflow;
      const frIn = inBreak ? 0 : frDailyInflow;

      let cap = DAILY_NEW_CARDS_CAP;
      // Ongoing weekly classes for a finished language still consume their share of the daily cap
      if (remJp <= 0 && jpIn > 0) cap = Math.max(0.5, cap - jpIn);
      if (remFr <= 0 && frIn > 0) cap = Math.max(0.5, cap - frIn);

      if (remJp > 0 && remFr > 0) {
        const half = cap / 2;
        const jpNeed = remJp + jpIn;
        const frNeed = remFr + frIn;
        const jpTake = Math.min(jpNeed, half);
        const frTake = Math.min(frNeed, half);
        const leftover = cap - jpTake - frTake;

        remJp = jpNeed - jpTake;
        remFr = frNeed - frTake;
        if (leftover > 0) {
          if (remJp > 0) remJp = Math.max(0, remJp - leftover);
          else if (remFr > 0) remFr = Math.max(0, remFr - leftover);
        }
      } else if (remJp > 0) {
        remJp = Math.max(0, remJp + jpIn - cap);
      } else if (remFr > 0) {
        remFr = Math.max(0, remFr + frIn - cap);
      }

      if (jpDoneDay === -1 && remJp <= 0.001) {
        remJp = 0;
        jpDoneDay = day;
      }
      if (frDoneDay === -1 && remFr <= 0.001) {
        remFr = 0;
        frDoneDay = day;
      }
    }

    const daysToIntroduce =
      effectiveTextbookLangFilter === "JP"
        ? jpDoneDay === -1
          ? MAX_SIM_DAYS
          : jpDoneDay
        : effectiveTextbookLangFilter === "FR"
          ? frDoneDay === -1
            ? MAX_SIM_DAYS
            : frDoneDay
          : Math.max(
              jpDoneDay === -1 ? MAX_SIM_DAYS : jpDoneDay,
              frDoneDay === -1 ? MAX_SIM_DAYS : frDoneDay
            );

    const remainingInFlight = Math.max(0, target - masteredCount - unseenCount);
    // 95% FSRS mastery follows ~18 days after the final new card is introduced
    const estimatedDays =
      unseenCount > 0
        ? daysToIntroduce + 18
        : Math.min(21, Math.max(7, Math.ceil(remainingInFlight / 5) + 7));

    const targetDate = new Date(nowMs + estimatedDays * 86_400_000);
    const monthLabel = `~${targetDate.toLocaleDateString(isPt ? "pt-BR" : "en-US", {
      month: "short",
      year: "numeric",
    })}`;
    const months = estimatedDays / 30.4;
    const durationLabel =
      months < 1.5
        ? isPt
          ? `~${Math.max(1, Math.round(estimatedDays / 7))} sem.`
          : `~${Math.max(1, Math.round(estimatedDays / 7))} wk`
        : isPt
          ? `~${months.toFixed(1).replace(".", ",")} meses`
          : `~${months.toFixed(1)} mo`;

    return { done: false as const, monthLabel, durationLabel };
  }, [isAdmin, textbookItems, aiAllowed, state.reviewStates, effectiveTextbookLangFilter, studiedLanguages, nowMs, isPt]);

  const stageHorizons = useMemo(() => {
    if (
      effectiveTextbookLangFilter === "NONE" ||
      (studiedLanguages.length > 1 && effectiveTextbookLangFilter !== "ALL")
    ) {
      return { sprint: null, vocab: null };
    }
    const defiItemStatus = buildDefiItemStatusMap(
      textbookItems,
      state.unitStates,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons
    );

    let otherLangHasUnseen = false;
    let totalReps = 0;
    let totalLapses = 0;
    let sprintRootedInFlightMax = 0;
    let vocabRootedInFlightMax = 0;
    let hasSprintRootedInFlight = false;
    let hasVocabRootedInFlight = false;
    let hasSprintUnrooted = false;
    let hasVocabUnrooted = false;
    let sprintMasteredInFlightMax = 0;
    let vocabMasteredInFlightMax = 0;
    let hasSprintMasteredInFlight = false;
    let hasVocabMasteredInFlight = false;

    for (const item of textbookItems) {
      if (isStudyStreamExcludedType(item.exerciseType)) continue;
      if (!aiAllowed && isAiOnlyExerciseType(item.exerciseType)) continue;
      const rev = Object.hasOwn(state.reviewStates, item.id)
        ? state.reviewStates[item.id]
        : undefined;
      const isUnseen = isNewStudyItem(rev);

      const status =
        defiItemStatus.get(item.id) ??
        (Object.hasOwn(state.unitStates, item.unitId) ? state.unitStates[item.unitId] : "locked");
      if (status === "vocab_prep" && item.exerciseType !== "vocab") continue;

      if (effectiveTextbookLangFilter !== "ALL" && item.language !== effectiveTextbookLangFilter) {
        if (isUnseen && status !== "locked" && studiedLanguages.includes(item.language)) {
          otherLangHasUnseen = true;
        }
        continue;
      }

      const reps = rev && !isUnseen ? Math.max(0, rev.fsrsCard?.reps ?? 0) : 0;
      const lapses =
        rev && !isUnseen
          ? Math.max(0, Math.min(reps, rev.fsrsCard?.lapses ?? rev.lapseCount ?? 0))
          : 0;
      if (rev && !isUnseen) {
        totalReps += reps;
        totalLapses += lapses;
      }

      if (status !== "sprint" && status !== "vocab_prep") continue;
      if (!rev || isUnseen) continue;
      const rightCount = Math.min(SPRINT_MASTERY_THRESHOLD, Math.max(0, rev.sprintRightCount ?? 0));
      if (rightCount >= SPRINT_MASTERY_THRESHOLD) continue;

      const dueRaw = rev.fsrsCard?.due;
      const dueMs = dueRaw instanceof Date ? dueRaw.getTime() : Date.parse(String(dueRaw ?? ""));
      const daysUntilDue = Number.isFinite(dueMs) ? Math.max(0, (dueMs - nowMs) / 86_400_000) : 0;

      // Mastered (4x Right) remaining days
      const masteredRampAfterNext =
        rightCount === 3 ? 0 : rightCount === 2 ? 7 : rightCount === 1 ? 14 : 21;
      const masteredRemainingDays = daysUntilDue + masteredRampAfterNext;
      if (status === "sprint") {
        hasSprintMasteredInFlight = true;
        if (masteredRemainingDays > sprintMasteredInFlightMax) {
          sprintMasteredInFlightMax = masteredRemainingDays;
        }
      } else {
        hasVocabMasteredInFlight = true;
        if (masteredRemainingDays > vocabMasteredInFlightMax) {
          vocabMasteredInFlightMax = masteredRemainingDays;
        }
      }

      // Rooted (2x Right) remaining days
      if (rightCount < LESSON_ROOTED_THRESHOLD) {
        // Keep the stage horizon on "mastered" if this card already reached rooted once
        // (reps - lapses >= 2) and only dipped due to a lapse.
        const everRooted = Math.max(0, reps - lapses) >= LESSON_ROOTED_THRESHOLD;
        if (!everRooted) {
          if (status === "sprint") hasSprintUnrooted = true;
          else hasVocabUnrooted = true;
        }
        const rootedRampAfterNext = rightCount === 1 ? 0 : 4;
        const rootedRemainingDays = daysUntilDue + rootedRampAfterNext;
        if (status === "sprint") {
          hasSprintRootedInFlight = true;
          if (rootedRemainingDays > sprintRootedInFlightMax) {
            sprintRootedInFlightMax = rootedRemainingDays;
          }
        } else {
          hasVocabRootedInFlight = true;
          if (rootedRemainingDays > vocabRootedInFlightMax) {
            vocabRootedInFlightMax = rootedRemainingDays;
          }
        }
      }
    }

    // Bayesian-smoothed observed accuracy (prior: 85% with weight 20 reps)
    const accuracyRate = (totalReps - totalLapses + 17) / (totalReps + 20);

    // Observed active study days per week over the last 14 days
    const calendar = state.settings.studyCalendar ?? {};
    let activeDays14 = 0;
    let earliestActiveOffset = 0;
    for (let offset = 0; offset < 14; offset += 1) {
      const iso = todayIsoDate(new Date(nowMs - offset * 86_400_000));
      if ((calendar[iso]?.cardsReviewed ?? 0) > 0) {
        activeDays14 += 1;
        earliestActiveOffset = offset;
      }
    }
    const observedWindow = Math.max(7, earliestActiveOffset + 1);
    const activeDaysPerWeek =
      activeDays14 >= 3
        ? Math.min(7, Math.max(2.5, (activeDays14 / Math.min(14, observedWindow)) * 7))
        : 7;

    const dailyPace =
      effectiveTextbookLangFilter !== "ALL" && studiedLanguages.length > 1 && otherLangHasUnseen
        ? DAILY_NEW_CARDS_CAP / 2
        : DAILY_NEW_CARDS_CAP;

    const buildStageHorizon = (target: "sprint" | "vocab") => {
      const total = target === "sprint" ? stats.sprint : stats.vocabPrep;
      if (total <= 0) return null;
      const targetUnreviewed = target === "sprint" ? stats.sprintUnreviewed : stats.vocabPrepUnreviewed;
      const targetSteps = target === "sprint" ? stats.sprintSteps : stats.vocabPrepSteps;
      const allRooted =
        targetUnreviewed === 0 &&
        (target === "sprint" ? !hasSprintUnrooted : !hasVocabUnrooted);
      const milestone: "rooted" | "graduated" = allRooted ? "graduated" : "rooted";
      const inFlightMaxDays =
        milestone === "rooted"
          ? target === "sprint"
            ? hasSprintRootedInFlight
              ? sprintRootedInFlightMax
              : undefined
            : hasVocabRootedInFlight
              ? vocabRootedInFlightMax
              : undefined
          : target === "sprint"
            ? hasSprintMasteredInFlight
              ? sprintMasteredInFlightMax
              : undefined
            : hasVocabMasteredInFlight
              ? vocabMasteredInFlightMax
              : undefined;

      const estimatedDays = estimateStageGraduationDays({
        target,
        sprintUnreviewed: stats.sprintUnreviewed,
        vocabUnreviewed: stats.vocabPrepUnreviewed,
        maintUnreviewed: stats.unreviewed,
        targetSteps,
        milestone,
        dailyNewCap: dailyPace,
        accuracyRate,
        activeDaysPerWeek,
        inFlightMaxDays,
      });
      if (estimatedDays <= 0) return null;

      const targetDate = new Date(nowMs + estimatedDays * 86_400_000);
      const dateLabel = `~${targetDate.toLocaleDateString(
        isPt ? "pt-BR" : "en-US",
        estimatedDays <= 180
          ? { month: "short", day: "numeric" }
          : { month: "short", year: "numeric" }
      )}`;
      const months = estimatedDays / 30.4;
      const durationLabel =
        estimatedDays < 14
          ? `~${estimatedDays} d`
          : months < 1.5
            ? isPt
              ? `~${Math.max(1, Math.round(estimatedDays / 7))} sem.`
              : `~${Math.max(1, Math.round(estimatedDays / 7))} wk`
            : isPt
              ? `~${months.toFixed(1).replace(".", ",")} meses`
              : `~${months.toFixed(1)} mo`;

      return { dateLabel, durationLabel, milestone };
    };

    return {
      sprint: buildStageHorizon("sprint"),
      vocab: buildStageHorizon("vocab"),
    };
  }, [
    effectiveTextbookLangFilter,
    studiedLanguages,
    textbookItems,
    aiAllowed,
    state.unitStates,
    state.reviewStates,
    state.settings.defiUnlockedLessons,
    state.settings.defiSprintLessons,
    state.settings.defiVocabPrepLessons,
    state.settings.studyCalendar,
    stats,
    nowMs,
    isPt,
  ]);

  const externalStats = useMemo(() => {
    let weakSpots = 0;
    let active = 0;
    let perennials = 0;
    let unreviewed = 0;

    for (const entry of externalEntries) {
      if (effectiveRootsLang !== "ALL" && entry.languageTag !== effectiveRootsLang) {
        continue;
      }
      const rev = entry.review;
      if (isNewStudyItem(rev)) {
        unreviewed += 1;
        continue;
      }
      const { isRecent, isRecurring } = resolveWeakSpotFlags(rev, "maintenance");
      if (isRecent || isRecurring) {
        weakSpots += 1;
      } else if ((rev?.fsrsCard?.scheduled_days ?? 0) >= MASTERED_INTERVAL_DAYS) {
        perennials += 1;
      } else {
        active += 1;
      }
    }

    const reviewed = weakSpots + active + perennials;
    const total = reviewed + unreviewed;
    return {
      weakSpots,
      active,
      perennials,
      unreviewed,
      reviewed,
      total,
    };
  }, [effectiveRootsLang, externalEntries]);

  const totalUnfiltered =
    (textbookStatsByCoreLang.JP?.totalUnlocked ?? 0) +
    (textbookStatsByCoreLang.FR?.totalUnlocked ?? 0) +
    externalEntries.length;
  if (totalUnfiltered === 0) return null;

  const allTotal = stats.totalUnlocked + (showExternal ? externalStats.total : 0);

  const reviewedMaintTotal = stats.known + stats.maintenance + stats.weakSpots;
  const maintTotal = reviewedMaintTotal + stats.unreviewed;
  const vocabReviewed = Math.max(0, stats.vocabPrep - stats.vocabPrepUnreviewed);
  const sprintReviewed = Math.max(0, stats.sprint - stats.sprintUnreviewed);
  const allReviewed =
    vocabReviewed +
    sprintReviewed +
    reviewedMaintTotal +
    (showExternal ? externalStats.reviewed : 0);
  const allUnreviewed =
    stats.unreviewed +
    stats.sprintUnreviewed +
    stats.vocabPrepUnreviewed +
    (showExternal ? externalStats.unreviewed : 0);

  const [wVocabAll, wSprintAll, wMaintAll, wExternalAll] = computeBarWidths(
    [
      vocabReviewed,
      sprintReviewed,
      reviewedMaintTotal,
      showExternal ? externalStats.reviewed : 0,
      allUnreviewed,
    ],
    allTotal
  );

  const tabOptions: Array<{ key: RootsTab; label: string }> = [
    { key: "all", label: isPt ? "Todos" : "All" },
    { key: "vocab", label: "Vocab" },
    { key: "sprint", label: "Sprint" },
    { key: "maint", label: isPt ? "Manut." : "Maint" },
    ...(showExternal ? [{ key: "external" as const, label: isPt ? "Externo" : "External" }] : []),
  ];

  const activeTotal =
    effectiveTab === "all"
      ? allTotal
      : effectiveTab === "maint"
        ? maintTotal
        : effectiveTab === "sprint"
          ? stats.sprint
          : effectiveTab === "vocab"
            ? stats.vocabPrep
            : externalStats.total;

  const activeReviewed =
    effectiveTab === "all"
      ? allReviewed
      : effectiveTab === "maint"
        ? reviewedMaintTotal
        : effectiveTab === "sprint"
          ? sprintReviewed
          : effectiveTab === "vocab"
            ? vocabReviewed
            : externalStats.reviewed;

  const renderLifecycleBreakdown = (params: {
    weakSpots: number;
    active: number;
    perennials: number;
    unreviewed: number;
    emptyLabel: string;
  }) => {
    const total =
      params.weakSpots + params.active + params.perennials + params.unreviewed;
    if (total === 0) {
      return (
        <p className="py-1 text-xs text-[var(--nook-ink-muted)]">
          {params.emptyLabel}
        </p>
      );
    }
    const [wPerennials, wActive, wWeakSpots] = computeBarWidths(
      [params.perennials, params.active, params.weakSpots, params.unreviewed],
      total
    );

    return (
      <>
        <div
          className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
          role="img"
          aria-label={isPt ? `${total} cartões` : `${total} cards`}
        >
          {wWeakSpots > 0 && (
            <div
              style={{ width: `${wWeakSpots}%`, backgroundColor: ramp[3] }}
              title={`${isPt ? "Pontos de atenção" : "Weak spots"}: ${params.weakSpots}`}
            />
          )}
          {wActive > 0 && (
            <div
              style={{ width: `${wActive}%`, backgroundColor: ramp[2] }}
              title={`${isPt ? "Ativos" : "Active"}: ${params.active}`}
            />
          )}
          {wPerennials > 0 && (
            <div
              style={{ width: `${wPerennials}%`, backgroundColor: ramp[0] }}
              title={`${isPt ? "Perenes" : "Perennials"}: ${params.perennials}`}
            />
          )}
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: ramp[3] }}
              />
              <span className="truncate">{isPt ? "Pontos de atenção" : "Weak spots"}</span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                ({formatPct(params.weakSpots, total, locale)})
              </span>
            </span>
            <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
              {formatNum(params.weakSpots, locale)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: ramp[2] }}
              />
              <span className="truncate">{isPt ? "Ativos" : "Active"}</span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                ({formatPct(params.active, total, locale)})
              </span>
            </span>
            <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
              {formatNum(params.active, locale)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: ramp[0] }}
              />
              <span className="truncate">{isPt ? "Perenes" : "Perennials"}</span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                ({formatPct(params.perennials, total, locale)})
              </span>
            </span>
            <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
              {formatNum(params.perennials, locale)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink-muted)]">
              <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--nook-border-strong)] bg-transparent" />
              <span className="truncate">{isPt ? "Não revisados" : "Unreviewed"}</span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                ({formatPct(params.unreviewed, total, locale)})
              </span>
            </span>
            <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
              {formatNum(params.unreviewed, locale)}
            </span>
          </div>
        </div>
      </>
    );
  };

  const renderStepBreakdown = (
    unreviewedCount: number,
    steps: [number, number, number, number],
    total: number,
    horizon?: {
      title: string;
      subtitle: string;
      dateLabel: string;
      durationLabel: string;
    } | null
  ) => {
    if (total === 0) {
      return (
        <p className="py-1 text-xs text-[var(--nook-ink-muted)]">
          {isPt ? "Nenhum cartão nesta etapa agora." : "No cards in this stage right now."}
        </p>
      );
    }
    const stepCounts = Array.from(
      { length: SPRINT_MASTERY_THRESHOLD },
      (_, idx) => steps[idx] ?? 0
    );
    const widths = computeBarWidths([...stepCounts, unreviewedCount], total);
    const stepColors = [ramp[4], ramp[1], ramp[2], ramp[0]];
    const activeSteps = stepCounts.map((count, idx) => ({
      idx,
      label:
        idx === 0
          ? isPt
            ? "Errados"
            : "Missed"
          : `${idx}/${SPRINT_MASTERY_THRESHOLD}`,
      mono: idx > 0,
      count,
      color: stepColors[idx] ?? ramp[0],
      width: widths[idx] ?? 0,
    }));

    return (
      <div className="space-y-3">
        <div
          className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
          role="img"
          aria-label={isPt ? `${total} cartões` : `${total} cards`}
        >
          {activeSteps.map((s) =>
            s.width > 0 ? (
              <div
                key={s.idx}
                style={{ width: `${s.width}%`, backgroundColor: s.color }}
                title={`${s.label}: ${s.count}`}
              />
            ) : null
          )}
        </div>

        <div className="space-y-1.5 text-xs">
          {activeSteps.map((s) => (
            <div key={s.idx} className="flex items-center justify-between gap-2 py-0.5">
              <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className={s.mono ? "truncate font-mono" : "truncate"}>{s.label}</span>
                <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                  ({formatPct(s.count, total, locale)})
                </span>
              </span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                {formatNum(s.count, locale)}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink-muted)]">
              <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--nook-border-strong)] bg-transparent" />
              <span className="truncate">{isPt ? "Não revisados" : "Unreviewed"}</span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                ({formatPct(unreviewedCount, total, locale)})
              </span>
            </span>
            <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
              {formatNum(unreviewedCount, locale)}
            </span>
          </div>
        </div>

        {horizon && (
          <div className="flex items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-3 text-xs">
            <div className="min-w-0">
              <div className="font-medium text-[var(--nook-ink)]">{horizon.title}</div>
              <div className="text-[11px] text-[var(--nook-ink-muted)]">{horizon.subtitle}</div>
            </div>
            <span className="shrink-0 font-mono font-medium tabular-nums text-[var(--nook-accent)]">
              {horizon.dateLabel}{" "}
              <span className="font-normal text-[var(--nook-ink-muted)]">
                ({horizon.durationLabel})
              </span>
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="space-y-3">
      {/* Outside-the-card section heading matching Almanac, Tending now, and Greenhouse */}
      <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
        {isPt ? "Raízes" : "Roots"}
      </h2>

      <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
        {/* Quiet tabs on left, compact native Nook language dropdown on right */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-0.5 sm:gap-1" role="tablist">
            {tabOptions.map((opt, idx) => {
              const active = effectiveTab === opt.key;
              return (
                <Fragment key={opt.key}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setTab(opt.key);
                      saveGardenRootsTab(opt.key);
                      setLangMenuOpen(false);
                    }}
                    className="whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium transition-colors sm:px-2"
                    style={
                      active
                        ? {
                            backgroundColor: "var(--nook-accent-soft)",
                            borderColor: "var(--nook-accent-border)",
                            color: accentHex,
                          }
                        : {
                            backgroundColor: "transparent",
                            borderColor: "transparent",
                            color: "var(--nook-ink-muted)",
                          }
                    }
                  >
                    {opt.label}
                  </button>
                  {idx === 0 && (
                    <span
                      aria-hidden="true"
                      className="mx-0.5 h-3.5 w-px shrink-0 bg-[var(--nook-border)] sm:mx-1"
                    />
                  )}
                </Fragment>
              );
            })}
          </div>

          {availableTabLanguages.length > 1 && (
            <div ref={langMenuRef} className="relative shrink-0">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label={isPt ? "Filtrar por idioma" : "Filter by language"}
                onClick={() => setLangMenuOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center justify-between gap-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] focus:border-[var(--nook-accent-border)] focus:outline-none sm:rounded-xl sm:px-2.5 sm:py-1 sm:text-[11.5px]"
              >
                <span className="whitespace-nowrap">
                  {effectiveRootsLang === "ALL"
                    ? isPt
                      ? "Todos"
                      : "All"
                    : effectiveRootsLang}
                </span>
                <svg
                  className={`shrink-0 text-[var(--nook-ink-muted)] transition-transform duration-150 ${
                    langMenuOpen ? "rotate-180" : ""
                  }`}
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={isPt ? "Idiomas" : "Languages"}
                  className="absolute right-0 top-full z-20 mt-1.5 w-28 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-1 shadow-lg"
                >
                  {["ALL", ...availableTabLanguages].map((lang) => {
                    const active = effectiveRootsLang === lang;
                    const label = lang === "ALL" ? (isPt ? "Todos" : "All") : lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setRootsLangFilter(lang);
                          setLangMenuOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          active
                            ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                            : "text-[var(--nook-ink)] hover:bg-[var(--nook-surface-2)]"
                        }`}
                      >
                        <span>{label}</span>
                        {active && (
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="font-mono text-xs tabular-nums text-[var(--nook-ink-muted)]">
            {formatNum(activeReviewed, locale)}/{formatNum(activeTotal, locale)} (
            {formatPct(activeReviewed, activeTotal, locale)}){" "}
            {isPt ? "revisados" : "reviewed"}
          </span>
        </div>

        {effectiveTab === "all" && (
          <div className="space-y-3">
            {/* Solid sage-green bar for reviewed cards with empty track for unreviewed */}
            <div
              className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
              role="img"
              aria-label={
                isPt
                  ? `${allTotal} cartões no total, ${allUnreviewed} não revisados`
                  : `${allTotal} total cards, ${allUnreviewed} unreviewed`
              }
            >
              {wVocabAll > 0 && (
                <div
                  style={{ width: `${wVocabAll}%`, backgroundColor: ramp[0] }}
                  title={`${isPt ? "Vocabulário" : "Vocab prep"}: ${vocabReviewed}/${stats.vocabPrep}`}
                />
              )}
              {wSprintAll > 0 && (
                <div
                  style={{ width: `${wSprintAll}%`, backgroundColor: ramp[2] }}
                  title={`Sprint: ${sprintReviewed}/${stats.sprint}`}
                />
              )}
              {wMaintAll > 0 && (
                <div
                  style={{ width: `${wMaintAll}%`, backgroundColor: ramp[3] }}
                  title={`${isPt ? "Manutenção" : "Maintenance"}: ${reviewedMaintTotal}/${maintTotal}`}
                />
              )}
              {showExternal && wExternalAll > 0 && (
                <div
                  style={{ width: `${wExternalAll}%`, backgroundColor: ramp[1] }}
                  title={`${isPt ? "Externo" : "External"}: ${externalStats.reviewed}/${externalStats.total}`}
                />
              )}
            </div>

            {/* Borderless top-level rows showing bucket share and reviewed/total progress */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2 py-0.5">
                <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: ramp[0] }}
                  />
                  <span className="truncate">{isPt ? "Vocabulário" : "Vocab prep"}</span>
                  <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                    ({formatPct(stats.vocabPrep, allTotal, locale)})
                  </span>
                </span>
                <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                  {formatNum(vocabReviewed, locale)}
                  <span className="text-[var(--nook-ink-muted)]">
                    /{formatNum(stats.vocabPrep, locale)} (
                    {formatPct(vocabReviewed, stats.vocabPrep, locale)})
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-0.5">
                <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: ramp[2] }}
                  />
                  <span className="truncate">Sprint</span>
                  <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                    ({formatPct(stats.sprint, allTotal, locale)})
                  </span>
                </span>
                <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                  {formatNum(sprintReviewed, locale)}
                  <span className="text-[var(--nook-ink-muted)]">
                    /{formatNum(stats.sprint, locale)} (
                    {formatPct(sprintReviewed, stats.sprint, locale)})
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-0.5">
                <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: ramp[3] }}
                  />
                  <span className="truncate">{isPt ? "Manutenção" : "Maintenance"}</span>
                  <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                    ({formatPct(maintTotal, allTotal, locale)})
                  </span>
                </span>
                <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                  {formatNum(reviewedMaintTotal, locale)}
                  <span className="text-[var(--nook-ink-muted)]">
                    /{formatNum(maintTotal, locale)} (
                    {formatPct(reviewedMaintTotal, maintTotal, locale)})
                  </span>
                </span>
              </div>

              {showExternal && (
                <div className="flex items-center justify-between gap-2 py-0.5">
                  <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: ramp[1] }}
                    />
                    <span className="truncate">{isPt ? "Externo" : "External"}</span>
                    <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                      ({formatPct(externalStats.total, allTotal, locale)})
                    </span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                    {formatNum(externalStats.reviewed, locale)}
                    <span className="text-[var(--nook-ink-muted)]">
                      /{formatNum(externalStats.total, locale)} (
                      {formatPct(externalStats.reviewed, externalStats.total, locale)})
                    </span>
                  </span>
                </div>
              )}
            </div>

            {isAdmin && masteryHorizon && (
              <div className="flex items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-3 text-xs">
                <div className="min-w-0">
                  <div className="font-medium text-[var(--nook-ink)]">
                    {isPt ? "Todos perenes" : "All perennial"}
                  </div>
                  <div className="text-[11px] text-[var(--nook-ink-muted)]">
                    {isPt ? "Inclui aulas semanais" : "Includes weekly classes"}
                  </div>
                </div>
                <span className="shrink-0 font-mono font-medium tabular-nums text-[var(--nook-accent)]">
                  {masteryHorizon.done ? (
                    isPt ? "Concluído ✓" : "Done ✓"
                  ) : (
                    <>
                      {masteryHorizon.monthLabel}{" "}
                      <span className="font-normal text-[var(--nook-ink-muted)]">
                        ({masteryHorizon.durationLabel})
                      </span>
                    </>
                  )}
                </span>
              </div>
            )}
          </div>
        )}

        {effectiveTab === "maint" && (
          <div className="space-y-3">
            {renderLifecycleBreakdown({
              weakSpots: stats.weakSpots,
              active: stats.maintenance,
              perennials: stats.known,
              unreviewed: stats.unreviewed,
              emptyLabel: isPt
                ? "Nenhum cartão em Manutenção ainda."
                : "No Maintenance cards yet.",
            })}
          </div>
        )}

        {effectiveTab === "sprint" &&
          renderStepBreakdown(
            stats.sprintUnreviewed,
            stats.sprintSteps,
            stats.sprint,
            stageHorizons.sprint
              ? {
                  title:
                    stageHorizons.sprint.milestone === "graduated"
                      ? isPt
                        ? "Sprint dominado"
                        : "Sprint mastered"
                      : isPt
                        ? "Sprint enraizado"
                        : "Sprint rooted",
                  subtitle: isPt
                    ? "Ajusta ao seu ritmo e precisão"
                    : "Adapts to your pace and accuracy",
                  dateLabel: stageHorizons.sprint.dateLabel,
                  durationLabel: stageHorizons.sprint.durationLabel,
                }
              : null
          )}

        {effectiveTab === "vocab" &&
          renderStepBreakdown(
            stats.vocabPrepUnreviewed,
            stats.vocabPrepSteps,
            stats.vocabPrep,
            stageHorizons.vocab
              ? {
                  title:
                    stageHorizons.vocab.milestone === "graduated"
                      ? isPt
                        ? "Vocabulário dominado"
                        : "Vocab mastered"
                      : isPt
                        ? "Vocabulário enraizado"
                        : "Vocab rooted",
                  subtitle: isPt
                    ? "Ajusta ao seu ritmo e precisão"
                    : "Adapts to your pace and accuracy",
                  dateLabel: stageHorizons.vocab.dateLabel,
                  durationLabel: stageHorizons.vocab.durationLabel,
                }
              : null
          )}

        {showExternal && effectiveTab === "external" && (
          <div className="space-y-3">
            {renderLifecycleBreakdown({
              weakSpots: externalStats.weakSpots,
              active: externalStats.active,
              perennials: externalStats.perennials,
              unreviewed: externalStats.unreviewed,
              emptyLabel: isPt
                ? "Nenhum cartão externo ainda."
                : "No external cards yet.",
            })}
          </div>
        )}
      </div>
    </section>
  );
}
