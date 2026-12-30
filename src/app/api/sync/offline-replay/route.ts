import { NextResponse } from "next/server";
import type { OfflineMutation } from "@/lib/storage/offline-queue";
import { isCloudUserAllowed } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isPermanentSyncError, replayOfflineMutation } from "@/lib/supabase/sync";

const MAX_MUTATIONS_PER_BATCH = 200;
const VALID_UNIT_STATUSES = new Set(["locked", "sprint", "maintenance", "vocab_prep"]);
const PERMANENT_DATA_ERROR_CODES = new Set([
  "22P02",
  "23502",
  "22001",
  "22003",
  "22007",
  "22008",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

const KNOWN_KINDS = new Set<OfflineMutation["kind"]>([
  "upsert_reviews",
  "delete_review",
  "upsert_unit",
  "upsert_effort",
  "upsert_garden_active",
  "insert_bloom",
  "delete_bloom",
  "insert_composition",
  "upsert_settings",
  "upsert_reading_progress",
  "upsert_custom_reading",
  "delete_custom_reading",
  "upsert_custom_video",
  "delete_custom_video",
  "upsert_reader_vocab",
  "delete_reader_vocab",
]);

function hasValidPayloadShape(m: Record<string, unknown>): boolean {
  switch (m.kind as OfflineMutation["kind"]) {
    case "upsert_reviews":
      return (
        Array.isArray(m.reviews) &&
        m.reviews.every(
          (r) =>
            isRecord(r) &&
            typeof r.itemId === "string" &&
            r.itemId.trim().length > 0 &&
            isRecord(r.fsrsCard)
        )
      );
    case "delete_review":
    case "delete_reader_vocab":
      return typeof m.itemId === "string" && m.itemId.trim().length > 0;
    case "upsert_unit":
      return (
        typeof m.unitId === "string" &&
        m.unitId.trim().length > 0 &&
        typeof m.status === "string" &&
        VALID_UNIT_STATUSES.has(m.status)
      );
    case "upsert_effort":
      return (
        isRecord(m.effort) &&
        typeof m.effort.studyDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(m.effort.studyDate) &&
        typeof m.effort.effortPoints === "number" &&
        Number.isFinite(m.effort.effortPoints) &&
        typeof m.effort.dailyStageAwarded === "boolean"
      );
    case "upsert_garden_active":
      return (
        isRecord(m.active) &&
        typeof m.active.speciesId === "string" &&
        m.active.speciesId.trim().length > 0 &&
        (m.active.language === "JP" || m.active.language === "FR") &&
        typeof m.active.stage === "number" &&
        Number.isInteger(m.active.stage) &&
        m.active.stage >= 0 &&
        m.active.stage <= 6
      );
    case "insert_bloom":
      return (
        isRecord(m.bloom) &&
        typeof m.bloom.speciesId === "string" &&
        m.bloom.speciesId.trim().length > 0 &&
        (m.bloom.language === "JP" || m.bloom.language === "FR") &&
        typeof m.bloom.reason === "string" &&
        typeof m.bloom.bloomedAt === "string" &&
        m.bloom.bloomedAt.trim().length > 0
      );
    case "delete_bloom":
      return typeof m.bloomId === "string" && m.bloomId.trim().length > 0;
    case "insert_composition":
      return (
        isRecord(m.comp) &&
        (m.comp.language === "JP" || m.comp.language === "FR") &&
        typeof m.comp.prompt === "string" &&
        typeof m.comp.essayText === "string" &&
        isRecord(m.comp.grading) &&
        typeof m.comp.createdAt === "string" &&
        m.comp.createdAt.trim().length > 0
      );
    case "upsert_settings": {
      if (!isRecord(m.settings)) return false;
      if (
        m.columns !== undefined &&
        !(Array.isArray(m.columns) && m.columns.every((c) => typeof c === "string"))
      ) {
        return false;
      }
      if (
        m.settings.savedForLater !== undefined &&
        !(isRecord(m.settings.savedForLater) && Array.isArray(m.settings.savedForLater.ids))
      ) {
        return false;
      }
      if (
        m.savedForLaterDelta !== undefined &&
        !(
          isRecord(m.savedForLaterDelta) &&
          typeof m.savedForLaterDelta.date === "string" &&
          (m.savedForLaterDelta.add === undefined || typeof m.savedForLaterDelta.add === "string") &&
          (m.savedForLaterDelta.remove === undefined ||
            typeof m.savedForLaterDelta.remove === "string")
        )
      ) {
        return false;
      }
      if (
        m.skippedStudyCardsDelta !== undefined &&
        !(
          isRecord(m.skippedStudyCardsDelta) &&
          (m.skippedStudyCardsDelta.remove === undefined ||
            Array.isArray(m.skippedStudyCardsDelta.remove)) &&
          (m.skippedStudyCardsDelta.upsert === undefined ||
            (isRecord(m.skippedStudyCardsDelta.upsert) &&
              Object.values(m.skippedStudyCardsDelta.upsert).every((v) => isRecord(v))))
        )
      ) {
        return false;
      }
      if (
        m.deletedItemDelta !== undefined &&
        !(
          isRecord(m.deletedItemDelta) &&
          (m.deletedItemDelta.add === undefined || typeof m.deletedItemDelta.add === "string") &&
          (m.deletedItemDelta.remove === undefined || typeof m.deletedItemDelta.remove === "string")
        )
      ) {
        return false;
      }
      if (
        m.studyCalendarDelta !== undefined &&
        !(isRecord(m.studyCalendarDelta) && typeof m.studyCalendarDelta.date === "string")
      ) {
        return false;
      }
      return true;
    }
    case "upsert_reading_progress":
      return isRecord(m.progress);
    case "upsert_custom_reading":
      return isRecord(m.reading);
    case "delete_custom_reading":
      return typeof m.readingId === "string" && m.readingId.trim().length > 0;
    case "upsert_custom_video":
      return isRecord(m.video);
    case "delete_custom_video":
      return typeof m.videoId === "string" && m.videoId.trim().length > 0;
    case "upsert_reader_vocab":
      return isRecord(m.item);
    default:
      return false;
  }
}

export async function POST(req: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isCloudUserAllowed(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as {
    mutations?: unknown;
  } | null;

  if (!body || !Array.isArray(body.mutations)) {
    return NextResponse.json({ error: "Invalid mutations payload" }, { status: 400 });
  }

  const allValidMutations = body.mutations.filter(
    (m): m is { id: string; kind: string; [key: string]: unknown } =>
      isRecord(m) &&
      typeof m.id === "string" &&
      m.id.length > 0 &&
      typeof m.kind === "string"
  );
  const batch = allValidMutations.slice(0, MAX_MUTATIONS_PER_BATCH);

  const replayedIds: string[] = [];

  for (const mutation of batch) {
    // Discard mutations tagged for a different account without applying them
    if (
      mutation.userId !== undefined &&
      (typeof mutation.userId !== "string" || mutation.userId !== user.id)
    ) {
      replayedIds.push(mutation.id);
      continue;
    }

    // Leave unrecognized kinds queued (possible older server during rollout)
    if (!KNOWN_KINDS.has(mutation.kind as OfflineMutation["kind"])) {
      console.error("[offline-replay] unrecognized mutation kind:", mutation.kind);
      break;
    }

    // Discard permanently malformed payloads for known kinds so they do not deadlock the queue
    if (!hasValidPayloadShape(mutation)) {
      console.error("[offline-replay] discarding malformed mutation payload:", mutation.kind);
      replayedIds.push(mutation.id);
      continue;
    }

    try {
      await replayOfflineMutation(supabase, user.id, mutation as unknown as OfflineMutation);
      replayedIds.push(mutation.id);
    } catch (err) {
      const errCode =
        err && typeof err === "object" && typeof (err as { code?: unknown }).code === "string"
          ? (err as { code: string }).code
          : "";
      const isPermanentDataErr =
        err instanceof TypeError ||
        PERMANENT_DATA_ERROR_CODES.has(errCode) ||
        (isPermanentSyncError(err) &&
          typeof mutation.attempts === "number" &&
          mutation.attempts >= 1);
      if (isPermanentDataErr) {
        console.error("[offline-replay] discarding permanently failing mutation:", mutation.kind, err);
        replayedIds.push(mutation.id);
        continue;
      }
      console.error("[offline-replay] failed to replay mutation:", mutation.kind, err);
      // Stop on first transient failure to preserve chronological mutation ordering
      break;
    }
  }

  const remaining = allValidMutations.length - replayedIds.length;
  return NextResponse.json({ replayedIds, remaining });
}
