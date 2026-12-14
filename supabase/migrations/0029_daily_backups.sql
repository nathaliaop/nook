-- 0029: Server-side daily cloud backup snapshots (30-day rolling retention)
-- Written nightly by /api/cron/daily-backup and restorable from Settings -> Backup.

create table if not exists public.daily_backups (
  user_id uuid not null references auth.users(id) on delete cascade,
  backup_date date not null,
  payload jsonb not null,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, backup_date)
);

create index if not exists idx_daily_backups_user_date
  on public.daily_backups (user_id, backup_date desc);

alter table public.daily_backups enable row level security;

drop policy if exists "Users can view their own daily backups" on public.daily_backups;
create policy "Users can view their own daily backups"
  on public.daily_backups
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own daily backups" on public.daily_backups;
create policy "Users can insert their own daily backups"
  on public.daily_backups
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own daily backups" on public.daily_backups;
create policy "Users can update their own daily backups"
  on public.daily_backups
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own daily backups" on public.daily_backups;
create policy "Users can delete their own daily backups"
  on public.daily_backups
  for delete
  using (auth.uid() = user_id);
