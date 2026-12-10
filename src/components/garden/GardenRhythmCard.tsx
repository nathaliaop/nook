"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CHAT_PROMPT_PREFIX } from "@/components/essays/ChatPracticePanel";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import {
  countWeeklyCalendarActivities,
  DAILY_EFFORT_TARGET,
  isCompletedChatEntry,
  startOfIsoWeekMs,
  WEEKLY_CHAT_GOAL,
  WEEKLY_READ_GOAL,
  WEEKLY_WATCH_GOAL,
} from "@/lib/garden";

type RhythmIconKey = "water" | "sun" | "air" | "prune" | "compost";

function RhythmIcon({ kind, done }: { kind: RhythmIconKey; done: boolean }) {
  const cls = `h-3.5 w-3.5 shrink-0 transition-colors ${
    done
      ? "text-[var(--nook-ink-subtle)]"
      : "text-[var(--nook-ink-muted)] group-hover:text-[var(--nook-ink)]"
  }`;

  switch (kind) {
    case "water":
      return (
        <svg aria-hidden="true" className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.7l5.5 6.8a7 7 0 1 1-11 0L12 2.7z" />
        </svg>
      );
    case "sun":
      return (
        <svg aria-hidden="true" className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case "air":
      return (
        <svg aria-hidden="true" className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.6 4.6A2 2 0 1 1 11 8H2M17.6 8.6A2 2 0 1 1 19 12H2M12.6 19.4A2 2 0 1 0 14 16H2" />
        </svg>
      );
    case "prune":
      return (
        <svg aria-hidden="true" className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12" />
        </svg>
      );
    case "compost":
      return (
        <svg aria-hidden="true" className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z" />
          <path d="M2 21c0-3 1.9-5.5 5.1-6.7" />
        </svg>
      );
  }
}

interface RhythmRowProps {
  href: string;
  icon: RhythmIconKey;
  label: string;
  sublabel: string;
  done: boolean;
  meta?: string | null;
}

function RhythmRow({ href, icon, label, sublabel, done, meta }: RhythmRowProps) {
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
        <RhythmIcon kind={icon} done={done} />
        <span
          className={`truncate ${
            done ? "line-through decoration-[var(--nook-border-strong)]" : ""
          }`}
        >
          <span
            className={`font-medium transition-colors ${
              done
                ? "text-[var(--nook-ink-muted)]"
                : "text-[var(--nook-ink)] group-hover:text-[var(--nook-accent)]"
            }`}
          >
            {label}
          </span>{" "}
          <span className="text-[var(--nook-ink-muted)]">{sublabel}</span>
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
  const { state, nowMs } = useNook();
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

  const { reads: readsThisWeek, watches: watchesThisWeek } = useMemo(
    () => countWeeklyCalendarActivities(state.settings.studyCalendar, todayKey),
    [state.settings.studyCalendar, todayKey]
  );
  const readsDone = readsThisWeek >= WEEKLY_READ_GOAL;
  const watchesDone = watchesThisWeek >= WEEKLY_WATCH_GOAL;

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

  const essaysThisWeek = useMemo(
    () =>
      state.compositions.filter(
        (c) =>
          !c.prompt.startsWith(CHAT_PROMPT_PREFIX) &&
          new Date(c.createdAt).getTime() >= weekStartMs
      ).length,
    [state.compositions, weekStartMs]
  );
  const essayDone = essaysThisWeek >= 1;

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
        {isPt ? "Cultivo" : "Cultivation"}
      </h2>

      <div className="space-y-3 text-xs">
        {/* Today */}
        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="pb-0.5 font-medium text-[var(--nook-ink-subtle)]">
            {isPt ? "Hoje" : "Today"}
          </div>
          <RhythmRow
            href="/"
            icon="water"
            label={isPt ? "Água" : "Water"}
            sublabel={isPt ? "Meta diária de estudo" : "Daily study goal"}
            done={studyDone}
          />
        </div>

        {/* This week (Left column: passive Read & Watch; Right column: active Chat & Essays) */}
        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="pb-0.5 font-medium text-[var(--nook-ink-subtle)]">
            {isPt ? "Esta semana" : "This week"}
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <RhythmRow
                href="/desk?tab=read"
                icon="sun"
                label={isPt ? "Luz do sol" : "Sunlight"}
                sublabel={isPt ? "Leituras" : "Readings"}
                done={readsDone}
                meta={`${readsThisWeek}/${WEEKLY_READ_GOAL}`}
              />
              <RhythmRow
                href="/desk?tab=watch"
                icon="air"
                label={isPt ? "Ar fresco" : "Fresh air"}
                sublabel={isPt ? "Vídeos" : "Videos"}
                done={watchesDone}
                meta={`${watchesThisWeek}/${WEEKLY_WATCH_GOAL}`}
              />
            </div>
            <div className="space-y-1.5">
              <RhythmRow
                href="/desk?tab=chat"
                icon="prune"
                label={isPt ? "Poda" : "Pruning"}
                sublabel={isPt ? "Conversas" : "Voice chats"}
                done={chatsDone}
                meta={`${chatsThisWeek}/${WEEKLY_CHAT_GOAL}`}
              />
              <RhythmRow
                href="/desk?tab=essays"
                icon="compost"
                label={isPt ? "Adubo" : "Compost"}
                sublabel={isPt ? "Redação semanal" : "Weekly essay"}
                done={essayDone}
                meta={`${essaysThisWeek}/1`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
