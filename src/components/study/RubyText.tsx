"use client";

import React from "react";
import {
  annotateJapaneseText,
  segmentKanjiReadWord,
  segmentWordWithReading,
  type MasteredJapaneseWords,
  type RubySegment,
} from "@/lib/furigana";

const EMPTY_KANJI_SET = new Set<string>();

interface RubyTextProps {
  text: string;
  /** Optional explicit kana reading for single vocab words (aligned per kanji run) */
  reading?: string;
  /** Optional per-kanji inline ruby breakdown (e.g. "天[てん]気[き]") for Kanji read cards */
  kanjiRuby?: string;
  /** When true, hide furigana on every studied kanji individually and show it only on unstudied kanji */
  kanjiReadMode?: boolean;
  studiedKanji?: Set<string>;
  /** Word-level mastery set (word + conjugations) for Smart Furigana */
  masteredWords?: MasteredJapaneseWords;
  /** Show furigana on all kanji (including mastered words) when true */
  showAll?: boolean;
  /** Visual scale of furigana text relative to base text */
  scale?: "display" | "body";
  /** Optional character range in `text` to highlight while annotating the full sentence once */
  highlightRange?: {
    start: number;
    end: number;
    className?: string;
    dimClassName?: string;
  };
  /** Optional multiple character ranges in `text` to highlight while annotating the full sentence once */
  highlightRanges?: {
    ranges: Array<{ start: number; end: number }>;
    className?: string;
    dimClassName?: string;
  };
  className?: string;
}

export function RubyText({
  text,
  reading,
  kanjiRuby,
  kanjiReadMode = false,
  studiedKanji = EMPTY_KANJI_SET,
  masteredWords,
  showAll = false,
  scale = "body",
  highlightRange,
  highlightRanges,
  className,
}: RubyTextProps) {
  const safeText = typeof text === "string" ? text : "";
  const safeReading = typeof reading === "string" ? reading : undefined;
  const safeKanjiRuby = typeof kanjiRuby === "string" ? kanjiRuby : undefined;
  const segments: RubySegment[] = kanjiReadMode
    ? segmentKanjiReadWord(safeText, safeReading ?? "", studiedKanji, safeKanjiRuby, showAll)
    : safeReading
      ? segmentWordWithReading(safeText, safeReading, studiedKanji, masteredWords, showAll)
      : annotateJapaneseText(safeText, studiedKanji, showAll, masteredWords);

  const rtClass =
    scale === "display"
      ? "text-[0.36em] font-normal tracking-normal text-[var(--nook-ink-muted)] select-none"
      : "text-[0.62em] font-normal tracking-normal text-[var(--nook-ink-muted)] select-none";

  const resolvedRanges = highlightRanges
    ? {
        ranges: highlightRanges.ranges,
        className: highlightRanges.className,
        dimClassName: highlightRanges.dimClassName,
      }
    : highlightRange
      ? {
          ranges: [{ start: highlightRange.start, end: highlightRange.end }],
          className: highlightRange.className,
          dimClassName: highlightRange.dimClassName,
        }
      : null;

  if (resolvedRanges && resolvedRanges.ranges.length > 0) {
    const { ranges, className: hiClass, dimClassName: dimClass } = resolvedRanges;
    const sortedRanges = [...ranges]
      .filter((r) => r.end > r.start)
      .sort((a, b) => a.start - b.start);
    const nodes: React.ReactNode[] = [];
    let offset = 0;
    segments.forEach((seg, idx) => {
      const segStart = offset;
      const segEnd = segStart + seg.text.length;
      offset = segEnd;
      if (seg.furigana) {
        const isHighlighted = sortedRanges.some((r) => segEnd > r.start && segStart < r.end);
        nodes.push(
          <ruby
            key={idx}
            className={`nook-auto-ruby ${isHighlighted ? (hiClass ?? "") : (dimClass ?? "")}`.trim()}
          >
            {seg.text}
            <rt className={rtClass}>{seg.furigana}</rt>
          </ruby>
        );
        return;
      }
      let cursor = segStart;
      let subIdx = 0;
      for (const r of sortedRanges) {
        if (r.end <= cursor) continue;
        if (r.start >= segEnd) break;
        const dimEnd = Math.min(segEnd, r.start);
        if (dimEnd > cursor) {
          nodes.push(
            <span key={`${idx}-d-${subIdx++}`} className={dimClass}>
              {seg.text.slice(cursor - segStart, dimEnd - segStart)}
            </span>
          );
          cursor = dimEnd;
        }
        const hiEnd = Math.min(segEnd, r.end);
        if (hiEnd > cursor) {
          nodes.push(
            <span key={`${idx}-h-${subIdx++}`} className={hiClass}>
              {seg.text.slice(cursor - segStart, hiEnd - segStart)}
            </span>
          );
          cursor = hiEnd;
        }
      }
      if (cursor < segEnd) {
        nodes.push(
          <span key={`${idx}-t`} className={dimClass}>
            {seg.text.slice(cursor - segStart)}
          </span>
        );
      }
    });
    return <span className={className}>{nodes}</span>;
  }

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.furigana ? (
          <ruby key={idx} className="nook-auto-ruby">
            {seg.text}
            <rt className={rtClass}>{seg.furigana}</rt>
          </ruby>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </span>
  );
}
