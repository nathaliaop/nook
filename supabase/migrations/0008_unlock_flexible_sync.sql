-- nook — One-time permanent cross-device sync unlock
-- Run once in Supabase SQL Editor. After this, newly added Listening/Reading/drill cards
-- and Google Docs synced cards all sync FSRS reviews across devices automatically — no
-- more manual SQL scripts needed when new exercises ship.
-- Row-Level Security remains 100% enforced (users still only access their own rows).

-- 1. Drop strict FK on review_states.item_id so bundled & Google Docs items sync reviews freely
alter table public.review_states
  drop constraint if exists review_states_item_id_fkey;

-- 2. Drop rigid exercise_type whitelist on study_items so new exercise formats work cleanly
alter table public.study_items
  drop constraint if exists study_items_exercise_type_check;

-- 3. Ensure independent JP/FR Garden watering columns exist on garden_active
alter table public.garden_active
  add column if not exists secondary_species_id text,
  add column if not exists effort_in_stage int not null default 0,
  add column if not exists secondary_stage int not null default 0 check (secondary_stage between 0 and 6),
  add column if not exists secondary_effort_in_stage int not null default 0;
