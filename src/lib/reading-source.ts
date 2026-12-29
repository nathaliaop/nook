import type { GradedReadingItem, ReadingSourceKind } from "@/data/graded-reading-types";
import type { ExtractedArticleLanguage } from "@/lib/article-extract";
import type { Language, UiLocale } from "@/types/nook";

export interface ExtractedReadingSourceState {
  title: string;
  body: string;
  detectedLanguage: ExtractedArticleLanguage;
  sourceHost: string;
  sourceUrl?: string;
}

export function shouldPromptReadingTranslation(params: {
  hasTranslatedPreview: boolean;
  bypassTranslationPrompt: boolean;
  pasteBody: string;
  extractedSource: Pick<ExtractedReadingSourceState, "detectedLanguage"> | null;
  pastedArticleLang: ExtractedArticleLanguage | null;
}): boolean {
  if (params.hasTranslatedPreview || params.bypassTranslationPrompt) return false;
  if (params.pasteBody.trim().length < 20) return false;
  if (params.extractedSource) {
    return (
      params.extractedSource.detectedLanguage !== "JP" &&
      params.extractedSource.detectedLanguage !== "FR"
    );
  }
  return params.pastedArticleLang === "EN" || params.pastedArticleLang === "PT";
}

/**
 * Reconcile hidden fetched-URL metadata when the user edits or replaces the Read
 * import textarea so stale title/sourceHost from an earlier URL never leak onto
 * unrelated pasted text, while keeping in-place edits of a fetched article intact.
 */
export function reconcileExtractedSourceOnBodyChange(
  prev: ExtractedReadingSourceState | null,
  nextBody: string,
  nextDetected: ExtractedArticleLanguage,
  replacedEntireBody = false
): {
  extractedSource: ExtractedReadingSourceState | null;
  manualPasteLangUpdate?: Language | null;
  resetTranslationBypass: boolean;
} {
  const trimmed = nextBody.trim();
  if (!trimmed) {
    return {
      extractedSource: null,
      manualPasteLangUpdate: null,
      resetTranslationBypass: true,
    };
  }
  if (!prev) {
    return {
      extractedSource: null,
      resetTranslationBypass: replacedEntireBody,
    };
  }
  if (replacedEntireBody) {
    return {
      extractedSource: null,
      manualPasteLangUpdate:
        nextDetected === "JP" || nextDetected === "FR" ? nextDetected : null,
      resetTranslationBypass: true,
    };
  }
  if (nextDetected === prev.detectedLanguage) {
    return {
      extractedSource: {
        ...prev,
        body: trimmed,
      },
      resetTranslationBypass: false,
    };
  }
  if (
    (prev.detectedLanguage === "JP" || prev.detectedLanguage === "FR") &&
    nextDetected === "OTHER"
  ) {
    // Trimming an extracted JP/FR article down to a short excerpt can drop below
    // stopword thresholds without changing the article's actual language.
    return {
      extractedSource: {
        ...prev,
        body: trimmed,
      },
      resetTranslationBypass: false,
    };
  }
  return {
    extractedSource: null,
    manualPasteLangUpdate:
      nextDetected === "JP" || nextDetected === "FR" ? nextDetected : null,
    resetTranslationBypass: true,
  };
}

export function isValidReadingSourceKind(v: unknown): v is ReadingSourceKind {
  return (
    v === "original" ||
    v === "adapted" ||
    v === "translated" ||
    v === "ai" ||
    v === "user"
  );
}

/**
 * Resolve the honest source provenance badge for any Desk -> Read item:
 * - "original": untouched human-written text (Vikidia, Aozora Bunko, Wikisource, or pasted text)
 * - "adapted": public-domain classics rewritten by AI at N4/N3 or A2/B1 ("AI-rewritten")
 * - "translated": external articles translated into JP/FR by AI ("AI-translated")
 * - "ai": AI-authored built-in graded stories and custom "Write for my level" stories ("AI-authored")
 */
export function getReadingSourceKind(
  item: Pick<GradedReadingItem, "id" | "origin" | "sourceKind">
): ReadingSourceKind {
  if (isValidReadingSourceKind(item.sourceKind)) {
    return item.sourceKind === "user" ? "original" : item.sourceKind;
  }
  if (item.origin === "classic") {
    return "adapted";
  }
  if (item.origin === "custom") {
    return item.id.startsWith("custom-ai-") ? "ai" : "original";
  }
  return "ai";
}

export function getReadingSourceLabel(
  kind: ReadingSourceKind,
  locale: UiLocale
): string {
  const normalized: Exclude<ReadingSourceKind, "user"> =
    kind === "user" ? "original" : kind;
  if (locale === "pt") {
    switch (normalized) {
      case "original":
        return "Original";
      case "adapted":
        return "Reescrito por IA";
      case "translated":
        return "Traduzido por IA";
      case "ai":
        return "Escrito por IA";
    }
  }
  switch (normalized) {
    case "original":
      return "Original";
    case "adapted":
      return "AI-rewritten";
    case "translated":
      return "AI-translated";
    case "ai":
      return "AI-authored";
  }
}

export function getReadingSourceBadgeClass(kind: ReadingSourceKind): string {
  void kind;
  return "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)]";
}
