-- 0012: Multi-device Postgres sync for Graded Reading progress & Custom/AI stories
-- Strictly scoped per authenticated user via Row-Level Security (auth.uid() = user_id).

create table if not exists public.user_reading_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  completed_ids text[] not null default '{}',
  chapter_progress jsonb not null default '{}'::jsonb,
  completed_chapters jsonb not null default '{}'::jsonb,
  last_short_read_reward_date text,
  rewarded_book_ids text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.user_reading_progress enable row level security;

drop policy if exists "Users manage own reading progress" on public.user_reading_progress;
create policy "Users manage own reading progress"
  on public.user_reading_progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.user_custom_readings (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  language text not null check (language in ('JP', 'FR')),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_user_custom_readings_user_created
  on public.user_custom_readings (user_id, created_at desc);

alter table public.user_custom_readings enable row level security;

drop policy if exists "Users manage own custom readings" on public.user_custom_readings;
create policy "Users manage own custom readings"
  on public.user_custom_readings
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
