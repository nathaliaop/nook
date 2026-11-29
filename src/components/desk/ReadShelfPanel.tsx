"use client";

import { useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { GRADED_READINGS } from "@/data/graded-reading";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import { GradedReaderView } from "./GradedReaderView";

export function ReadShelfPanel() {
  const { langFilter, readingProgress } = useNook();
  const [shelfTab, setShelfTab] = useState<"unread" | "read">("unread");
  const [openReadingId, setOpenReadingId] = useState<string | null>(null);

  const completedSet = useMemo(
    () => new Set(readingProgress.completedIds),
    [readingProgress.completedIds]
  );

  const openReading = useMemo(
    () =>
      openReadingId
        ? GRADED_READINGS.find((r) => r.id === openReadingId) ?? null
        : null,
    [openReadingId]
  );

  const visibleItems = useMemo(() => {
    const byLang = GRADED_READINGS.filter(
      (item) => langFilter === "ALL" || item.language === langFilter
    );
    const filtered = byLang.filter((item) =>
      shelfTab === "read" ? completedSet.has(item.id) : !completedSet.has(item.id)
    );

    // Put in-progress Mini-Books first on "To read", then Mini-Books & Short Reads woven calmly
    if (shelfTab === "unread") {
      return [...filtered].sort((a, b) => {
        const aInProgress = (readingProgress.chapterProgress[a.id] ?? 0) > 0 ? 1 : 0;
        const bInProgress = (readingProgress.chapterProgress[b.id] ?? 0) > 0 ? 1 : 0;
        if (aInProgress !== bInProgress) return bInProgress - aInProgress;
        return 0;
      });
    }
    return filtered;
  }, [completedSet, langFilter, readingProgress.chapterProgress, shelfTab]);

  if (openReading) {
    const savedChapter = readingProgress.chapterProgress[openReading.id] ?? 0;
    return (
      <GradedReaderView
        key={openReading.id}
        reading={openReading}
        initialChapterIndex={savedChapter}
        isCompleted={completedSet.has(openReading.id)}
        onBack={() => setOpenReadingId(null)}
      />
    );
  }

  const getRightBadge = (item: GradedReadingItem): string => {
    if (completedSet.has(item.id)) return "Read ✓";
    const savedChapter = readingProgress.chapterProgress[item.id] ?? 0;
    if (item.format === "book" && savedChapter > 0) {
      return `Ch. ${savedChapter + 1} of ${item.chapters.length}`;
    }
    return item.levelBadge;
  };

  return (
    <div className="space-y-4">
      {/* Clean shelf bar: To read | Read (no counters, no bottom banner) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 font-medium">
          <button
            type="button"
            onClick={() => setShelfTab("unread")}
            className={`rounded-md px-3 py-1 transition-colors ${
              shelfTab === "unread"
                ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            To read
          </button>
          <button
            type="button"
            onClick={() => setShelfTab("read")}
            className={`rounded-md px-3 py-1 transition-colors ${
              shelfTab === "read"
                ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            Read
          </button>
        </div>

        <span className="text-[var(--nook-ink-muted)]">Mini-books &amp; Short reads</span>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
          {shelfTab === "read"
            ? "Stories and mini-books you finish will rest quietly here."
            : "You’ve read everything on this shelf — revisit any favorite under Read."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleItems.map((item) => {
            const isBook = item.format === "book";
            const metaLabel = isBook
              ? `Mini-book · ${item.chapters.length} ch.`
              : `Short · ${item.readTimeLabel ?? "3 min"}`;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setOpenReadingId(item.id)}
                className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 text-left transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={
                      isBook
                        ? "font-medium text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)]"
                    }
                  >
                    {langFilter === "ALL" ? `${item.language} · ` : ""}
                    {metaLabel}
                  </span>
                  <span className="text-[var(--nook-ink-muted)]">
                    {getRightBadge(item)}
                  </span>
                </div>

                <div className="text-sm font-semibold text-[var(--nook-ink)]">
                  {item.title}
                </div>
                <div className="text-xs text-[var(--nook-ink-muted)]">
                  {item.englishTitle}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
