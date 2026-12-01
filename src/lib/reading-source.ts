import type { GradedReadingItem, ReadingSourceKind } from "@/data/graded-reading-types";
import type { UiLocale } from "@/types/nook";

export function isValidReadingSourceKind(v: unknown): v is ReadingSourceKind {
  return v === "original" || v === "adapted" || v === "ai" || v === "user";
}

/**
 * Resolve the honest source provenance badge for any Desk -> Read item:
 * - "original": untouched human-written text (Vikidia, Wikipedia, Aozora Bunko, Wikisource)
 * - "adapted": public-domain classics retold at N4/N3 or A2/B1
 * - "ai": AI-written built-in graded stories and custom "Write for my level" stories
 * - "user": text pasted by the learner ("My text")
 */
export function getReadingSourceKind(
  item: Pick<GradedReadingItem, "id" | "origin" | "sourceKind">
): ReadingSourceKind {
  if (isValidReadingSourceKind(item.sourceKind)) {
    return item.sourceKind;
  }
  if (item.origin === "classic") {
    return "adapted";
  }
  if (item.origin === "custom") {
    return item.id.startsWith("custom-ai-") ? "ai" : "user";
  }
  return "ai";
}

export function getReadingSourceLabel(
  kind: ReadingSourceKind,
  locale: UiLocale
): string {
  if (locale === "pt") {
    switch (kind) {
      case "original":
        return "Original";
      case "adapted":
        return "Adaptado";
      case "ai":
        return "IA";
      case "user":
        return "Meu texto";
    }
  }
  switch (kind) {
    case "original":
      return "Original";
    case "adapted":
      return "Adapted";
    case "ai":
      return "AI";
    case "user":
      return "My text";
  }
}

export function getReadingSourceBadgeClass(kind: ReadingSourceKind): string {
  switch (kind) {
    case "original":
      return "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]";
    case "adapted":
      return "border-[var(--nook-border-strong)] bg-[var(--nook-bg)] text-[var(--nook-ink)]";
    case "user":
      return "border-[var(--nook-border-strong)] bg-[var(--nook-surface-2)] text-[var(--nook-ink-muted)]";
    case "ai":
      return "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)]";
  }
}
