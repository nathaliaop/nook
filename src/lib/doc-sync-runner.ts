import type { SupabaseClient } from "@supabase/supabase-js";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { extractDocItemsFromBlocks, isOpenRouterConfigured } from "@/lib/ai/openrouter";
import { projectCleanDocSyncStudyItem } from "@/lib/backup";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import { decodeDefiLessonsFromDb, decodeDefiVocabPrepFromDb } from "@/lib/defi-lessons";
import {
  diffFrenchDateBlocks,
  diffParagraphBlocks,
  normalizePersonalJpLine,
} from "@/lib/doc-sync";
import { isEmailAdmin, isEmailAllowedForAi, parseAdminEmails } from "@/lib/supabase/ai-auth";
import { mapDbUnitRow, mergeCatalogUnits, type DbCurriculumUnitRow } from "@/lib/supabase/sync";
import {
  deduplicateExtractedDocItems,
  isGrammarPatternVocabCard,
  isValidDocSyncStudyItem,
} from "@/lib/vocab-filter";
import type { Language, StudyItem, UnitStatus } from "@/types/nook";

export { deduplicateExtractedDocItems };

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
  lastSyncedAt?: string | null;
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
      hasMore?: boolean;
      fullyPersistedDocIds?: string[];
      partiallyPersistedDocIds?: string[];
      lastError?: string;
      message: string;
    }
  | {
      ok: false;
      status: number;
      needsReconnect?: boolean;
      fullyPersistedDocIds?: string[];
      partiallyPersistedDocIds?: string[];
      newlyAddedCount?: number;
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
      items: Array.isArray(obj.items)
        ? obj.items
            .filter(
              (item): item is StudyItem =>
                isValidDocSyncStudyItem(item) && !isGrammarPatternVocabCard(item)
            )
            .map(projectCleanDocSyncStudyItem)
        : [],
    };
  }
  return { hashes: [], items: [] };
}

export function getDefaultConfiguredDocIds(
  env: Record<string, string | undefined> = process.env
): ConfiguredDocIds {
  const ids: ConfiguredDocIds = {};
  if (env.GOOGLE_DOC_FR_TEACHER_ID?.trim()) ids.fr_teacher = env.GOOGLE_DOC_FR_TEACHER_ID.trim();
  if (env.GOOGLE_DOC_JP_TEACHER_ID?.trim()) {
    ids.jp_teacher = env.GOOGLE_DOC_JP_TEACHER_ID.trim();
  }
  if (env.GOOGLE_DOC_JP_PERSONAL_ID?.trim()) ids.jp_personal = env.GOOGLE_DOC_JP_PERSONAL_ID.trim();
  if (env.GOOGLE_DOC_FR_PERSONAL_ID?.trim()) ids.fr_personal = env.GOOGLE_DOC_FR_PERSONAL_ID.trim();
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

/**
 * Resolve weekly automated Google Docs sync targets strictly from ADMIN_EMAILS.
 * Fail-closed: every target email must be in both ADMIN_EMAILS and ALLOWED_AI_EMAILS,
 * and at least one Google Doc ID must be configured.
 */
export function resolveWeeklyDocSyncTargets(
  env: Record<string, string | undefined> = process.env
): WeeklyDocSyncTarget[] {
  const docIds = getDefaultConfiguredDocIds(env);
  if (!hasAnyConfiguredDocId(docIds)) return [];

  const targets: WeeklyDocSyncTarget[] = [];
  for (const email of parseAdminEmails(env.ADMIN_EMAILS)) {
    if (!email.includes("@")) continue;
    if (!isEmailAllowedForAi(email, env.ALLOWED_AI_EMAILS)) continue;
    targets.push({ email, docIds });
  }
  return targets;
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
 * Resolve which Google Docs a signed-in user is allowed to sync on demand.
 * Strictly admin-only: only emails in both ADMIN_EMAILS and ALLOWED_AI_EMAILS
 * receive all configured Docs. All other users receive {}.
 */
export function getConfiguredDocIdsForUser(
  email: string | null | undefined,
  env: Record<string, string | undefined> = process.env
): ConfiguredDocIds {
  if (!email) return {};
  if (!isEmailAllowedForAi(email, env.ALLOWED_AI_EMAILS)) return {};
  if (!isEmailAdmin(email, env.ADMIN_EMAILS)) return {};
  return getDefaultConfiguredDocIds(env);
}

function asPlainObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function paragraphText(paragraph: Record<string, unknown>): string {
  const elements = paragraph.elements;
  if (!Array.isArray(elements)) return "";
  return elements
    .map((el) => {
      const textRun = asPlainObject(asPlainObject(el)?.textRun);
      const contentStr = textRun?.content;
      return typeof contentStr === "string" ? contentStr : "";
    })
    .join("")
    .replace(/\u000b/g, "\n");
}

/**
 * Collect text from Google Docs StructuralElements: paragraphs (soft line breaks,
 * returned as \u000b, become newlines) and tables (each row becomes one
 * "cell - cell" line so vocab tables reach the block diff). Tables of contents are
 * skipped because they only repeat heading text, which would duplicate date markers.
 */
function collectStructuralText(content: unknown[], lines: string[], depth: number): void {
  if (depth > 8) return;
  for (const block of content) {
    const obj = asPlainObject(block);
    if (!obj) continue;
    const paragraph = asPlainObject(obj.paragraph);
    if (paragraph) {
      const text = paragraphText(paragraph);
      if (text) lines.push(text);
      continue;
    }
    const table = asPlainObject(obj.table);
    if (!table || !Array.isArray(table.tableRows)) continue;
    for (const row of table.tableRows) {
      const cellsRaw = asPlainObject(row)?.tableCells;
      if (!Array.isArray(cellsRaw)) continue;
      const cells = cellsRaw
        .map((cell) => {
          const cellContent = asPlainObject(cell)?.content;
          if (!Array.isArray(cellContent)) return "";
          const cellLines: string[] = [];
          collectStructuralText(cellContent, cellLines, depth + 1);
          return cellLines.join("").replace(/\s*\n\s*/g, " ").trim();
        })
        .filter(Boolean);
      if (cells.length > 0) lines.push(`${cells.join(" - ")}\n`);
    }
  }
}

export function flattenGoogleDocText(docJson: unknown): string {
  const body = asPlainObject(asPlainObject(docJson)?.body);
  const content = body?.content;
  if (!Array.isArray(content)) return "";
  const lines: string[] = [];
  collectStructuralText(content, lines, 0);
  return lines.join("");
}

export async function runDocsSyncForUser(params: {
  supabase: SupabaseClient;
  userId: string;
  accessToken: string;
  docIds: ConfiguredDocIds;
  requestedUnits?: Partial<Record<Language, string>>;
  uiLocale?: "en" | "pt";
  reset?: boolean;
  skipResetDocIds?: string[];
  skipFetchDocIds?: string[];
  priorNewlyAddedCount?: number;
  priorProgressInRequest?: boolean;
  timeBudgetMs?: number;
}): Promise<DocSyncRunOutcome> {
  const {
    supabase,
    userId,
    accessToken,
    docIds,
    requestedUnits = {},
    uiLocale,
    reset = false,
    skipResetDocIds = [],
    skipFetchDocIds = [],
    priorNewlyAddedCount = 0,
    priorProgressInRequest = false,
    timeBudgetMs = 24_000,
  } = params;
  const startedAt = Date.now();
  const isPt = uiLocale === "pt";

  const [
    { data: cursorRows, error: cursorReadError },
    { data: unitStateRows },
    { data: remoteUnitRows },
    defiSettingsRes,
  ] = await Promise.all([
    supabase
      .from("doc_sync_cursors")
      .select("doc_id, synced_block_hashes, last_synced_at")
      .eq("user_id", userId),
    supabase
      .from("user_unit_states")
      .select("unit_id, status")
      .eq("user_id", userId),
    supabase.from("curriculum_units").select("*"),
    supabase
      .from("user_settings")
      .select("defi_unlocked_lessons, defi_vocab_prep_lessons")
      .eq("user_id", userId),
  ]);

  let userSettingsRows: unknown = defiSettingsRes.data;
  if (defiSettingsRes.error) {
    const fallbackRes = await supabase
      .from("user_settings")
      .select("defi_vocab_prep_lessons")
      .eq("user_id", userId);
    userSettingsRows = fallbackRes.data;
  }

  if (cursorReadError) {
    return {
      ok: false,
      status: 503,
      error: isPt
        ? "Não foi possível ler o histórico de sincronização do Google Docs agora. Tente novamente."
        : "Unable to read Google Docs sync history right now. Please try again.",
    };
  }

  const mergedUnits = mergeCatalogUnits(
    CURRICULUM_UNITS,
    ((remoteUnitRows ?? []) as DbCurriculumUnitRow[]).map(mapDbUnitRow)
  );
  const validUnitIds = new Set(mergedUnits.map((u) => u.id));
  const dbUnitStates: Record<string, UnitStatus> = {};
  for (const row of (unitStateRows ?? []) as Array<{ unit_id: string; status: UnitStatus }>) {
    dbUnitStates[row.unit_id] = row.status;
  }
  const userSettingsRow = Array.isArray(userSettingsRows)
    ? (userSettingsRows[0] as
        | { defi_unlocked_lessons?: unknown; defi_vocab_prep_lessons?: unknown }
        | undefined)
    : (userSettingsRows as
        | { defi_unlocked_lessons?: unknown; defi_vocab_prep_lessons?: unknown }
        | null
        | undefined);
  const hasDefiUnlockedCol = Boolean(
    userSettingsRow &&
      "defi_unlocked_lessons" in userSettingsRow &&
      userSettingsRow.defi_unlocked_lessons &&
      typeof userSettingsRow.defi_unlocked_lessons === "object"
  );
  const decodedDefi = hasDefiUnlockedCol
    ? decodeDefiLessonsFromDb(userSettingsRow?.defi_unlocked_lessons)
    : null;
  const decodedVocabPrep = decodeDefiVocabPrepFromDb(userSettingsRow?.defi_vocab_prep_lessons);
  const defiContext = {
    defiUnlockedLessons: decodedDefi
      ? decodedDefi.defiUnlockedLessons
      : decodedVocabPrep.hasPackedDefiState
        ? decodedVocabPrep.defiUnlockedLessons
        : undefined,
    defiSprintLessons: decodedDefi
      ? decodedDefi.defiSprintLessons
      : decodedVocabPrep.hasPackedDefiState
        ? decodedVocabPrep.defiSprintLessons
        : undefined,
    defiVocabPrepLessons: decodedVocabPrep.defiVocabPrepLessons,
  };

  const activeUnitIds: Record<Language, string> = {
    JP:
      requestedUnits.JP && validUnitIds.has(requestedUnits.JP)
        ? requestedUnits.JP
        : getActiveUnitIdForLanguage(mergedUnits, dbUnitStates, "JP", defiContext),
    FR:
      requestedUnits.FR && validUnitIds.has(requestedUnits.FR)
        ? requestedUnits.FR
        : getActiveUnitIdForLanguage(mergedUnits, dbUnitStates, "FR", defiContext),
  };

  const docs = buildConfiguredDocs(docIds, activeUnitIds);

  const skipResetSet = new Set(skipResetDocIds);
  const skipFetchSet = new Set(skipFetchDocIds);
  const storedCursorByDoc = new Map<string, StoredCursorPayload>();
  for (const row of cursorRows ?? []) {
    storedCursorByDoc.set(row.doc_id as string, {
      ...parseCursorPayload(row.synced_block_hashes),
      lastSyncedAt: typeof row.last_synced_at === "string" ? row.last_synced_at : null,
    });
  }

  const configuredDocIdSet = new Set(docs.map((d) => d.id));
  const baselineExistingItems: StudyItem[] = [
    ...SEED_STUDY_ITEMS,
    ...Array.from(storedCursorByDoc.entries())
      .filter(
        ([docId]) =>
          !configuredDocIdSet.has(docId) ||
          !reset ||
          skipResetSet.has(docId) ||
          skipFetchSet.has(docId)
      )
      .flatMap(([, c]) => c.items),
  ];

  const newlyExtractedItems: StudyItem[] = [];
  const allSavedDocItems: StudyItem[] = Array.from(storedCursorByDoc.entries())
    .filter(([docId]) => !configuredDocIdSet.has(docId))
    .flatMap(([, c]) => c.items);
  const fullyPersistedDocIds: string[] = [];
  const partiallyPersistedDocIds: string[] = [];
  let docsChecked = 0;
  let failedExtractions = 0;
  let lastExtractionError: string | null = null;
  let keptExistingDocsOnReset = 0;
  let retryableFailedDocs = 0;
  let deferredResetDocs = 0;
  let deferredRetryableDocs = 0;
  let remainingUnprocessedBlocks = 0;
  let hasMore = false;
  let processedAnyDocInCall = false;
  const nowIso = new Date().toISOString();

  for (const doc of docs) {
    const storedCursor = storedCursorByDoc.get(doc.id) ?? {
      hashes: [],
      items: [],
      lastSyncedAt: null,
    };
    if (skipFetchSet.has(doc.id)) {
      docsChecked += 1;
      allSavedDocItems.push(...storedCursor.items);
      continue;
    }
    const shouldResetDoc = reset && !skipResetSet.has(doc.id);
    if (
      (processedAnyDocInCall || priorProgressInRequest) &&
      timeBudgetMs > 0 &&
      Date.now() - startedAt >= timeBudgetMs
    ) {
      hasMore = true;
      if (shouldResetDoc) {
        deferredResetDocs += 1;
      } else {
        deferredRetryableDocs += 1;
      }
      allSavedDocItems.push(...storedCursor.items);
      continue;
    }
    processedAnyDocInCall = true;
    const existingCursor = shouldResetDoc
      ? { hashes: [], items: [], lastSyncedAt: null }
      : storedCursor;
    let res: Response;
    try {
      res = await fetch(`https://docs.googleapis.com/v1/documents/${doc.id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(15_000),
      });
    } catch (err) {
      failedExtractions += 1;
      lastExtractionError = err instanceof Error ? err.message : String(err);
      allSavedDocItems.push(...storedCursor.items);
      if (shouldResetDoc) {
        keptExistingDocsOnReset += 1;
        baselineExistingItems.push(...storedCursor.items);
      } else {
        retryableFailedDocs += 1;
      }
      continue;
    }
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        status: 401,
        needsReconnect: true,
        ...(fullyPersistedDocIds.length > 0 ? { fullyPersistedDocIds } : {}),
        ...(partiallyPersistedDocIds.length > 0 ? { partiallyPersistedDocIds } : {}),
        ...(priorNewlyAddedCount + newlyExtractedItems.length > 0
          ? { newlyAddedCount: priorNewlyAddedCount + newlyExtractedItems.length }
          : {}),
        error: isPt
          ? "A permissão do Google Docs expirou ou está ausente. Clique em “Reconectar com Google” abaixo e marque a permissão de leitura do Docs."
          : "Google Docs permission expired or missing. Click “Reconnect Google” below and check the Docs read-only box.",
      };
    }
    if (!res.ok) {
      failedExtractions += 1;
      lastExtractionError = `Google Docs HTTP ${res.status}`;
      allSavedDocItems.push(...storedCursor.items);
      if (shouldResetDoc) {
        keptExistingDocsOnReset += 1;
        baselineExistingItems.push(...storedCursor.items);
      } else {
        retryableFailedDocs += 1;
      }
      continue;
    }

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      failedExtractions += 1;
      allSavedDocItems.push(...storedCursor.items);
      if (shouldResetDoc) {
        keptExistingDocsOnReset += 1;
        baselineExistingItems.push(...storedCursor.items);
      } else {
        retryableFailedDocs += 1;
      }
      continue;
    }
    if (!json || typeof json !== "object" || Array.isArray(json)) {
      failedExtractions += 1;
      allSavedDocItems.push(...storedCursor.items);
      if (shouldResetDoc) {
        keptExistingDocsOnReset += 1;
        baselineExistingItems.push(...storedCursor.items);
      } else {
        retryableFailedDocs += 1;
      }
      continue;
    }
    const rawText = flattenGoogleDocText(json);
    const seen = new Set<string>(existingCursor.hashes);

    const newBlocks =
      doc.kind === "fr_teacher"
        ? diffFrenchDateBlocks(rawText, seen)
        : diffParagraphBlocks(rawText, seen);

    if (
      newBlocks.length > 0 &&
      (priorProgressInRequest ||
        fullyPersistedDocIds.length > 0 ||
        partiallyPersistedDocIds.length > 0) &&
      timeBudgetMs > 0 &&
      Date.now() - startedAt >= timeBudgetMs
    ) {
      hasMore = true;
      allSavedDocItems.push(...storedCursor.items);
      continue;
    }
    docsChecked += 1;

    const freshForDoc: StudyItem[] = [];
    let docExtractionFailed = false;
    let docStoppedByBudget = false;
    let docRemainingBlocks = 0;
    let hasSucceededChunk = false;

    if (newBlocks.length > 0) {
      // Process unseen blocks in smaller chunks of 4 (up to 2 chunks concurrently) within the
      // per-request time budget so full Claude re-syncs finish reliably without timeouts or 429s.
      const CHUNK_SIZE = 4;
      const CONCURRENCY = 2;
      const chunks: Array<typeof newBlocks> = [];
      for (let i = 0; i < newBlocks.length; i += CHUNK_SIZE) {
        chunks.push(newBlocks.slice(i, i + CHUNK_SIZE));
      }

      const textbookThemes = mergedUnits
        .filter(
          (u) =>
            u.language === doc.language &&
            !u.hiddenInV1 &&
            u.track !== "kana" &&
            u.track !== "bkb"
        )
        .map((u) => `${u.code}: ${u.title}`.slice(0, 90))
        .slice(0, 40);

      const summarizeExistingNoteCards = (items: StudyItem[]): string[] => {
        const seenLabels = new Set<string>();
        const labels: string[] = [];
        for (const item of items) {
          if (item.language !== doc.language) continue;
          const p = item.payload as {
            word?: unknown;
            cue?: unknown;
            prompt?: unknown;
            answerDisplay?: unknown;
          };
          const rawLabel =
            item.exerciseType === "vocab" && typeof p.word === "string"
              ? `vocab: ${p.word}`
              : item.exerciseType === "cloze" && typeof p.cue === "string"
                ? `cloze: ${p.cue}${typeof p.answerDisplay === "string" ? ` (${p.answerDisplay})` : ""}`
                : item.exerciseType === "produce" && typeof p.cue === "string"
                  ? `produce: ${p.cue}`
                  : item.exerciseType === "nuance" && typeof p.prompt === "string"
                    ? `nuance: ${p.prompt}`
                    : "";
          const clean = rawLabel.trim().slice(0, 90);
          if (!clean || seenLabels.has(clean.toLowerCase())) continue;
          seenLabels.add(clean.toLowerCase());
          labels.push(clean);
        }
        return labels.slice(-40);
      };

      for (let waveStart = 0; waveStart < chunks.length; waveStart += CONCURRENCY) {
        if (waveStart > 0 && timeBudgetMs > 0 && Date.now() - startedAt >= timeBudgetMs) {
          for (let remIdx = waveStart; remIdx < chunks.length; remIdx += 1) {
            docRemainingBlocks += chunks[remIdx].length;
          }
          docStoppedByBudget = true;
          hasMore = true;
          break;
        }
        const existingNoteCards = summarizeExistingNoteCards([
          ...existingCursor.items,
          ...newlyExtractedItems,
          ...freshForDoc,
        ]);
        const wave = chunks.slice(waveStart, waveStart + CONCURRENCY);
        const results = await Promise.all(
          wave.map(async (chunk) => {
            const chunkItems: StudyItem[] = [];
            let chunkSucceeded = false;
            let chunkError: string | null = null;

            if (isOpenRouterConfigured()) {
              try {
                const llmItems = await extractDocItemsFromBlocks({
                  language: doc.language,
                  docKind: doc.kind,
                  defaultUnitId: doc.defaultUnitId,
                  blocks: chunk,
                  existingTextbookThemes: textbookThemes,
                  existingNoteCards,
                  uiLocale,
                });
                chunkItems.push(
                  ...(isPt
                    ? llmItems.map((item) => ({ ...item, contentLocale: "pt" as const }))
                    : llmItems)
                );
                chunkSucceeded = true;
              } catch (err) {
                const detail =
                  err && typeof err === "object" && "upstreamDetail" in err && typeof err.upstreamDetail === "string"
                    ? err.upstreamDetail
                    : "";
                const baseMsg = err instanceof Error ? err.message : String(err);
                chunkError = detail ? `${baseMsg} [${detail}]` : baseMsg;
                console.error("[doc-sync] chunk extraction failed", {
                  docKind: doc.kind,
                  blocks: chunk.length,
                  error: chunkError,
                });
                chunkSucceeded = false;
              }
            } else if (doc.kind === "jp_personal") {
              // Only jp_personal has a deterministic fallback when OpenRouter is unconfigured.
              chunkSucceeded = true;
            } else {
              chunkError = isPt
                ? "Chave de API do OpenRouter não configurada"
                : "OpenRouter API key not configured";
              chunkSucceeded = false;
            }

            // Deterministic fallback for JP personal romaji shorthand if LLM returned nothing (or isn't configured)
            if (chunkSucceeded && chunkItems.length === 0 && doc.kind === "jp_personal") {
              for (const b of chunk) {
                for (const [idx, line] of b.text.split("\n").entries()) {
                  const parsed = normalizePersonalJpLine(line);
                  if (!parsed) continue;
                  chunkItems.push({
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

            return { chunk, chunkItems, chunkSucceeded, chunkError };
          })
        );

        for (const { chunk, chunkItems, chunkSucceeded, chunkError } of results) {
          if (chunkSucceeded) {
            hasSucceededChunk = true;
            freshForDoc.push(...chunkItems);
            for (const b of chunk) seen.add(b.hash);
          } else {
            docExtractionFailed = true;
            if (chunkError) lastExtractionError = chunkError;
          }
        }
      }

      if (docExtractionFailed) {
        failedExtractions += 1;
      }
    }

    const dedupedFreshForDoc = deduplicateExtractedDocItems(
      freshForDoc.filter((i) => !isGrammarPatternVocabCard(i)),
      [...baselineExistingItems, ...newlyExtractedItems]
    );

    const cleanedExistingForDoc = deduplicateExtractedDocItems(
      existingCursor.items.filter((i) => !isGrammarPatternVocabCard(i)),
      SEED_STUDY_ITEMS
    );

    const mergedDocItems = Array.from(
      new Map(
        [...cleanedExistingForDoc, ...dedupedFreshForDoc]
          .filter((i) => !isGrammarPatternVocabCard(i))
          .map((i) => [i.id, i])
      ).values()
    );

    // Persist cursor hashes + extracted items privately under user's own row.
    // On partial extraction failure or time-budget checkpoint, save succeeded chunks while
    // preserving prior last_synced_at so continuation calls only process remaining blocks.
    const isPartialDoc = docExtractionFailed || docStoppedByBudget;
    let persisted = false;
    if (!docExtractionFailed || hasSucceededChunk) {
      const { error: cursorError } = await supabase.from("doc_sync_cursors").upsert(
        {
          user_id: userId,
          doc_id: doc.id,
          doc_kind: doc.kind,
          synced_block_hashes: {
            hashes: Array.from(seen),
            items: mergedDocItems,
          },
          last_synced_at: isPartialDoc ? (existingCursor.lastSyncedAt ?? null) : nowIso,
        },
        { onConflict: "user_id,doc_id" }
      );
      if (cursorError) {
        if (!docExtractionFailed) {
          return {
            ok: false,
            status: 503,
            error: isPt
              ? "Não foi possível salvar o progresso da sincronização do Google Docs agora. Tente novamente."
              : "Unable to save Google Docs sync progress right now. Please try again.",
          };
        }
      } else {
        persisted = true;
      }
    }

    if (persisted) {
      remainingUnprocessedBlocks += docRemainingBlocks;
      if (docExtractionFailed) {
        retryableFailedDocs += 1;
      }
      if (isPartialDoc) {
        partiallyPersistedDocIds.push(doc.id);
      } else {
        fullyPersistedDocIds.push(doc.id);
      }
      newlyExtractedItems.push(...dedupedFreshForDoc);
      allSavedDocItems.push(...mergedDocItems);
    } else {
      if (docExtractionFailed) {
        if (shouldResetDoc) {
          keptExistingDocsOnReset += 1;
        } else {
          retryableFailedDocs += 1;
        }
      }
      allSavedDocItems.push(...storedCursor.items);
      if (shouldResetDoc) baselineExistingItems.push(...storedCursor.items);
    }
  }

  const madeProgress =
    priorProgressInRequest ||
    fullyPersistedDocIds.length > 0 ||
    partiallyPersistedDocIds.length > 0;
  if (!madeProgress && (deferredResetDocs > 0 || deferredRetryableDocs > 0)) {
    failedExtractions += deferredResetDocs + deferredRetryableDocs;
    keptExistingDocsOnReset += deferredResetDocs;
    retryableFailedDocs += deferredRetryableDocs;
  }
  const totalNewlyAdded = priorNewlyAddedCount + newlyExtractedItems.length;
  const suffixParts: string[] = [];
  if (remainingUnprocessedBlocks > 0) {
    suffixParts.push(
      isPt
        ? `${remainingUnprocessedBlocks} ${remainingUnprocessedBlocks === 1 ? "bloco mais antigo restante" : "blocos mais antigos restantes"} para a próxima sincronização`
        : `${remainingUnprocessedBlocks} older block(s) left for next sync`
    );
  }
  if (keptExistingDocsOnReset > 0) {
    suffixParts.push(
      isPt
        ? `${keptExistingDocsOnReset} ${keptExistingDocsOnReset === 1 ? "documento manteve" : "documentos mantiveram"} os cartões antigos, execute a ressincronização do zero novamente para tentar de novo`
        : `${keptExistingDocsOnReset} doc(s) kept existing cards, run Re-sync from scratch again to retry`
    );
  }
  if (retryableFailedDocs > 0) {
    suffixParts.push(
      isPt
        ? `${retryableFailedDocs} ${retryableFailedDocs === 1 ? "documento tentará" : "documentos tentarão"} novamente na próxima sincronização`
        : `${retryableFailedDocs} doc(s) will retry on next sync`
    );
  }
  if (failedExtractions > 0 && lastExtractionError) {
    const compactError = lastExtractionError.replace(/\s+/g, " ").trim().slice(0, 220);
    if (compactError) {
      suffixParts.push(isPt ? `último erro: ${compactError}` : `last error: ${compactError}`);
    }
  }
  const suffix = suffixParts.length > 0 ? ` (${suffixParts.join(", ")}).` : ".";

  return {
    ok: true,
    syncedAt: nowIso,
    docsChecked,
    allSavedDocItems: deduplicateExtractedDocItems(allSavedDocItems, SEED_STUDY_ITEMS),
    newlyAddedCount: totalNewlyAdded,
    remainingUnprocessedBlocks,
    failedExtractions,
    ...(hasMore && madeProgress ? { hasMore: true } : {}),
    ...(fullyPersistedDocIds.length > 0 ? { fullyPersistedDocIds } : {}),
    ...(partiallyPersistedDocIds.length > 0 ? { partiallyPersistedDocIds } : {}),
    ...(failedExtractions > 0 && lastExtractionError
      ? { lastError: lastExtractionError.replace(/\s+/g, " ").trim().slice(0, 220) }
      : {}),
    message: isPt
      ? totalNewlyAdded > 0
        ? `Sincronizou ${docsChecked} Google Docs: adicionou ${totalNewlyAdded} ${totalNewlyAdded === 1 ? "novo item" : "novos itens"} ao Sprint${suffix}`
        : `Verificou ${docsChecked} Google Docs: tudo já está atualizado${suffix}`
      : totalNewlyAdded > 0
        ? `Synced ${docsChecked} Google Docs: added ${totalNewlyAdded} new ${totalNewlyAdded === 1 ? "item" : "items"} into Sprint${suffix}`
        : `Checked ${docsChecked} Google Docs: everything is already up to date${suffix}`,
  };
}
