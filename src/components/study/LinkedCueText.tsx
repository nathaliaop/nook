"use client";

import Link from "next/link";
import { parseGrammarConceptSegments } from "@/lib/grammar-concept-links";
import type { Language } from "@/types/nook";

interface LinkedCueTextProps {
  text: string;
  language: Language;
}

const GENDER_CUE_RE = /(\((?:feminine|masculine|fem\.|masc\.|f\.|m\.)\))/gi;

function renderCueTextWithGenderEmphasis(text: string, keyPrefix: string) {
  const parts = text.split(GENDER_CUE_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={`${keyPrefix}-g-${i}`} className="font-bold text-[var(--nook-ink)]">
        {part}
      </strong>
    ) : (
      <span key={`${keyPrefix}-t-${i}`}>{part}</span>
    )
  );
}

/**
 * Renders a Study card cue where any mentioned formation-backed grammar concept
 * (such as "subjonctif présent", "subjonctif passé", or "potential form")
 * appears in crisp white (`--nook-ink`) and links straight to the lesson
 * containing its formation table and Quick drill.
 */
export function LinkedCueText({ text, language }: LinkedCueTextProps) {
  const safeText = typeof text === "string" ? text : "";
  const segments = parseGrammarConceptSegments(safeText, language);
  if (segments.length === 0) return null;

  return (
    <>
      {segments.map((seg, idx) =>
        seg.type === "link" ? (
          <Link
            key={`${seg.href}-${idx}`}
            href={seg.href}
            title={seg.label}
            className="font-medium text-[var(--nook-ink)] transition-opacity hover:opacity-80"
          >
            {seg.text}
          </Link>
        ) : (
          <span key={idx}>{renderCueTextWithGenderEmphasis(seg.text, `seg-${idx}`)}</span>
        )
      )}
    </>
  );
}
