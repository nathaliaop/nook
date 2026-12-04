"use client";

import React from "react";
import {
  annotateJapaneseText,
  segmentWordWithReading,
  type MasteredJapaneseWords,
  type RubySegment,
} from "@/lib/furigana";

const EMPTY_KANJI_SET = new Set<string>();

interface RubyTextProps {
  text: string;
  /** Optional explicit kana reading for single vocab words (aligned per kanji run) */
  reading?: string;
  studiedKanji?: Set<string>;
  /** Word-level mastery set (word + conjugations) for Smart Furigana */
  masteredWords?: MasteredJapaneseWords;
  /** Show furigana on all kanji (including mastered words) when true */
  showAll?: boolean;
  /** Visual scale of furigana text relative to base text */
  scale?: "display" | "body";
  className?: string;
}

export function RubyText({
  text,
  reading,
  studiedKanji = EMPTY_KANJI_SET,
  masteredWords,
  showAll = false,
  scale = "body",
  className,
}: RubyTextProps) {
  const segments: RubySegment[] = reading
    ? segmentWordWithReading(text, reading, studiedKanji, masteredWords, showAll)
    : annotateJapaneseText(text, studiedKanji, showAll, masteredWords);

  const rtClass =
    scale === "display"
      ? "text-[0.36em] font-normal tracking-normal text-[var(--nook-ink-muted)] select-none"
      : "text-[0.62em] font-normal tracking-normal text-[var(--nook-ink-muted)] select-none";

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
