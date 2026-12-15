import { NextResponse } from "next/server";
import type { OfflineMutation } from "@/lib/storage/offline-queue";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { replayOfflineMutation } from "@/lib/supabase/sync";

const MAX_MUTATIONS_PER_BATCH = 200;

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
      return Array.isArray(m.reviews);
    case "delete_review":
    case "delete_reader_vocab":
      return typeof m.itemId === "string" && m.itemId.length > 0;
    case "upsert_unit":
      return typeof m.unitId === "string" && typeof m.status === "string";
    case "upsert_effort":
      return isRecord(m.effort);
    case "upsert_garden_active":
      return isRecord(m.active);
    case "insert_bloom":
      return isRecord(m.bloom);
    case "delete_bloom":
      return typeof m.bloomId === "string" && m.bloomId.length > 0;
    case "insert_composition":
      return isRecord(m.comp);
    case "upsert_settings":
      return (
        isRecord(m.settings) &&
        (m.columns === undefined ||
          (Array.isArray(m.columns) && m.columns.every((c) => typeof c === "string")))
      );
    case "upsert_reading_progress":
      return isRecord(m.progress);
    case "upsert_custom_reading":
      return isRecord(m.reading);
    case "delete_custom_reading":
      return typeof m.readingId === "string" && m.readingId.length > 0;
    case "upsert_custom_video":
      return isRecord(m.video);
    case "delete_custom_video":
      return typeof m.videoId === "string" && m.videoId.length > 0;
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
      console.error("[offline-replay] failed to replay mutation:", mutation.kind, err);
      // Stop on first failure to preserve chronological mutation ordering
      break;
    }
  }

  const remaining = allValidMutations.length - replayedIds.length;
  return NextResponse.json({ replayedIds, remaining });
}
