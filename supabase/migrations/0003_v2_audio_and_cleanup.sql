-- nook v2 — Private Audio Bucket (`mnn-audio`), Speak Exercise Support & Clean Start Reset
-- Run in Supabase SQL Editor after 0001_init.sql and 0002_seed_curriculum.sql.
-- WARNING: NOT idempotent / NOT safe to re-run on live data. Section 3 destructively wipes user tables below.

-- 1. Ensure `study_items.exercise_type` allows v2 'speak' voice drills
alter table public.study_items
  drop constraint if exists study_items_exercise_type_check;

alter table public.study_items
  add constraint study_items_exercise_type_check check (
    exercise_type in ('vocab', 'nuance', 'reading', 'kanji', 'cloze', 'transform', 'produce', 'speak')
  );

-- 2. Create private Supabase Storage bucket `mnn-audio` for Minna no Nihongo Kaiwa MP3s
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mnn-audio',
  'mnn-audio',
  false,
  10485760,
  array['audio/mpeg', 'audio/mp3', 'audio/mp4']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Authenticated-only read access to signed URLs for `mnn-audio`
drop policy if exists "Authenticated read mnn-audio" on storage.objects;
create policy "Authenticated read mnn-audio"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'mnn-audio');

-- 3. Clean starting state for Garden, Weak Spots & Essays (keeps all checked `user_unit_states` intact!)
--    Clears any earlier demo blooms, demo compositions, and seeded weak-spot review rows.
delete from public.garden_blooms;
delete from public.compositions;
delete from public.review_states;
delete from public.daily_effort;

update public.garden_active
set
  species_id = 'camellia',
  language = 'JP',
  stage = 0,
  updated_at = now();

update public.user_settings
set
  essay_credits = 1,
  updated_at = now();
