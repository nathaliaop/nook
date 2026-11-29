"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { getUnitMasteryStats } from "@/lib/fsrs";
import type { CurriculumUnit, Track } from "@/types/nook";

interface TextbookSection {
  track: Track;
  title: string;
  language: "JP" | "FR";
}

const TEXTBOOKS: TextbookSection[] = [
  { track: "mnn", title: "Minna no Nihongo 1 & 2", language: "JP" },
  { track: "bkb", title: "Basic Kanji Book Vol. 1", language: "JP" },
  { track: "defi", title: "Défi 1–3", language: "FR" },
];

export default function LessonsPage() {
  const router = useRouter();
  const {
    state,
    units,
    allItems,
    langFilter,
    weakSpots,
    toggleUnitStudied,
    setFocusUnitId,
  } = useNook();

  const visibleBooks = TEXTBOOKS.filter(
    (b) => langFilter === "ALL" || b.language === langFilter
  );

  const handleOpenLesson = (unit: CurriculumUnit) => {
    const status = state.unitStates[unit.id] ?? "locked";
    if (status === "locked") return;
    setFocusUnitId(unit.id);
    router.push("/");
  };

  return (
    <div className="space-y-6">
      {/* Transparent sage-green Weak spots card at the top */}
      <Link
        href="/weak-spots"
        className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-5 py-4 transition-colors hover:bg-[var(--nook-accent-row)]"
      >
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-[var(--nook-accent)]">
            Weak spots
          </div>
          <div className="text-xs text-[var(--nook-ink-muted)]">
            {weakSpots.length === 0
              ? "Everything looks steady right now"
              : `${weakSpots.length} ${weakSpots.length === 1 ? "item" : "items"} you’ve missed recently`}
          </div>
        </div>
        <span className="shrink-0 text-xs font-medium text-[var(--nook-accent)]">
          Review →
        </span>
      </Link>

      {/* Pure textbook cards: no JP/FR prefixes, no subtitles, no badges, no Drill buttons */}
      <div className="space-y-5">
        {visibleBooks.map((book) => {
          const bookUnits = units
            .filter((u) => u.track === book.track)
            .sort((a, b) => b.sortOrder - a.sortOrder);

          if (bookUnits.length === 0) return null;

          return (
            <section
              key={book.track}
              className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
            >
              <div className="border-b border-[var(--nook-border)] px-5 py-3.5">
                <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                  {book.title}
                </h2>
              </div>

              <div className="divide-y divide-[var(--nook-border)]">
                {bookUnits.map((unit) => {
                  const status = state.unitStates[unit.id] ?? "locked";
                  const isStudied = status !== "locked";
                  const isSprint = status === "sprint";
                  const stats = getUnitMasteryStats(
                    unit.id,
                    allItems,
                    state.reviewStates
                  );
                  const pct =
                    stats.total > 0
                      ? Math.round((stats.mastered / stats.total) * 100)
                      : 0;

                  return (
                    <div
                      key={unit.id}
                      onClick={() => handleOpenLesson(unit)}
                      className={`flex flex-col gap-2 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                        isSprint
                          ? "cursor-pointer bg-[var(--nook-accent-row)] hover:bg-[var(--nook-accent-soft)]"
                          : isStudied
                            ? "cursor-pointer hover:bg-[var(--nook-surface-2)]/60"
                            : "opacity-65"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                        <input
                          type="checkbox"
                          className="nook-check mt-0.5 sm:mt-0"
                          checked={isStudied}
                          aria-label={`Mark ${unit.code} ${unit.title} as studied`}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            toggleUnitStudied(unit.id, e.target.checked)
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium leading-snug text-[var(--nook-ink)] sm:truncate">
                            <span className="mr-2 font-mono text-xs text-[var(--nook-ink-muted)]">
                              {unit.code}
                            </span>
                            {unit.title}
                          </div>
                        </div>
                      </div>

                      {isSprint && stats.total > 0 && (
                        <div className="flex shrink-0 items-center gap-2.5 pl-[30px] sm:pl-0">
                          <span className="text-xs font-medium text-[var(--nook-accent)]">
                            {stats.mastered}/{stats.total} mastered
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--nook-border)]">
                            <div
                              className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
