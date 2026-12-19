"use client";

import { Fragment, useMemo, useState } from "react";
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
  SPRINT_MASTERY_THRESHOLD,
  todayIsoDate,
} from "@/lib/fsrs";
import {
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
} from "@/lib/koreader-study";
import {
  canonicalizeBcp47Tag,
  formatBcp47LanguageLabel,
  sanitizeKoreaderSyncSettings,
} from "@/lib/language-settings";

type RootsTab = "all" | "maint" | "sprint" | "vocab" | "stories" | "external";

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
  const showExternal = isAdmin && koreaderSync.enabled;

  const textbookItems = useMemo(
    () => allItems.filter((item) => !isReaderVocabStudyItem(item)),
    [allItems]
  );

  const storiesStats = useMemo(() => {
    const countsByLang = new Map<"FR" | "JP", { count: number; reviewed: number }>();
    let total = 0;
    let reviewed = 0;

    for (const item of allItems) {
      if (!isReaderVocabStudyItem(item)) continue;
      if (langFilter !== "ALL" && item.language !== langFilter) continue;
      total += 1;
      const isReviewed = !isNewStudyItem(state.reviewStates[item.id]);
      if (isReviewed) reviewed += 1;
      const prev = countsByLang.get(item.language) ?? { count: 0, reviewed: 0 };
      countsByLang.set(item.language, {
        count: prev.count + 1,
        reviewed: prev.reviewed + (isReviewed ? 1 : 0),
      });
    }

    const byLanguage = Array.from(countsByLang.entries())
      .map(([code, counts]) => ({
        tag: code,
        label:
          code === "FR"
            ? isPt
              ? "Francês"
              : "French"
            : isPt
              ? "Japonês"
              : "Japanese",
        count: counts.count,
        reviewed: counts.reviewed,
      }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

    return {
      total,
      reviewed,
      unreviewed: Math.max(0, total - reviewed),
      byLanguage,
    };
  }, [allItems, isPt, langFilter, state.reviewStates]);

  const showStories = storiesStats.total > 0;

  const [tab, setTab] = useState<RootsTab>("all");
  const effectiveTab: RootsTab =
    (!showExternal && tab === "external") || (!showStories && tab === "stories")
      ? "all"
      : tab;

  const stats = useMemo(
    () =>
      computeCardLifecycleStats({
        items: textbookItems,
        unitStates: state.unitStates,
        reviewStates: state.reviewStates,
        langFilter,
        aiEnabled: aiAllowed,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      }),
    [
      textbookItems,
      state.unitStates,
      state.reviewStates,
      langFilter,
      aiAllowed,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons,
    ]
  );

  const masteryHorizon = useMemo(() => {
    if (!isAdmin) return null;
    let totalCurriculum = 0;
    let masteredCount = 0;
    let unseenCount = 0;
    let otherLangUnseen = 0;

    for (const item of textbookItems) {
      if (isStudyStreamExcludedType(item.exerciseType)) continue;
      if (!aiAllowed && isAiOnlyExerciseType(item.exerciseType)) continue;
      const rev = Object.hasOwn(state.reviewStates, item.id)
        ? state.reviewStates[item.id]
        : undefined;
      const isUnseen = isNewStudyItem(rev);
      if (langFilter !== "ALL" && item.language !== langFilter) {
        if (isUnseen && studiedLanguages.includes(item.language)) {
          otherLangUnseen += 1;
        }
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

    const dailyPace =
      langFilter !== "ALL" && studiedLanguages.length > 1 && otherLangUnseen > 0
        ? DAILY_NEW_CARDS_CAP / 2
        : DAILY_NEW_CARDS_CAP;

    // Holiday break with no weekly classes: Dec 20, 2026 through Jan 5, 2027 (classes resume Jan 6, 2027).
    // Weekly inflow when classes are running: ~35 JP cards/wk (alternating kanji+vocab / grammar)
    // + ~28.5 FR cards/wk (1 Defi lesson/wk) = ~63.5 cards/wk (~9.07/day).
    const CLASS_BREAK_START_MS = Date.UTC(2026, 11, 20);
    const CLASS_BREAK_END_MS = Date.UTC(2027, 0, 6);
    const activeHorizonLangs =
      langFilter === "ALL" ? studiedLanguages : [langFilter];
    const weeklyInflowPerDay =
      ((activeHorizonLangs.includes("JP") ? 35 : 0) +
        (activeHorizonLangs.includes("FR") ? 28.5 : 0)) /
      7;
    const netPace = Math.max(0.5, dailyPace - weeklyInflowPerDay);

    let remaining = unseenCount;
    let daysToIntroduce = 0;

    // Phase 1: before holiday break (weekly classes active)
    if (remaining > 0 && nowMs < CLASS_BREAK_START_MS) {
      const daysBeforeBreak = Math.max(
        0,
        Math.ceil((CLASS_BREAK_START_MS - nowMs) / 86_400_000)
      );
      const introducedBeforeBreak = daysBeforeBreak * netPace;
      if (remaining <= introducedBeforeBreak) {
        daysToIntroduce += Math.ceil(remaining / netPace);
        remaining = 0;
      } else {
        daysToIntroduce += daysBeforeBreak;
        remaining -= introducedBeforeBreak;
      }
    }

    // Phase 2: during holiday break Dec 20 - Jan 5 (no weekly classes)
    if (remaining > 0 && nowMs < CLASS_BREAK_END_MS) {
      const breakStart = Math.max(nowMs, CLASS_BREAK_START_MS);
      const daysInBreak = Math.max(
        0,
        Math.ceil((CLASS_BREAK_END_MS - breakStart) / 86_400_000)
      );
      const introducedInBreak = daysInBreak * dailyPace;
      if (remaining <= introducedInBreak) {
        daysToIntroduce += Math.ceil(remaining / dailyPace);
        remaining = 0;
      } else {
        daysToIntroduce += daysInBreak;
        remaining -= introducedInBreak;
      }
    }

    // Phase 3: Jan 6, 2027 onward (weekly classes resumed)
    if (remaining > 0) {
      daysToIntroduce += Math.ceil(remaining / netPace);
    }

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
  }, [isAdmin, textbookItems, aiAllowed, state.reviewStates, langFilter, studiedLanguages, nowMs, isPt]);

  const stageHorizons = useMemo(() => {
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

      if (langFilter !== "ALL" && item.language !== langFilter) {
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
      langFilter !== "ALL" && studiedLanguages.length > 1 && otherLangHasUnseen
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
    langFilter,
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
    if (!showExternal || koreaderSync.languages.length === 0) {
      return {
        total: 0,
        reviewed: 0,
        unreviewed: 0,
        byLanguage: [] as Array<{ tag: string; label: string; count: number; reviewed: number }>,
      };
    }
    const allowedLanguages = new Set(koreaderSync.languages);
    const countsByLang = new Map<string, { count: number; reviewed: number }>();
    let total = 0;
    let reviewed = 0;

    for (const card of koreaderCards) {
      const canonical = canonicalizeBcp47Tag(card.language) ?? card.language;
      if (!allowedLanguages.has(canonical)) continue;
      if (langFilter === "JP" && koreaderCardMatchesCoreLanguage(canonical) !== "JP") {
        continue;
      }
      if (langFilter === "FR" && koreaderCardMatchesCoreLanguage(canonical) !== "FR") {
        continue;
      }
      total += 1;
      const cardRev = Object.hasOwn(state.reviewStates, card.external_id)
        ? state.reviewStates[card.external_id]
        : undefined;
      const isReviewed = !isNewStudyItem(cardRev);
      if (isReviewed) {
        reviewed += 1;
      }
      const prev = countsByLang.get(canonical) ?? { count: 0, reviewed: 0 };
      countsByLang.set(canonical, {
        count: prev.count + 1,
        reviewed: prev.reviewed + (isReviewed ? 1 : 0),
      });
    }

    const byLanguage = Array.from(countsByLang.entries())
      .map(([tag, counts]) => ({
        tag,
        label: formatBcp47LanguageLabel(tag, locale),
        count: counts.count,
        reviewed: counts.reviewed,
      }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

    return {
      total,
      reviewed,
      unreviewed: Math.max(0, total - reviewed),
      byLanguage,
    };
  }, [koreaderCards, koreaderSync.languages, langFilter, locale, showExternal, state.reviewStates]);

  const allTotal =
    stats.totalUnlocked +
    (showStories ? storiesStats.total : 0) +
    (showExternal ? externalStats.total : 0);
  if (allTotal === 0) return null;

  const reviewedMaintTotal = stats.known + stats.maintenance + stats.weakSpots;
  const maintTotal = reviewedMaintTotal + stats.unreviewed;
  const vocabReviewed = Math.max(0, stats.vocabPrep - stats.vocabPrepUnreviewed);
  const sprintReviewed = Math.max(0, stats.sprint - stats.sprintUnreviewed);
  const allReviewed =
    vocabReviewed +
    sprintReviewed +
    reviewedMaintTotal +
    (showStories ? storiesStats.reviewed : 0) +
    (showExternal ? externalStats.reviewed : 0);
  const allUnreviewed =
    stats.unreviewed +
    stats.sprintUnreviewed +
    stats.vocabPrepUnreviewed +
    (showStories ? storiesStats.unreviewed : 0) +
    (showExternal ? externalStats.unreviewed : 0);

  const [wVocabAll, wSprintAll, wMaintAll, wStoriesAll, wExternalAll] = computeBarWidths(
    [
      vocabReviewed,
      sprintReviewed,
      reviewedMaintTotal,
      showStories ? storiesStats.reviewed : 0,
      showExternal ? externalStats.reviewed : 0,
      allUnreviewed,
    ],
    allTotal
  );

  const [wPerennials, wActiveMaint, wWeakSpots] = computeBarWidths(
    [stats.known, stats.maintenance, stats.weakSpots, stats.unreviewed],
    maintTotal
  );

  const tabOptions: Array<{ key: RootsTab; label: string }> = [
    { key: "all", label: isPt ? "Todos" : "All" },
    { key: "vocab", label: "Vocab" },
    { key: "sprint", label: "Sprint" },
    { key: "maint", label: isPt ? "Manut." : "Maint" },
    ...(showStories ? [{ key: "stories" as const, label: isPt ? "Histórias" : "Stories" }] : []),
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
            : effectiveTab === "stories"
              ? storiesStats.total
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
            : effectiveTab === "stories"
              ? storiesStats.reviewed
              : externalStats.reviewed;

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

      <div className="space-y-3.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
        {/* Quiet tabs on left, active tab total aligned with numbers column on right */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1" role="tablist">
            {tabOptions.map((opt, idx) => {
              const active = effectiveTab === opt.key;
              return (
                <Fragment key={opt.key}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(opt.key)}
                    className="rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors"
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
                      className="mx-1 h-3.5 w-px bg-[var(--nook-border)]"
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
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
              {showStories && wStoriesAll > 0 && (
                <div
                  style={{ width: `${wStoriesAll}%`, backgroundColor: ramp[1] }}
                  title={`${isPt ? "Histórias" : "Stories"}: ${storiesStats.reviewed}/${storiesStats.total}`}
                />
              )}
              {showExternal && wExternalAll > 0 && (
                <div
                  style={{ width: `${wExternalAll}%`, backgroundColor: ramp[4] }}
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

              {showStories && (
                <div className="flex items-center justify-between gap-2 py-0.5">
                  <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: ramp[1] }}
                    />
                    <span className="truncate">{isPt ? "Histórias" : "Stories"}</span>
                    <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                      ({formatPct(storiesStats.total, allTotal, locale)})
                    </span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                    {formatNum(storiesStats.reviewed, locale)}
                    <span className="text-[var(--nook-ink-muted)]">
                      /{formatNum(storiesStats.total, locale)} (
                      {formatPct(storiesStats.reviewed, storiesStats.total, locale)})
                    </span>
                  </span>
                </div>
              )}

              {showExternal && (
                <div className="flex items-center justify-between gap-2 py-0.5">
                  <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: ramp[4] }}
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
            {maintTotal === 0 ? (
              <p className="py-1 text-xs text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Nenhum cartão em Manutenção ainda."
                  : "No Maintenance cards yet."}
              </p>
            ) : (
              <>
                <div
                  className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
                  role="img"
                  aria-label={isPt ? `${maintTotal} cartões` : `${maintTotal} cards`}
                >
                  {wWeakSpots > 0 && (
                    <div
                      style={{ width: `${wWeakSpots}%`, backgroundColor: ramp[3] }}
                      title={`${isPt ? "Pontos de atenção" : "Weak spots"}: ${stats.weakSpots}`}
                    />
                  )}
                  {wActiveMaint > 0 && (
                    <div
                      style={{ width: `${wActiveMaint}%`, backgroundColor: ramp[2] }}
                      title={`${isPt ? "Ativos" : "Active"}: ${stats.maintenance}`}
                    />
                  )}
                  {wPerennials > 0 && (
                    <div
                      style={{ width: `${wPerennials}%`, backgroundColor: ramp[0] }}
                      title={`${isPt ? "Perenes" : "Perennials"}: ${stats.known}`}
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
                        ({formatPct(stats.weakSpots, maintTotal, locale)})
                      </span>
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                      {formatNum(stats.weakSpots, locale)}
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
                        ({formatPct(stats.maintenance, maintTotal, locale)})
                      </span>
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                      {formatNum(stats.maintenance, locale)}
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
                        ({formatPct(stats.known, maintTotal, locale)})
                      </span>
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                      {formatNum(stats.known, locale)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink-muted)]">
                      <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--nook-border-strong)] bg-transparent" />
                      <span className="truncate">{isPt ? "Não revisados" : "Unreviewed"}</span>
                      <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                        ({formatPct(stats.unreviewed, maintTotal, locale)})
                      </span>
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                      {formatNum(stats.unreviewed, locale)}
                    </span>
                  </div>
                </div>
              </>
            )}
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

        {showStories && effectiveTab === "stories" && (
          <div className="space-y-3">
            {(() => {
              const langWidths = computeBarWidths(
                [
                  ...storiesStats.byLanguage.map((entry) => entry.reviewed),
                  storiesStats.unreviewed,
                ],
                storiesStats.total
              );
              return (
                <>
                  <div
                    className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
                    role="img"
                    aria-label={
                      isPt
                        ? `${storiesStats.total} palavras salvas das histórias, ${storiesStats.unreviewed} não revisadas`
                        : `${storiesStats.total} saved story words, ${storiesStats.unreviewed} unreviewed`
                    }
                  >
                    {storiesStats.byLanguage.map((entry, idx) =>
                      langWidths[idx] > 0 ? (
                        <div
                          key={entry.tag}
                          style={{
                            width: `${langWidths[idx]}%`,
                            backgroundColor: ramp[idx % ramp.length],
                          }}
                          title={`${entry.label}: ${entry.reviewed}/${entry.count}`}
                        />
                      ) : null
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {storiesStats.byLanguage.map((entry, idx) => (
                      <div key={entry.tag} className="flex items-center justify-between gap-2 py-0.5">
                        <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: ramp[idx % ramp.length] }}
                          />
                          <span className="truncate">{entry.label}</span>
                          <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--nook-ink-muted)]">
                            {entry.tag}
                          </span>
                          <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                            ({formatPct(entry.count, storiesStats.total, locale)})
                          </span>
                        </span>
                        <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                          {formatNum(entry.reviewed, locale)}
                          <span className="text-[var(--nook-ink-muted)]">
                            /{formatNum(entry.count, locale)} (
                            {formatPct(entry.reviewed, entry.count, locale)})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {showExternal && effectiveTab === "external" && (
          <div className="space-y-3">
            {externalStats.total === 0 ? (
              <p className="py-1 text-xs text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Nenhum cartão externo sincronizado ainda."
                  : "No external cards synced yet."}
              </p>
            ) : (() => {
              const langWidths = computeBarWidths(
                [
                  ...externalStats.byLanguage.map((entry) => entry.reviewed),
                  externalStats.unreviewed,
                ],
                externalStats.total
              );
              return (
                <>
                  <div
                    className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
                    role="img"
                    aria-label={
                      isPt
                        ? `${externalStats.total} cartões externos, ${externalStats.unreviewed} não revisados`
                        : `${externalStats.total} external cards, ${externalStats.unreviewed} unreviewed`
                    }
                  >
                    {externalStats.byLanguage.map((entry, idx) =>
                      langWidths[idx] > 0 ? (
                        <div
                          key={entry.tag}
                          style={{
                            width: `${langWidths[idx]}%`,
                            backgroundColor: ramp[idx % ramp.length],
                          }}
                          title={`${entry.label}: ${entry.reviewed}/${entry.count}`}
                        />
                      ) : null
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {externalStats.byLanguage.map((entry, idx) => (
                      <div key={entry.tag} className="flex items-center justify-between gap-2 py-0.5">
                        <span className="flex min-w-0 items-center gap-2 text-[var(--nook-ink)]">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: ramp[idx % ramp.length] }}
                          />
                          <span className="truncate">{entry.label}</span>
                          <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--nook-ink-muted)]">
                            {entry.tag}
                          </span>
                          <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink-muted)]">
                            ({formatPct(entry.count, externalStats.total, locale)})
                          </span>
                        </span>
                        <span className="shrink-0 font-mono tabular-nums text-[var(--nook-ink)]">
                          {formatNum(entry.reviewed, locale)}
                          <span className="text-[var(--nook-ink-muted)]">
                            /{formatNum(entry.count, locale)} (
                            {formatPct(entry.reviewed, entry.count, locale)})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>
    </section>
  );
}
