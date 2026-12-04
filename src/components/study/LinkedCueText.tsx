"use client";

import Link from "next/link";
import { parseGrammarConceptSegments } from "@/lib/grammar-concept-links";
import type { Language } from "@/types/nook";

interface LinkedCueTextProps {
  text: string;
  language: Language;
}

/**
 * Renders a Study card cue where any mentioned formation-backed grammar concept
 * (such as "subjonctif présent", "subjonctif passé", or "potential form")
 * appears in crisp white (`--nook-ink`) and links straight to the lesson
 * containing its formation table and Quick drill.
 */
export function LinkedCueText({ text, language }: LinkedCueTextProps) {
  const segments = parseGrammarConceptSegments(text, language);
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
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}
