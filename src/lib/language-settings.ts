import type { KoreaderSyncSettings, StudyLanguageMode, UiLocale } from "@/types/nook";

export const DEFAULT_STUDY_LANGUAGES: StudyLanguageMode = "BOTH";
export const DEFAULT_KOREADER_LANGUAGES = ["en", "pt-BR", "fr", "ja"] as const;

export const DEFAULT_KOREADER_SYNC_SETTINGS: KoreaderSyncSettings = {
  enabled: true,
  languages: [...DEFAULT_KOREADER_LANGUAGES],
};

const BCP47_RE = /^([a-z]{2,3})(?:[-_]([a-z]{4}))?(?:[-_]([a-z]{2}))?$/i;

/**
 * Normalize a BCP 47 tag to canonical casing (e.g. "pt-br" -> "pt-BR", "jp" -> "ja").
 * Returns null if invalid.
 */
export function canonicalizeBcp47Tag(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = BCP47_RE.exec(trimmed);
  if (!match) return null;
  const rawLang = match[1].toLowerCase();
  const lang = rawLang === "jp" ? "ja" : rawLang;
  const parts = [lang];
  if (match[2]) {
    parts.push(match[2][0].toUpperCase() + match[2].slice(1).toLowerCase());
  }
  if (match[3]) {
    parts.push(match[3].toUpperCase());
  }
  return parts.join("-");
}

export function sanitizeStudyLanguages(raw: unknown): StudyLanguageMode {
  if (raw === "JP" || raw === "FR" || raw === "BOTH") {
    return raw;
  }
  return DEFAULT_STUDY_LANGUAGES;
}

export function sanitizeKoreaderSyncSettings(raw: unknown): KoreaderSyncSettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      enabled: DEFAULT_KOREADER_SYNC_SETTINGS.enabled,
      languages: [...DEFAULT_KOREADER_LANGUAGES],
    };
  }
  const obj = raw as { enabled?: unknown; languages?: unknown };
  const enabled =
    typeof obj.enabled === "boolean" ? obj.enabled : DEFAULT_KOREADER_SYNC_SETTINGS.enabled;

  if (!Array.isArray(obj.languages)) {
    return { enabled, languages: [...DEFAULT_KOREADER_LANGUAGES] };
  }

  const seen = new Set<string>();
  const languages: string[] = [];
  for (const entry of obj.languages) {
    if (typeof entry !== "string") continue;
    const canonical = canonicalizeBcp47Tag(entry);
    if (canonical && !seen.has(canonical)) {
      seen.add(canonical);
      languages.push(canonical);
    }
  }
  return { enabled, languages };
}

/**
 * Format a BCP 47 tag into a localized display name distinguishing regional variants
 * such as pt-BR ("Brazilian Portuguese" / "português (Brasil)") vs pt-PT.
 */
export function formatBcp47LanguageLabel(code: string, uiLocale: UiLocale): string {
  const canonical = canonicalizeBcp47Tag(code) ?? code;
  const displayLocale = uiLocale === "pt" ? "pt-BR" : "en-US";
  try {
    const dn = new Intl.DisplayNames([displayLocale], { type: "language" });
    const formatted = dn.of(canonical);
    if (formatted && formatted.toLowerCase() !== canonical.toLowerCase()) {
      return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    }
  } catch {
    // Fallback to raw code if Intl.DisplayNames is unavailable
  }
  return canonical;
}

export interface KoreaderLanguageCount {
  code: string;
  count: number;
}

/**
 * Group synced KOReader cards by exact canonical BCP 47 tag, returning only
 * languages that actually have at least 1 card, sorted by count descending.
 */
export function summarizeKoreaderLanguageCounts(
  cards: Array<{ language?: string | null }>
): KoreaderLanguageCount[] {
  const counts = new Map<string, number>();
  for (const card of cards) {
    if (!card.language) continue;
    const canonical = canonicalizeBcp47Tag(card.language) ?? card.language;
    counts.set(canonical, (counts.get(canonical) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
}
