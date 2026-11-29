/**
 * Idempotent Supabase Curriculum Seeder
 *
 * Upserts `CURRICULUM_UNITS` and `SEED_STUDY_ITEMS` into Supabase Postgres.
 * Usage:
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm seed:db
 */
import { createClient } from "@supabase/supabase-js";
import { CURRICULUM_UNITS, SEED_STUDY_ITEMS } from "../../src/data/curriculum-seed";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey);

  const unitRows = CURRICULUM_UNITS.map((u) => ({
    id: u.id,
    track: u.track,
    language: u.language,
    sort_order: u.sortOrder,
    code: u.code,
    title: u.title,
    hidden_in_v1: Boolean(u.hiddenInV1),
  }));

  const { error: uErr } = await supabase
    .from("curriculum_units")
    .upsert(unitRows, { onConflict: "id" });
  if (uErr) throw uErr;

  const itemRows = SEED_STUDY_ITEMS.map((i) => ({
    id: i.id,
    unit_id: i.unitId,
    language: i.language,
    exercise_type: i.exerciseType,
    is_quick_eligible: i.isQuickEligible,
    payload: i.payload,
    source_ref: i.sourceRef ?? null,
  }));

  const BATCH_SIZE = 250;
  for (let i = 0; i < itemRows.length; i += BATCH_SIZE) {
    const batch = itemRows.slice(i, i + BATCH_SIZE);
    const { error: iErr } = await supabase
      .from("study_items")
      .upsert(batch, { onConflict: "id" });
    if (iErr) throw iErr;
  }

  console.log(`Seeded ${unitRows.length} curriculum units and ${itemRows.length} study items.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
