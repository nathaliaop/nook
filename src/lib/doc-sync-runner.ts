import type { SupabaseClient } from "@supabase/supabase-js";
import { toHiragana } from "wanakana";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { extractDocItemsFromBlocks, isOpenRouterConfigured } from "@/lib/ai/openrouter";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import { decodeDefiLessonsFromDb, sanitizeDefiLessonIndexMap } from "@/lib/defi-lessons";
import {
  diffFrenchDateBlocks,
  diffParagraphBlocks,
  normalizePersonalJpLine,
} from "@/lib/doc-sync";
import { isEmailAdmin, isEmailAllowedForAi, parseAdminEmails } from "@/lib/supabase/ai-auth";
import { mapDbUnitRow, mergeCatalogUnits, type DbCurriculumUnitRow } from "@/lib/supabase/sync";
import { isGrammarPatternVocabCard, isValidDocSyncStudyItem } from "@/lib/vocab-filter";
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
      items: Array.isArray(obj.items)
        ? obj.items.filter(
            (item): item is StudyItem =>
              isValidDocSyncStudyItem(item) && !isGrammarPatternVocabCard(item)
          )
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

function flattenGoogleDocText(docJson: unknown): string {
  if (!docJson || typeof docJson !== "object" || Array.isArray(docJson)) return "";
  const body = (docJson as { body?: unknown }).body;
  if (!body || typeof body !== "object" || Array.isArray(body)) return "";
  const content = (body as { content?: unknown }).content;
  if (!Array.isArray(content)) return "";
  const lines: string[] = [];
  for (const block of content) {
    if (!block || typeof block !== "object" || Array.isArray(block)) continue;
    const paragraph = (block as { paragraph?: unknown }).paragraph;
    if (!paragraph || typeof paragraph !== "object" || Array.isArray(paragraph)) continue;
    const elements = (paragraph as { elements?: unknown }).elements;
    if (!Array.isArray(elements)) continue;
    const text = elements
      .map((el) => {
        if (!el || typeof el !== "object" || Array.isArray(el)) return "";
        const textRun = (el as { textRun?: unknown }).textRun;
        if (!textRun || typeof textRun !== "object" || Array.isArray(textRun)) return "";
        const contentStr = (textRun as { content?: unknown }).content;
        return typeof contentStr === "string" ? contentStr : "";
      })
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
  text = text.replace(/^(?:(?:le|la|les|un|une|des|du|de\s+la)\s+|(?:de\s+l'|l'|d')\s*)+/i, "");
  return text.replace(/[^a-z0-9]+/g, "").trim();
}

function getItemWordAndReading(item: StudyItem): { word: string; reading: string } | null {
  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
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
  uiLocale?: "en" | "pt";
}): Promise<DocSyncRunOutcome> {
  const { supabase, userId, accessToken, docIds, requestedUnits = {}, uiLocale } = params;
  const isPt = uiLocale === "pt";

  const [
    { data: cursorRows, error: cursorReadError },
    { data: unitStateRows },
    { data: remoteUnitRows },
    { data: userSettingsRows },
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
  const decodedDefi = decodeDefiLessonsFromDb(userSettingsRow?.defi_unlocked_lessons);
  const defiVocabPrep = sanitizeDefiLessonIndexMap(userSettingsRow?.defi_vocab_prep_lessons);
  const defiContext = {
    defiUnlockedLessons: decodedDefi.defiUnlockedLessons,
    defiSprintLessons: decodedDefi.defiSprintLessons,
    defiVocabPrepLessons: defiVocabPrep,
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

  const cursorByDoc = new Map<string, StoredCursorPayload>();
  for (const row of cursorRows ?? []) {
    cursorByDoc.set(row.doc_id as string, {
      ...parseCursorPayload(row.synced_block_hashes),
      lastSyncedAt: typeof row.last_synced_at === "string" ? row.last_synced_at : null,
    });
  }

  const baselineExistingItems: StudyItem[] = [
    ...SEED_STUDY_ITEMS,
    ...Array.from(cursorByDoc.values()).flatMap((c) => c.items),
  ];

  const newlyExtractedItems: StudyItem[] = [];
  const allSavedDocItems: StudyItem[] = [];
  let docsChecked = 0;
  let failedExtractions = 0;
  const remainingUnprocessedBlocks: number = 0;
  const nowIso = new Date().toISOString();

  for (const doc of docs) {
    const existingCursor = cursorByDoc.get(doc.id) ?? {
      hashes: [],
      items: [],
      lastSyncedAt: null,
    };
    let res: Response;
    try {
      res = await fetch(`https://docs.googleapis.com/v1/documents/${doc.id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      failedExtractions += 1;
      allSavedDocItems.push(...existingCursor.items);
      continue;
    }
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        status: 401,
        needsReconnect: true,
        error: isPt
          ? "A permissão do Google Docs expirou ou está ausente. Clique em “Reconectar com Google” abaixo e marque a permissão de leitura do Docs."
          : "Google Docs permission expired or missing. Click “Reconnect Google” below and check the Docs read-only box.",
      };
    }
    if (!res.ok) {
      failedExtractions += 1;
      allSavedDocItems.push(...existingCursor.items);
      continue;
    }
    docsChecked += 1;

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      failedExtractions += 1;
      allSavedDocItems.push(...existingCursor.items);
      continue;
    }
    if (!json || typeof json !== "object" || Array.isArray(json)) {
      failedExtractions += 1;
      allSavedDocItems.push(...existingCursor.items);
      continue;
    }
    const rawText = flattenGoogleDocText(json);
    const seen = new Set<string>(existingCursor.hashes);

    const newBlocks =
      doc.kind === "fr_teacher"
        ? diffFrenchDateBlocks(rawText, seen)
        : diffParagraphBlocks(rawText, seen);

    const freshForDoc: StudyItem[] = [];
    let docExtractionFailed = false;
    let hasSucceededChunk = false;

    if (newBlocks.length > 0) {
      // Process all unseen blocks in chunks of 12 (up to 3 chunks concurrently) so every new
      // block is captured in a single sync without overflowing a single LLM prompt.
      const CHUNK_SIZE = 12;
      const CONCURRENCY = 3;
      const chunks: Array<typeof newBlocks> = [];
      for (let i = 0; i < newBlocks.length; i += CHUNK_SIZE) {
        chunks.push(newBlocks.slice(i, i + CHUNK_SIZE));
      }

      for (let waveStart = 0; waveStart < chunks.length; waveStart += CONCURRENCY) {
        const wave = chunks.slice(waveStart, waveStart + CONCURRENCY);
        const results = await Promise.all(
          wave.map(async (chunk) => {
            const chunkItems: StudyItem[] = [];
            let chunkSucceeded = false;

            if (isOpenRouterConfigured()) {
              try {
                const llmItems = await extractDocItemsFromBlocks({
                  language: doc.language,
                  docKind: doc.kind,
                  defaultUnitId: doc.defaultUnitId,
                  blocks: chunk,
                });
                chunkItems.push(...llmItems);
                chunkSucceeded = true;
              } catch {
                chunkSucceeded = false;
              }
            } else if (doc.kind === "jp_personal") {
              // Only jp_personal has a deterministic fallback when OpenRouter is unconfigured.
              chunkSucceeded = true;
            } else {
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

            return { chunk, chunkItems, chunkSucceeded };
          })
        );

        for (const { chunk, chunkItems, chunkSucceeded } of results) {
          if (chunkSucceeded) {
            hasSucceededChunk = true;
            freshForDoc.push(...chunkItems);
            for (const b of chunk) seen.add(b.hash);
          } else {
            docExtractionFailed = true;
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

    const mergedDocItems = Array.from(
      new Map(
        [...existingCursor.items, ...dedupedFreshForDoc]
          .filter((i) => !isGrammarPatternVocabCard(i))
          .map((i) => [i.id, i])
      ).values()
    );

    // Persist cursor hashes + extracted items privately under user's own row.
    // On partial extraction failure, save succeeded chunks while preserving prior last_synced_at
    // so scheduled cron retries only re-process failed blocks without losing completed ones.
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
          last_synced_at: docExtractionFailed ? (existingCursor.lastSyncedAt ?? null) : nowIso,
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
      newlyExtractedItems.push(...dedupedFreshForDoc);
      allSavedDocItems.push(...mergedDocItems);
    } else {
      allSavedDocItems.push(...existingCursor.items);
    }
  }

  const suffixParts: string[] = [];
  if (remainingUnprocessedBlocks > 0) {
    suffixParts.push(
      isPt
        ? `${remainingUnprocessedBlocks} ${remainingUnprocessedBlocks === 1 ? "bloco mais antigo restante" : "blocos mais antigos restantes"} para a próxima sincronização`
        : `${remainingUnprocessedBlocks} older block(s) left for next sync`
    );
  }
  if (failedExtractions > 0) {
    suffixParts.push(
      isPt
        ? `${failedExtractions} ${failedExtractions === 1 ? "documento tentará" : "documentos tentarão"} novamente na próxima sincronização`
        : `${failedExtractions} doc(s) will retry on next sync`
    );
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
    message: isPt
      ? newlyExtractedItems.length > 0
        ? `Sincronizou ${docsChecked} Google Docs: adicionou ${newlyExtractedItems.length} ${newlyExtractedItems.length === 1 ? "novo item" : "novos itens"} ao Sprint${suffix}`
        : `Verificou ${docsChecked} Google Docs: tudo já está atualizado${suffix}`
      : newlyExtractedItems.length > 0
        ? `Synced ${docsChecked} Google Docs: added ${newlyExtractedItems.length} new ${newlyExtractedItems.length === 1 ? "item" : "items"} into Sprint${suffix}`
        : `Checked ${docsChecked} Google Docs: everything is already up to date${suffix}`,
  };
}
