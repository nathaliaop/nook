-- 0025: Dedicated per-chat Ask nook history table (user_ask_logs)
-- Stores all Ask nook chats indefinitely in Postgres while clients cache only
-- the newest ~50 recent + all starred chats in localStorage for instant offline use.

create table if not exists public.user_ask_logs (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  thread_key text not null default 'global',
  title text not null,
  language text not null default 'ALL' check (language in ('JP', 'FR', 'ALL')),
  context_label text not null default '',
  starred boolean not null default false,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_user_ask_logs_user_updated
  on public.user_ask_logs (user_id, updated_at desc);

create index if not exists idx_user_ask_logs_user_starred
  on public.user_ask_logs (user_id, updated_at desc)
  where starred = true;

alter table public.user_ask_logs enable row level security;

drop policy if exists "Users manage own ask logs" on public.user_ask_logs;
create policy "Users manage own ask logs"
  on public.user_ask_logs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
