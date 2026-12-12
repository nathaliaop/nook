import { NextResponse } from "next/server";
import type { OfflineMutation } from "@/lib/storage/offline-queue";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { replayOfflineMutation } from "@/lib/supabase/sync";

const MAX_MUTATIONS_PER_BATCH = 200;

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
    (m): m is OfflineMutation =>
      Boolean(m) &&
      typeof m === "object" &&
      !Array.isArray(m) &&
      typeof (m as { id?: unknown }).id === "string" &&
      typeof (m as { kind?: unknown }).kind === "string"
  );
  const batch = allValidMutations.slice(0, MAX_MUTATIONS_PER_BATCH);

  const replayedIds: string[] = [];

  for (const mutation of batch) {
    try {
      await replayOfflineMutation(supabase, user.id, mutation);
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
