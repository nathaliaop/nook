import type { SupabaseClient } from "@supabase/supabase-js";
import { toHiragana } from "wanakana";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { extractDocItemsFromBlocks, isOpenRouterConfigured } from "@/lib/ai/openrouter";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import {
  diffFrenchDateBlocks,
  diffParagraphBlocks,
  normalizePersonalJpLine,
} from "@/lib/doc-sync";
import { isEmailAdmin, isEmailAllowedForAi } from "@/lib/supabase/ai-auth";
import { mapDbUnitRow, mergeCatalogUnits, type DbCurriculumUnitRow } from "@/lib/supabase/sync";
import type { KanjiPayload, Language, StudyItem, UnitStatus, VocabPayload } from "@/types/nook";

export type DocKind = "fr_teacher" | "jp_teacher" | "jp_personal" | "fr_personal";
export type ConfiguredDocIds = Partial<Record<DocKind, string>>;

export interface ConfiguredDoc {
  id: string;
  kind: DocKind;
  language: Language;
  defaultUnitId: string;
}

export interface WeeklyDocSyncTarget {
  email: string;
  docIds: ConfiguredDocIds;
}

interface StoredCursorPayload {
  hashes: string[];
  items: StudyItem[];
}

export type DocSyncRunOutcome =
  | {
      ok: true;
      syncedAt: string;
      docsChecked: number;
      allSavedDocItems: StudyItem[];
      newlyAddedCount: number;
      remainingUnprocessedBlocks: number;
      failedExtractions: number;
      message: string;
    }
  | {
      ok: false;
      status: number;
      needsReconnect?: boolean;
      error: string;
    };

function parseCursorPayload(raw: unknown): StoredCursorPayload {
  if (Array.isArray(raw)) {
    return {
      hashes: raw.filter((v): v is string => typeof v === "string"),
      items: [],
    };
  }
  if (raw && typeof raw === "object") {
    const obj = raw as { hashes?: unknown; items?: unknown };
    return {
      hashes: Array.isArray(obj.hashes)
        ? obj.hashes.filter((v): v is string => typeof v === "string")
        : [],
      items: Array.isArray(obj.items) ? (obj.items as StudyItem[]) : [],
    };
  }
  return { hashes: [], items: [] };
}

export function getDefaultConfiguredDocIds(
  env: Record<string, string | undefined> = process.env
): ConfiguredDocIds {
  const ids: ConfiguredDocIds = {};
  if (env.GOOGLE_DOC_FR_TEACHER_ID?.trim()) ids.fr_teacher = env.GOOGLE_DOC_FR_TEACHER_ID.trim();
  if (env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID?.trim()) {
    ids.jp_teacher = env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID.trim();
  }
  if (env.GOOGLE_DOC_JP_PERSONAL_ID?.trim()) ids.jp_personal = env.GOOGLE_DOC_JP_PERSONAL_ID.trim();
  if (env.GOOGLE_DOC_FR_PERSONAL_ID?.trim()) ids.fr_personal = env.GOOGLE_DOC_FR_PERSONAL_ID.trim();
  return ids;
}

/**
 * Class / teacher Docs only (never includes personal Docs).
 * Used for non-admin ALLOWED_AI_EMAILS classmates so personal notes stay strictly private to ADMIN_EMAILS.
 */
export function getClassConfiguredDocIds(
  env: Record<string, string | undefined> = process.env
): ConfiguredDocIds {
  const ids: ConfiguredDocIds = {};
  if (env.GOOGLE_DOC_FR_TEACHER_ID?.trim()) ids.fr_teacher = env.GOOGLE_DOC_FR_TEACHER_ID.trim();
  if (env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID?.trim()) {
    ids.jp_teacher = env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID.trim();
  }
  return ids;
}

export function hasAnyConfiguredDocId(docIds: ConfiguredDocIds): boolean {
  return Boolean(docIds.fr_teacher || docIds.jp_teacher || docIds.jp_personal || docIds.fr_personal);
}

function buildConfiguredDocs(
  docIds: ConfiguredDocIds,
  activeUnitIds: Record<Language, string>
): ConfiguredDoc[] {
  const candidates: Array<ConfiguredDoc | null> = [
    docIds.fr_teacher
      ? {
          id: docIds.fr_teacher,
          kind: "fr_teacher",
          language: "FR",
          defaultUnitId: activeUnitIds.FR,
        }
      : null,
    docIds.jp_teacher
      ? {
          id: docIds.jp_teacher,
          kind: "jp_teacher",
          language: "JP",
          defaultUnitId: activeUnitIds.JP,
        }
      : null,
    docIds.jp_personal
      ? {
          id: docIds.jp_personal,
          kind: "jp_personal",
          language: "JP",
          defaultUnitId: activeUnitIds.JP,
        }
      : null,
    docIds.fr_personal
      ? {
          id: docIds.fr_personal,
          kind: "fr_personal",
          language: "FR",
          defaultUnitId: activeUnitIds.FR,
        }
      : null,
  ];
  return candidates.filter((d): d is ConfiguredDoc => d !== null);
}

function sanitizeDocIdsOverride(raw: unknown, fallback: ConfiguredDocIds): ConfiguredDocIds {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fallback;
  const obj = raw as Record<string, unknown>;
  const out: ConfiguredDocIds = {};
  for (const kind of ["fr_teacher", "jp_teacher", "jp_personal", "fr_personal"] as const) {
    const val = obj[kind];
    if (typeof val === "string" && val.trim()) {
      out[kind] = val.trim();
    }
  }
  return hasAnyConfiguredDocId(out) ? out : fallback;
}

function getRoleDefaultDocIds(
  email: string,
  env: Record<string, string | undefined>
): ConfiguredDocIds {
  return isEmailAdmin(email, env.ADMIN_EMAILS)
    ? getDefaultConfiguredDocIds(env)
    : getClassConfiguredDocIds(env);
}

/**
 * Resolve weekly automated Google Docs sync targets from environment variables.
 *
 * Supports:
 * - `WEEKLY_DOC_SYNC_CONFIG`: optional JSON array `[{ email, docs?: { fr_teacher?, jp_teacher?, jp_personal?, fr_personal? } }]`
 *   (lets you add extra allowlist users with their own Docs later without any code changes).
 * - `WEEKLY_DOC_SYNC_EMAILS`: comma/whitespace-separated list of emails:
 *   admins (`ADMIN_EMAILS`) receive all 4 docs (class + personal); non-admin classmates receive only class/teacher docs.
 *
 * Fail-closed: every target email MUST also be in `ALLOWED_AI_EMAILS` and have at least one configured Doc ID.
 */
export function resolveWeeklyDocSyncTargets(
  env: Record<string, string | undefined> = process.env
): WeeklyDocSyncTarget[] {
  const byEmail = new Map<string, WeeklyDocSyncTarget>();

  const addIfAllowed = (emailRaw: string, docIds: ConfiguredDocIds) => {
    const email = emailRaw.trim().toLowerCase();
    if (!email || !email.includes("@")) return;
    if (!isEmailAllowedForAi(email, env.ALLOWED_AI_EMAILS)) return;
    if (!hasAnyConfiguredDocId(docIds)) return;
    byEmail.set(email, { email, docIds });
  };

  if (env.WEEKLY_DOC_SYNC_EMAILS) {
    for (const entry of env.WEEKLY_DOC_SYNC_EMAILS.split(/[\s,;]+/)) {
      const normalized = entry.trim().toLowerCase();
      if (!normalized) continue;
      addIfAllowed(normalized, getRoleDefaultDocIds(normalized, env));
    }
  }

  if (env.WEEKLY_DOC_SYNC_CONFIG?.trim()) {
    try {
      const parsed = JSON.parse(env.WEEKLY_DOC_SYNC_CONFIG) as unknown;
      if (Array.isArray(parsed)) {
        for (const row of parsed) {
          if (!row || typeof row !== "object") continue;
          const obj = row as { email?: unknown; docs?: unknown };
          if (typeof obj.email !== "string") continue;
          const normalized = obj.email.trim().toLowerCase();
          const docIds = sanitizeDocIdsOverride(obj.docs, getRoleDefaultDocIds(normalized, env));
          addIfAllowed(normalized, docIds);
        }
      }
    } catch {
      // Ignore malformed JSON rather than throwing during config parsing
    }
  }

  return Array.from(byEmail.values());
}

export function findWeeklyDocSyncTargetForEmail(
  email: string | null | undefined,
  env: Record<string, string | undefined> = process.env
): WeeklyDocSyncTarget | null {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  return resolveWeeklyDocSyncTargets(env).find((t) => t.email === normalized) ?? null;
}

/**
 * Resolve which Google Docs a signed-in user is allowed to sync on demand:
 * - Explicit override in WEEKLY_DOC_SYNC_CONFIG / WEEKLY_DOC_SYNC_EMAILS if present.
 * - ADMIN_EMAILS: all 4 configured docs (class + personal).
 * - Other ALLOWED_AI_EMAILS: class/teacher docs only (personal docs are never exposed).
 * - Non-AI / unknown emails: none ({}).
 */
export function getConfiguredDocIdsForUser(
  email: string | null | undefined,
  env: Record<string, string | undefined> = process.env
): ConfiguredDocIds {
  if (!email) return {};
  if (!isEmailAllowedForAi(email, env.ALLOWED_AI_EMAILS)) return {};
  const weeklyTarget = findWeeklyDocSyncTargetForEmail(email, env);
  if (weeklyTarget) return weeklyTarget.docIds;
  return getRoleDefaultDocIds(email, env);
}

function flattenGoogleDocText(docJson: {
  body?: {
    content?: Array<{
      paragraph?: { elements?: Array<{ textRun?: { content?: string } }> };
    }>;
  };
}): string {
  const lines: string[] = [];
  for (const block of docJson.body?.content ?? []) {
    const text = (block.paragraph?.elements ?? [])
      .map((el) => el.textRun?.content ?? "")
      .join("");
    if (text) lines.push(text);
  }
  return lines.join("");
}

const KANJI_REGEX = /[\u4E00-\u9FFF\u3400-\u4DBF]/u;

function normalizeJpTerm(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[\[\]]/g, "")
    .replace(/[\s~～・、。！？!?,.\-「」『』/／]/g, "")
    .trim();
}

function normalizeJpKana(raw: string | undefined): string {
  const cleaned = normalizeJpTerm(raw);
  if (!cleaned) return "";
  return toHiragana(cleaned, { passRomaji: false });
}

function normalizeFrTerm(raw: string | undefined): string {
  if (!raw) return "";
  let text = raw
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\([^)]*\)/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  // Strip leading French articles (keep reflexive se/s' since it changes verb meaning)
  text = text.replace(/^(?:(?:le|la|les|un|une|des|du|de\s+la|de\s+l')\s+|(?:l'|d')\s*)+/i, "");
  return text.replace(/[^a-z0-9]+/g, "").trim();
}

function getItemWordAndReading(item: StudyItem): { word: string; reading: string } | null {
  if (item.exerciseType === "vocab") {
    const p = item.payload as VocabPayload;
    return { word: p.word ?? "", reading: p.reading ?? "" };
  }
  if (item.exerciseType === "kanji") {
    const p = item.payload as KanjiPayload;
    return { word: p.fullWord ?? "", reading: p.promptKana ?? "" };
  }
  return null;
}

/**
 * Filter newly extracted Google Docs cards so they never duplicate words/expressions
 * already present in the textbook curriculum (`SEED_STUDY_ITEMS`), previously synced
 * Doc cursors, or earlier cards from the same sync run.
 *
 * - JP: matches kanji-bearing words by normalized kanji form (preserving homophones
 *   like 橋 vs 箸) and kana-only entries against existing kana words or readings.
 * - FR: normalizes case, diacritics, punctuation, and leading articles (le/la/les/l'/un/une/des/du)
 *   while keeping reflexive se/s' distinct.
 */
export function deduplicateExtractedDocItems(
  extracted: StudyItem[],
  existingItems: StudyItem[]
): StudyItem[] {
  const existingIds = new Set<string>();
  const jpKanjiWords = new Set<string>();
  const jpKanaWords = new Set<string>();
  const jpAllReadings = new Set<string>();
  const frTerms = new Set<string>();

  const indexItem = (item: StudyItem) => {
    existingIds.add(item.id);
    const terms = getItemWordAndReading(item);
    if (!terms) return;

    if (item.language === "JP") {
      const normWord = normalizeJpTerm(terms.word);
      const normReading = normalizeJpKana(terms.reading || (KANJI_REGEX.test(normWord) ? "" : normWord));
      if (normWord) {
        if (KANJI_REGEX.test(normWord)) {
          jpKanjiWords.add(normWord);
        } else {
          const kanaWord = normalizeJpKana(normWord);
          if (kanaWord) jpKanaWords.add(kanaWord);
        }
      }
      if (normReading && !KANJI_REGEX.test(normReading)) {
        jpAllReadings.add(normReading);
      }
    } else if (item.language === "FR") {
      const normFr = normalizeFrTerm(terms.word);
      if (normFr) frTerms.add(normFr);
    }
  };

  for (const item of existingItems) {
    indexItem(item);
  }

  const kept: StudyItem[] = [];
  for (const item of extracted) {
    if (existingIds.has(item.id)) continue;

    const terms = getItemWordAndReading(item);
    let isDuplicate = false;

    if (terms) {
      if (item.language === "JP") {
        const normWord = normalizeJpTerm(terms.word);
        const normReading = normalizeJpKana(terms.reading || (KANJI_REGEX.test(normWord) ? "" : normWord));
        if (normWord) {
          if (KANJI_REGEX.test(normWord)) {
            if (jpKanjiWords.has(normWord)) {
              isDuplicate = true;
            } else if (normReading && !KANJI_REGEX.test(normReading) && jpKanaWords.has(normReading)) {
              isDuplicate = true;
            }
          } else {
            const kanaWord = normalizeJpKana(normWord);
            if (kanaWord && (jpKanaWords.has(kanaWord) || jpAllReadings.has(kanaWord))) {
              isDuplicate = true;
            }
          }
        }
      } else if (item.language === "FR") {
        const normFr = normalizeFrTerm(terms.word);
        if (normFr && frTerms.has(normFr)) {
          isDuplicate = true;
        }
      }
    }

    if (isDuplicate) continue;
    kept.push(item);
    indexItem(item);
  }

  return kept;
}

export async function runDocsSyncForUser(params: {
  supabase: SupabaseClient;
  userId: string;
  accessToken: string;
  docIds: ConfiguredDocIds;
  requestedUnits?: Partial<Record<Language, string>>;
}): Promise<DocSyncRunOutcome> {
  const { supabase, userId, accessToken, docIds, requestedUnits = {} } = params;

  const [{ data: cursorRows }, { data: unitStateRows }, { data: remoteUnitRows }] =
    await Promise.all([
      supabase
        .from("doc_sync_cursors")
        .select("doc_id, synced_block_hashes")
        .eq("user_id", userId),
      supabase
        .from("user_unit_states")
        .select("unit_id, status")
        .eq("user_id", userId),
      supabase.from("curriculum_units").select("*"),
    ]);

  const mergedUnits = mergeCatalogUnits(
    CURRICULUM_UNITS,
    ((remoteUnitRows ?? []) as DbCurriculumUnitRow[]).map(mapDbUnitRow)
  );
  const validUnitIds = new Set(mergedUnits.map((u) => u.id));
  const dbUnitStates: Record<string, UnitStatus> = {};
  for (const row of (unitStateRows ?? []) as Array<{ unit_id: string; status: UnitStatus }>) {
    dbUnitStates[row.unit_id] = row.status;
  }

  const activeUnitIds: Record<Language, string> = {
    JP:
      requestedUnits.JP && validUnitIds.has(requestedUnits.JP)
        ? requestedUnits.JP
        : getActiveUnitIdForLanguage(mergedUnits, dbUnitStates, "JP"),
    FR:
      requestedUnits.FR && validUnitIds.has(requestedUnits.FR)
        ? requestedUnits.FR
        : getActiveUnitIdForLanguage(mergedUnits, dbUnitStates, "FR"),
  };

  const docs = buildConfiguredDocs(docIds, activeUnitIds);

  const cursorByDoc = new Map<string, StoredCursorPayload>();
  for (const row of cursorRows ?? []) {
    cursorByDoc.set(row.doc_id as string, parseCursorPayload(row.synced_block_hashes));
  }

  const baselineExistingItems: StudyItem[] = [
    ...SEED_STUDY_ITEMS,
    ...Array.from(cursorByDoc.values()).flatMap((c) => c.items),
  ];

  const newlyExtractedItems: StudyItem[] = [];
  const allSavedDocItems: StudyItem[] = [];
  let docsChecked = 0;
  let failedExtractions = 0;
  let remainingUnprocessedBlocks = 0;
  const nowIso = new Date().toISOString();

  for (const doc of docs) {
    let res: Response;
    try {
      res = await fetch(`https://docs.googleapis.com/v1/documents/${doc.id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      continue;
    }
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        status: 401,
        needsReconnect: true,
        error:
          "Google Docs permission expired or missing. Click “Reconnect Google” below and check the Docs read-only box.",
      };
    }
    if (!res.ok) continue;
    docsChecked += 1;

    const json = await res.json();
    const rawText = flattenGoogleDocText(json);
    const existingCursor = cursorByDoc.get(doc.id) ?? { hashes: [], items: [] };
    const seen = new Set<string>(existingCursor.hashes);

    const newBlocks =
      doc.kind === "fr_teacher"
        ? diffFrenchDateBlocks(rawText, seen)
        : diffParagraphBlocks(rawText, seen);

    const freshForDoc: StudyItem[] = [];

    if (newBlocks.length > 0) {
      // Cap per-sync batch to 6 newest blocks; leave any overflow blocks unmarked for the next sync
      const batch = newBlocks.slice(-6);
      remainingUnprocessedBlocks += Math.max(0, newBlocks.length - batch.length);

      let batchSucceeded = false;
      if (isOpenRouterConfigured()) {
        try {
          const llmItems = await extractDocItemsFromBlocks({
            language: doc.language,
            docKind: doc.kind,
            defaultUnitId: doc.defaultUnitId,
            blocks: batch,
          });
          freshForDoc.push(...llmItems);
          batchSucceeded = true;
        } catch {
          failedExtractions += 1;
          batchSucceeded = false;
        }
      } else {
        batchSucceeded = true;
      }

      // Deterministic fallback for JP personal romaji shorthand if LLM returned nothing (or isn't configured)
      if (batchSucceeded && freshForDoc.length === 0 && doc.kind === "jp_personal") {
        for (const b of batch) {
          for (const [idx, line] of b.text.split("\n").entries()) {
            const parsed = normalizePersonalJpLine(line);
            if (!parsed) continue;
            freshForDoc.push({
              id: `doc-${doc.kind}-${b.hash}-${idx}`,
              unitId: doc.defaultUnitId,
              language: "JP",
              exerciseType: "vocab",
              isQuickEligible: true,
              sourceRef: `Google Docs (${doc.kind})`,
              payload: {
                word: parsed.readingKana,
                reading: parsed.readingKana,
                meaning: parsed.rawGloss,
                contextSentence: parsed.original,
                exampleSentence: parsed.readingKana,
                exampleEnglish: parsed.rawGloss,
              },
            });
          }
        }
      }

      // ONLY advance seen hashes for blocks whose extraction actually succeeded
      if (batchSucceeded) {
        for (const b of batch) seen.add(b.hash);
      }
    }

    const dedupedFreshForDoc = deduplicateExtractedDocItems(freshForDoc, [
      ...baselineExistingItems,
      ...newlyExtractedItems,
    ]);

    const mergedDocItems = Array.from(
      new Map([...existingCursor.items, ...dedupedFreshForDoc].map((i) => [i.id, i])).values()
    );

    // Persist cursor hashes + extracted items privately under user's own row
    const { error: cursorError } = await supabase.from("doc_sync_cursors").upsert(
      {
        user_id: userId,
        doc_id: doc.id,
        doc_kind: doc.kind,
        synced_block_hashes: {
          hashes: Array.from(seen),
          items: mergedDocItems,
        },
        last_synced_at: nowIso,
      },
      { onConflict: "user_id,doc_id" }
    );
    if (cursorError) {
      return {
        ok: false,
        status: 503,
        error: "Unable to save Google Docs sync progress right now. Please try again.",
      };
    }

    newlyExtractedItems.push(...dedupedFreshForDoc);
    allSavedDocItems.push(...mergedDocItems);
  }

  const suffixParts: string[] = [];
  if (remainingUnprocessedBlocks > 0) {
    suffixParts.push(`${remainingUnprocessedBlocks} older block(s) left for next sync`);
  }
  if (failedExtractions > 0) {
    suffixParts.push(`${failedExtractions} doc(s) will retry on next sync`);
  }
  const suffix = suffixParts.length > 0 ? ` (${suffixParts.join(", ")}).` : ".";

  return {
    ok: true,
    syncedAt: nowIso,
    docsChecked,
    allSavedDocItems,
    newlyAddedCount: newlyExtractedItems.length,
    remainingUnprocessedBlocks,
    failedExtractions,
    message:
      newlyExtractedItems.length > 0
        ? `Synced ${docsChecked} Google Docs: added ${newlyExtractedItems.length} new ${newlyExtractedItems.length === 1 ? "item" : "items"} into Sprint${suffix}`
        : `Checked ${docsChecked} Google Docs: everything is already up to date${suffix}`,
  };
}
