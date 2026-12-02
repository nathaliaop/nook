"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CHAT_PROMPT_PREFIX } from "@/components/essays/ChatPracticePanel";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import {
  DAILY_EFFORT_TARGET,
  isCompletedChatEntry,
  startOfIsoWeekMs,
  WEEKLY_CHAT_GOAL,
} from "@/lib/garden";

function getCompactDailyStatus(
  effortPoints: number,
  isPt: boolean
): string | null {
  if (effortPoints <= 0) return null;
  const ratio = effortPoints / DAILY_EFFORT_TARGET;
  if (ratio >= 1) return null;
  if (ratio >= 0.75) return isPt ? "Quase lá" : "Almost there";
  if (ratio >= 0.35) return isPt ? "Crescendo bem" : "Growing nicely";
  return isPt ? "Começando" : "Just started";
}

interface RhythmRowProps {
  href: string;
  label: string;
  done: boolean;
  meta?: string | null;
}

function RhythmRow({ href, label, done, meta }: RhythmRowProps) {
  return (
    <Link
      href={href}
      className="group -mx-1.5 flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-[var(--nook-surface-2)]/40"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
            done
              ? "border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
              : "border border-[var(--nook-border-strong)] bg-transparent text-transparent"
          }`}
        >
          ✓
        </span>
        <span
          className={`truncate transition-colors ${
            done
              ? "text-[var(--nook-ink-muted)] line-through decoration-[var(--nook-border-strong)]"
              : "text-[var(--nook-ink)] group-hover:text-[var(--nook-accent)]"
          }`}
        >
          {label}
        </span>
      </span>

      {meta ? (
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--nook-ink-subtle)]">
          {meta}
        </span>
      ) : null}
    </Link>
  );
}

/**
 * Calm, read-only auto-checking Garden Rhythm checklist.
 * Never allows manual toggling; each row jumps straight to its study surface.
 */
export function GardenRhythmCard() {
  const { state, readingProgress, nowMs } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const todayKey = useMemo(
    () => resolveEffectiveStudyDate(state.dailyEffort, now),
    [state.dailyEffort, now]
  );

  const todayEffort =
    state.dailyEffort.studyDate === todayKey ? state.dailyEffort.effortPoints : 0;
  const studyDone =
    (state.dailyEffort.studyDate === todayKey && state.dailyEffort.dailyStageAwarded) ||
    todayEffort >= DAILY_EFFORT_TARGET;
  const studyStatus = studyDone ? null : getCompactDailyStatus(todayEffort, isPt);

  const todayCal = state.settings.studyCalendar?.[todayKey];
  const readDone =
    readingProgress.lastShortReadRewardDate === todayKey ||
    Boolean(todayCal?.activities?.some((a) => a.kind === "read"));
  const watchDone =
    Boolean(todayCal?.watchRewardAwarded) ||
    Boolean(todayCal?.activities?.some((a) => a.kind === "watch"));

  const weekStartMs = useMemo(() => startOfIsoWeekMs(nowMs), [nowMs]);

  const chatsThisWeek = useMemo(
    () =>
      state.compositions.filter(
        (c) =>
          c.prompt.startsWith(CHAT_PROMPT_PREFIX) &&
          isCompletedChatEntry(c) &&
          new Date(c.createdAt).getTime() >= weekStartMs
      ).length,
    [state.compositions, weekStartMs]
  );
  const chatsDone = chatsThisWeek >= WEEKLY_CHAT_GOAL;

  const essayDone = useMemo(
    () =>
      state.compositions.some(
        (c) =>
          !c.prompt.startsWith(CHAT_PROMPT_PREFIX) &&
          new Date(c.createdAt).getTime() >= weekStartMs
      ),
    [state.compositions, weekStartMs]
  );

  return (
    <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
          {isPt ? "Ritmo" : "Rhythm"}
        </h2>
        <span className="text-[var(--nook-ink-subtle)]">
          {isPt ? "Toque para abrir" : "Tap any row to open"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
        {/* Today */}
        <div className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
          <div className="pb-0.5 font-medium text-[var(--nook-ink-subtle)]">
            {isPt ? "Hoje" : "Today"}
          </div>
          <RhythmRow
            href="/"
            label={isPt ? "Meta diária de estudo" : "Daily study goal"}
            done={studyDone}
            meta={studyStatus}
          />
          <RhythmRow
            href="/desk?tab=read"
            label={isPt ? "Ler uma história" : "Read a story"}
            done={readDone}
          />
          <RhythmRow
            href="/desk?tab=watch"
            label={isPt ? "Assistir a um vídeo" : "Watch a video"}
            done={watchDone}
          />
        </div>

        {/* This week (Desk tab order: Chat then Essays) */}
        <div className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3">
          <div className="pb-0.5 font-medium text-[var(--nook-ink-subtle)]">
            {isPt ? "Esta semana" : "This week"}
          </div>
          <RhythmRow
            href="/desk?tab=chat"
            label={isPt ? "Conversas por voz" : "Voice chats"}
            done={chatsDone}
            meta={chatsDone ? null : `${chatsThisWeek}/${WEEKLY_CHAT_GOAL}`}
          />
          <RhythmRow
            href="/desk?tab=essays"
            label={isPt ? "Redação semanal" : "Weekly essay"}
            done={essayDone}
          />
        </div>
      </div>
    </section>
  );
}
