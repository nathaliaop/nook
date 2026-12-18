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

  if (highlightRange) {
    const { start, end, className: hiClass, dimClassName: dimClass } = highlightRange;
    const nodes: React.ReactNode[] = [];
    let offset = 0;
    segments.forEach((seg, idx) => {
      const segStart = offset;
      const segEnd = segStart + seg.text.length;
      offset = segEnd;
      if (seg.furigana) {
        const isHighlighted = segEnd > start && segStart < end;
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
      const beforeEnd = Math.min(segEnd, start);
      if (beforeEnd > segStart) {
        nodes.push(
          <span key={`${idx}-b`} className={dimClass}>
            {seg.text.slice(0, beforeEnd - segStart)}
          </span>
        );
      }
      const hiStart = Math.max(segStart, start);
      const hiEnd = Math.min(segEnd, end);
      if (hiEnd > hiStart) {
        nodes.push(
          <span key={`${idx}-h`} className={hiClass}>
            {seg.text.slice(hiStart - segStart, hiEnd - segStart)}
          </span>
        );
      }
      const afterStart = Math.max(segStart, end);
      if (segEnd > afterStart) {
        nodes.push(
          <span key={`${idx}-a`} className={dimClass}>
            {seg.text.slice(afterStart - segStart)}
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
