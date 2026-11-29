-- nook v1 — Supabase PostgreSQL Schema & Row-Level Security
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- 1. Curriculum Catalog (shared read-only reference seeded from textbooks)
create table if not exists public.curriculum_units (
  id text primary key,                    -- e.g. 'mnn-33', 'bkb-16', 'defi-3-6'
  track text not null check (track in ('mnn', 'bkb', 'defi', 'docs')),
  language text not null check (language in ('JP', 'FR')),
  sort_order int not null,
  code text not null,                     -- e.g. 'L33', 'L16', 'Défi 3 U6'
  title text not null,
  hidden_in_v1 boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.study_items (
  id text primary key,
  unit_id text not null references public.curriculum_units(id) on delete cascade,
  language text not null check (language in ('JP', 'FR')),
  exercise_type text not null check (
    exercise_type in ('vocab', 'nuance', 'reading', 'kanji', 'cloze', 'transform', 'produce', 'speak')
  ),
  is_quick_eligible boolean not null,     -- true for vocab, nuance, reading, kanji, speak
  payload jsonb not null,
  source_ref text,
  created_at timestamptz not null default now()
);

create index if not exists idx_study_items_unit on public.study_items(unit_id);
create index if not exists idx_study_items_lang on public.study_items(language);

-- 2. Per-user Lesson Progression (Locked -> Sprint -> Maintenance)
create table if not exists public.user_unit_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id text not null references public.curriculum_units(id) on delete cascade,
  status text not null default 'locked' check (status in ('locked', 'sprint', 'maintenance')),
  unlocked_at timestamptz,
  graduated_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, unit_id)
);

-- 3. Per-user Binary FSRS Review State & Weakness Memory
create table if not exists public.review_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.study_items(id) on delete cascade,
  fsrs_card jsonb not null,
  sprint_right_count int not null default 0,  -- mastered at >= 3
  is_backlog_trickle boolean not null default false,
  deferred_until date,
  lapse_count int not null default 0,
  last_missed_at timestamptz,
  custom_overrides jsonb,                     -- optional user edits via 'Edit card'
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create index if not exists idx_review_states_user on public.review_states(user_id);

-- 4. Effort-Weighted Daily Goal (capped at 1 daily stage/day)
create table if not exists public.daily_effort (
  user_id uuid not null references auth.users(id) on delete cascade,
  study_date date not null,
  effort_points int not null default 0,
  daily_stage_awarded boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, study_date)
);

-- 5. Quiet Garden (Active Plant + Condensing Bloom Collection)
create table if not exists public.garden_active (
  user_id uuid primary key references auth.users(id) on delete cascade,
  species_id text not null default 'camellia',
  secondary_species_id text,
  language text not null default 'JP' check (language in ('JP', 'FR')),
  stage int not null default 0 check (stage between 0 and 6),
  updated_at timestamptz not null default now()
);

create table if not exists public.garden_blooms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  species_id text not null,
  language text not null check (language in ('JP', 'FR')),
  reason text not null,
  bloomed_at timestamptz not null default now()
);

create index if not exists idx_garden_blooms_user on public.garden_blooms(user_id);

-- 6. Weekly Compositions & Archive
create table if not exists public.compositions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null check (language in ('JP', 'FR')),
  prompt text not null,
  essay_text text not null,
  grading jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_compositions_user on public.compositions(user_id, created_at desc);

-- 7. Live Google Docs Incremental Sync Cursors
create table if not exists public.doc_sync_cursors (
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_id text not null,
  doc_kind text not null check (
    doc_kind in ('fr_teacher', 'jp_teacher', 'jp_personal', 'fr_personal', 'jp_archived')
  ),
  synced_block_hashes jsonb not null default '[]'::jsonb,
  last_synced_at timestamptz,
  primary key (user_id, doc_id)
);

-- 8. User Settings (Full-page Settings, Trip Mode, Essay Credits)
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  show_all_lang boolean not null default true,
  auto_guided_kanji boolean not null default true,
  trip_mode_started_at timestamptz,
  essay_credits int not null default 1,
  essay_next_credit_at timestamptz not null default (now() + interval '7 days'),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- Row-Level Security (RLS)
-- ==============================================================================
alter table public.curriculum_units enable row level security;
alter table public.study_items enable row level security;
alter table public.user_unit_states enable row level security;
alter table public.review_states enable row level security;
alter table public.daily_effort enable row level security;
alter table public.garden_active enable row level security;
alter table public.garden_blooms enable row level security;
alter table public.compositions enable row level security;
alter table public.doc_sync_cursors enable row level security;
alter table public.user_settings enable row level security;

-- Catalog readable by any authenticated user
create policy "Authenticated users read curriculum units"
  on public.curriculum_units for select to authenticated using (true);
create policy "Authenticated users read study items"
  on public.study_items for select to authenticated using (true);

-- Strict owner-only policies for all user state tables
create policy "Own user_unit_states" on public.user_unit_states
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own review_states" on public.review_states
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own daily_effort" on public.daily_effort
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own garden_active" on public.garden_active
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own garden_blooms" on public.garden_blooms
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own compositions" on public.compositions
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own doc_sync_cursors" on public.doc_sync_cursors
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own user_settings" on public.user_settings
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Explicit PostgREST grants (safe when "Grant API access to new tables automatically" is OFF)
grant usage on schema public to anon, authenticated, service_role;
grant select on public.curriculum_units, public.study_items to authenticated;
grant select, insert, update, delete on
  public.user_unit_states,
  public.review_states,
  public.daily_effort,
  public.garden_active,
  public.garden_blooms,
  public.compositions,
  public.doc_sync_cursors,
  public.user_settings
to authenticated;
grant all on all tables in schema public to service_role;
