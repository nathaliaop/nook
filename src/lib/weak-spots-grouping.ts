import { resolveCustomOverrideMeaning } from "./card-pt-translate";
import { findDefiSubLessonForItem, isDefiUnitId } from "./defi-lessons";
import type { WeakSpotEntry } from "./fsrs";
import {
  parseGrammarConceptSegments,
  resolveGrammarMistakeTag,
  sanitizeGrammarMistakeTags,
} from "./grammar-concept-links";
import type { CurriculumUnit, StudyItem, UiLocale } from "@/types/nook";

export interface WeakSpotGrammarGroup {
  key: string;
  title: string;
  lessonCode: string;
  href: string;
  entries: WeakSpotEntry[];
  hasRecurring: boolean;
}

export interface WeakSpotWordEntry {
  entry: WeakSpotEntry;
  word: string;
  reading?: string;
  meaning: string;
  lessonCode: string;
  href: string;
}

export interface GroupedWeakSpots {
  grammarGroups: WeakSpotGrammarGroup[];
  wordItems: WeakSpotWordEntry[];
}

function capitalizeFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function extractCueText(item: StudyItem): string {
  const rawPayload = item.payload as unknown;
  if (!rawPayload || typeof rawPayload !== "object") return "";
  const p = rawPayload as Record<string, unknown>;
  if (typeof p.cue === "string" && p.cue.trim()) return p.cue;
  if (typeof p.prompt === "string" && p.prompt.trim()) return p.prompt;
  if (typeof p.explanation === "string" && p.explanation.trim()) return p.explanation;
  return "";
}

export function resolveGrammarConceptForItem(
  item: StudyItem,
  unitById: Map<string, CurriculumUnit>,
  unitItems?: StudyItem[]
): { key: string; title: string; lessonCode: string; href: string } {
  const cueText = extractCueText(item);
  if (cueText) {
    const linked = parseGrammarConceptSegments(cueText, item.language).find(
      (seg) => seg.type === "link"
    );
    if (linked && linked.type === "link") {
      return {
        key: `${linked.href}:${linked.text.toLowerCase()}`,
        title: capitalizeFirst(linked.text),
        lessonCode: linked.label,
        href: linked.href,
      };
    }
  }

  const unit = unitById.get(item.unitId);
  if (isDefiUnitId(item.unitId) && unitItems && unitItems.length > 0) {
    const sub = findDefiSubLessonForItem(item.unitId, item.id, unitItems);
    if (sub) {
      const title = sub.topic?.trim() || unit?.title || item.unitId;
      return {
        key: `/lessons/${item.unitId}?lesson=${sub.index}`,
        title,
        lessonCode: `Défi ${sub.code}`,
        href: `/lessons/${item.unitId}?lesson=${sub.index}`,
      };
    }
  }

  const fallbackTitle = unit?.title ?? item.unitId;
  return {
    key: `/lessons/${item.unitId}`,
    title: fallbackTitle,
    lessonCode: unit?.code ?? item.unitId,
    href: `/lessons/${item.unitId}`,
  };
}

/**
 * Resolve one or more grammar points for a Weak Spot entry.
 * When AI grading captured specific grammar mistake tags on the card's latest miss,
 * the card is placed under each distinct grammar point missed; otherwise it falls
 * back to the card's primary grammar concept.
 */
export function resolveGrammarConceptsForWeakSpot(
  entry: WeakSpotEntry,
  unitById: Map<string, CurriculumUnit>,
  unitItems?: StudyItem[],
  locale: UiLocale = "en"
): Array<{ key: string; title: string; lessonCode: string; href: string }> {
  const { item, review } = entry;
  const cleanTags = sanitizeGrammarMistakeTags(review.weakSpot?.mistakeTags, item.language);
  if (cleanTags.length > 0) {
    const concepts: Array<{ key: string; title: string; lessonCode: string; href: string }> = [];
    const seenKeys = new Set<string>();
    for (const tagId of cleanTags) {
      const concept = resolveGrammarMistakeTag(tagId, item.language);
      if (!concept) continue;
      const key = `${concept.href}:${concept.title.toLowerCase()}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      concepts.push({
        key,
        title: locale === "pt" ? concept.titlePt : concept.title,
        lessonCode: concept.lessonCode,
        href: concept.href,
      });
    }
    if (concepts.length > 0) {
      return concepts;
    }
  }
  return [resolveGrammarConceptForItem(item, unitById, unitItems)];
}

/**
 * Group card-level weak spots into two human-readable buckets while preserving
 * the exact underlying StudyItems for zero-FSRS drilling:
 * 1. Grammar points (grouped by concept, linked straight to the formation/drill lesson;
 *    AI-graded cards with multiple distinct grammar mistakes may appear under each missed concept)
 * 2. Words and Kanji (individual vocab and kanji items)
 */
export function groupWeakSpots(
  entries: WeakSpotEntry[],
  unitById: Map<string, CurriculumUnit>,
  allItems?: StudyItem[],
  locale: UiLocale = "en"
): GroupedWeakSpots {
  const grammarMap = new Map<string, WeakSpotGrammarGroup>();
  const wordItems: WeakSpotWordEntry[] = [];
  const itemsByUnit = new Map<string, StudyItem[]>();

  if (allItems) {
    for (const it of allItems) {
      const list = itemsByUnit.get(it.unitId);
      if (list) list.push(it);
      else itemsByUnit.set(it.unitId, [it]);
    }
  }

  for (const entry of entries) {
    const { item } = entry;
    const unitItems = itemsByUnit.get(item.unitId);

    if (
      item.exerciseType === "vocab" ||
      item.exerciseType === "kanji_read" ||
      item.exerciseType === "kanji"
    ) {
      const unit = unitById.get(item.unitId);
      const sub =
        isDefiUnitId(item.unitId) && unitItems && unitItems.length > 0
          ? findDefiSubLessonForItem(item.unitId, item.id, unitItems)
          : null;
      const href = sub
        ? `/lessons/${item.unitId}?lesson=${sub.index}`
        : `/lessons/${item.unitId}`;
      const lessonCode = sub
        ? `Défi ${sub.code}`
        : unit?.code ?? item.unitId;

      const rawPayload = item.payload as unknown;
      const pObj =
        rawPayload && typeof rawPayload === "object"
          ? (rawPayload as Record<string, unknown>)
          : {};
      if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
        const baseWord = typeof pObj.word === "string" ? pObj.word : "";
        const baseMeaning = typeof pObj.meaning === "string" ? pObj.meaning : "";
        const overrides = entry.review.customOverrides;
        const overrideFront = overrides?.front?.trim();
        const overrideMeaning = resolveCustomOverrideMeaning(overrides, locale);
        const frontChanged = Boolean(overrideFront && overrideFront !== baseWord.trim());
        const word = overrideFront || baseWord;
        const meaning = overrideMeaning || baseMeaning;
        const cleanReading = frontChanged
          ? ""
          : typeof pObj.reading === "string"
            ? pObj.reading.trim()
            : "";
        wordItems.push({
          entry,
          word,
          ...(cleanReading && cleanReading !== word ? { reading: cleanReading } : {}),
          meaning,
          lessonCode,
          href,
        });
      } else {
        const fullWord = typeof pObj.fullWord === "string" ? pObj.fullWord : "";
        const promptMeaning = typeof pObj.promptMeaning === "string" ? pObj.promptMeaning : "";
        const cleanReading =
          typeof pObj.promptKana === "string"
            ? pObj.promptKana.replace(/[\[\]]/g, "").trim()
            : "";
        wordItems.push({
          entry,
          word: fullWord,
          ...(cleanReading && cleanReading !== fullWord ? { reading: cleanReading } : {}),
          meaning: promptMeaning,
          lessonCode,
          href,
        });
      }
      continue;
    }

    const concepts = resolveGrammarConceptsForWeakSpot(entry, unitById, unitItems, locale);
    for (const concept of concepts) {
      const existing = grammarMap.get(concept.key);
      if (existing) {
        if (!existing.entries.some((e) => e.item.id === entry.item.id)) {
          existing.entries.push(entry);
        }
        if (entry.isRecurring) existing.hasRecurring = true;
      } else {
        grammarMap.set(concept.key, {
          key: concept.key,
          title: concept.title,
          lessonCode: concept.lessonCode,
          href: concept.href,
          entries: [entry],
          hasRecurring: entry.isRecurring,
        });
      }
    }
  }

  return {
    grammarGroups: Array.from(grammarMap.values()),
    wordItems,
  };
}

/**
 * Summarize weak spots as clean concept and word labels (e.g. "Subjonctif passé", "伝える")
 * for Ask nook and Essays instead of raw Cloze fragments like "aies vu".
 */
export function summarizeWeakSpotLabels(
  entries: WeakSpotEntry[],
  unitById: Map<string, CurriculumUnit>,
  maxCount = 5,
  allItems?: StudyItem[],
  locale: UiLocale = "en"
): string[] {
  const { grammarGroups, wordItems } = groupWeakSpots(entries, unitById, allItems, locale);
  const seen = new Set<string>();
  const labels: string[] = [];

  for (const g of grammarGroups) {
    if (labels.length >= maxCount) break;
    const key = g.title.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      labels.push(g.title);
    }
  }
  for (const w of wordItems) {
    if (labels.length >= maxCount) break;
    const cleanWord = w.word.trim();
    if (!cleanWord) continue;
    const key = cleanWord.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      labels.push(cleanWord);
    }
  }

  return labels;
}
