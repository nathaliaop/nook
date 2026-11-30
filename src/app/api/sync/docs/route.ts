import { NextResponse } from "next/server";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { mapDbUnitRow, mergeCatalogUnits, type DbCurriculumUnitRow } from "@/lib/supabase/sync";
import {
  diffFrenchDateBlocks,
  diffParagraphBlocks,
  normalizePersonalJpLine,
} from "@/lib/doc-sync";
import { extractDocItemsFromBlocks, isOpenRouterConfigured } from "@/lib/ai/openrouter";
import type { Language, StudyItem, UnitStatus } from "@/types/nook";

interface ConfiguredDoc {
  id: string;
  kind: "fr_teacher" | "jp_teacher" | "jp_personal" | "fr_personal";
  language: "JP" | "FR";
  defaultUnitId: string;
}

interface StoredCursorPayload {
  hashes: string[];
  items: StudyItem[];
}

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

function getConfiguredActiveDocs(activeUnitIds: Record<Language, string>): ConfiguredDoc[] {
  const candidates: Array<ConfiguredDoc | null> = [
    process.env.GOOGLE_DOC_FR_TEACHER_ID
      ? {
          id: process.env.GOOGLE_DOC_FR_TEACHER_ID,
          kind: "fr_teacher",
          language: "FR",
          defaultUnitId: activeUnitIds.FR,
        }
      : null,
    process.env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID
      ? {
          id: process.env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID,
          kind: "jp_teacher",
          language: "JP",
          defaultUnitId: activeUnitIds.JP,
        }
      : null,
    process.env.GOOGLE_DOC_JP_PERSONAL_ID
      ? {
          id: process.env.GOOGLE_DOC_JP_PERSONAL_ID,
          kind: "jp_personal",
          language: "JP",
          defaultUnitId: activeUnitIds.JP,
        }
      : null,
    process.env.GOOGLE_DOC_FR_PERSONAL_ID
      ? {
          id: process.env.GOOGLE_DOC_FR_PERSONAL_ID,
          kind: "fr_personal",
          language: "FR",
          defaultUnitId: activeUnitIds.FR,
        }
      : null,
  ];
  return candidates.filter((d): d is ConfiguredDoc => d !== null);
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

export async function POST(req: Request) {
  let requestedUnits: Partial<Record<Language, string>> = {};
  try {
    const rawBody = (await req.json().catch(() => null)) as {
      activeUnitIds?: Partial<Record<Language, unknown>>;
    } | null;
    if (rawBody?.activeUnitIds) {
      if (typeof rawBody.activeUnitIds.JP === "string" && rawBody.activeUnitIds.JP.trim()) {
        requestedUnits.JP = rawBody.activeUnitIds.JP.trim();
      }
      if (typeof rawBody.activeUnitIds.FR === "string" && rawBody.activeUnitIds.FR.trim()) {
        requestedUnits.FR = rawBody.activeUnitIds.FR.trim();
      }
    }
  } catch {
    requestedUnits = {};
  }

  const supabase = await createSupabaseServerClient();
  const hasAnyConfiguredDoc = Boolean(
    process.env.GOOGLE_DOC_FR_TEACHER_ID ||
      process.env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID ||
      process.env.GOOGLE_DOC_JP_PERSONAL_ID ||
      process.env.GOOGLE_DOC_FR_PERSONAL_ID
  );

  if (!supabase || !hasAnyConfiguredDoc) {
    return NextResponse.json({
      mode: "local",
      syncedAt: new Date().toISOString(),
      newItems: [] as StudyItem[],
      message:
        "Local mode active — configure Supabase Google OAuth + GOOGLE_DOC_*_ID in your environment to pull live Google Docs.",
    });
  }

  // Enforce strict fail-closed AI allowlist + verified auth.getUser() before calling OpenRouter
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const userId = auth.userId;
  const accessToken = session?.provider_token;

  if (!accessToken) {
    return NextResponse.json(
      {
        needsReconnect: true,
        error:
          "Google Docs access token missing or expired. Click “Reconnect Google” below to refresh read-only Docs access.",
      },
      { status: 401 }
    );
  }

  // Load persisted incremental sync cursors + user's actual unlocked units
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

  const docs = getConfiguredActiveDocs(activeUnitIds);

  const cursorByDoc = new Map<string, StoredCursorPayload>();
  for (const row of cursorRows ?? []) {
    cursorByDoc.set(row.doc_id as string, parseCursorPayload(row.synced_block_hashes));
  }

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
      return NextResponse.json(
        {
          needsReconnect: true,
          error:
            "Google Docs permission expired or missing. Click “Reconnect Google” below and check the Docs read-only box.",
        },
        { status: 401 }
      );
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

    const mergedDocItems = Array.from(
      new Map([...existingCursor.items, ...freshForDoc].map((i) => [i.id, i])).values()
    );

    // Persist cursor hashes + extracted items privately under user's own RLS row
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
      return NextResponse.json(
        { error: "Unable to save Google Docs sync progress right now — please try again." },
        { status: 503 }
      );
    }

    newlyExtractedItems.push(...freshForDoc);
    allSavedDocItems.push(...mergedDocItems);
  }

  const suffixParts: string[] = [];
  if (remainingUnprocessedBlocks > 0) {
    suffixParts.push(`${remainingUnprocessedBlocks} older block(s) left for next sync`);
  }
  if (failedExtractions > 0) {
    suffixParts.push(`${failedExtractions} doc(s) will retry on next sync`);
  }
  const suffix = suffixParts.length > 0 ? ` (${suffixParts.join("; ")}).` : ".";

  return NextResponse.json({
    mode: "live",
    syncedAt: nowIso,
    docsChecked,
    newItems: allSavedDocItems,
    newlyAddedCount: newlyExtractedItems.length,
    message:
      newlyExtractedItems.length > 0
        ? `Synced ${docsChecked} Google Docs — added ${newlyExtractedItems.length} new ${newlyExtractedItems.length === 1 ? "item" : "items"} into Sprint${suffix}`
        : `Checked ${docsChecked} Google Docs — everything is already up to date${suffix}`,
  });
}
