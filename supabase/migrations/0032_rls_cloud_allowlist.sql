-- 0032: Defense-in-depth Postgres RLS cloud allowlist (`allowed_cloud_emails`)
-- Restricts all authenticated Postgres & private-storage access to explicitly
-- allowlisted accounts (in addition to `auth.uid() = user_id`), while keeping
-- the public read-only `nook-audio` CDN bucket open for local-mode visitors.
--
-- Safe & idempotent:
-- 1. Never hardcodes personal emails in git; auto-seeds existing confirmed
--    `auth.users` rows into `public.allowed_cloud_emails` on first run.
-- 2. To grant cloud access to another person later, insert a lowercased row
--    into `public.allowed_cloud_emails` via Supabase Table Editor / SQL Editor
--    (and invite them in Auth -> Users -> Invite user, even with public sign-ups OFF).

create table if not exists public.allowed_cloud_emails (
  email text primary key,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  check (email = lower(btrim(email)) and position('@' in email) > 1)
);

alter table public.allowed_cloud_emails enable row level security;

-- Private allowlist table: no anon or authenticated access; service_role / SQL editor only.
revoke all on public.allowed_cloud_emails from public, anon, authenticated;
grant all on public.allowed_cloud_emails to service_role;

-- Auto-seed existing confirmed accounts so current owners never lose access.
insert into public.allowed_cloud_emails (email, role)
select distinct lower(btrim(email)), 'admin'
from auth.users
where email is not null
  and btrim(email) <> ''
  and email_confirmed_at is not null
on conflict (email) do nothing;

-- Cached per-statement allowlist helper (call via `(select public.is_allowed_cloud_user())`
-- inside RLS policies so Postgres evaluates it once per query instead of once per row).
create or replace function public.is_allowed_cloud_user()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    auth.uid() is not null
    and exists (
      select 1
      from public.allowed_cloud_emails a
      where a.email = lower(btrim(coalesce(auth.jwt() ->> 'email', '')))
    );
$$;

revoke all on function public.is_allowed_cloud_user() from public, anon;
grant execute on function public.is_allowed_cloud_user() to authenticated, service_role;

-- ==============================================================================
-- Catalog tables (read-only for allowlisted authenticated accounts)
-- ==============================================================================
drop policy if exists "Authenticated users read curriculum units" on public.curriculum_units;
create policy "Authenticated users read curriculum units"
  on public.curriculum_units
  for select
  to authenticated
  using ((select public.is_allowed_cloud_user()));

drop policy if exists "Authenticated users read study items" on public.study_items;
create policy "Authenticated users read study items"
  on public.study_items
  for select
  to authenticated
  using ((select public.is_allowed_cloud_user()));

-- ==============================================================================
-- Core user-state tables (owner + allowlisted email)
-- ==============================================================================
drop policy if exists "Own user_unit_states" on public.user_unit_states;
create policy "Own user_unit_states"
  on public.user_unit_states
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Own review_states" on public.review_states;
create policy "Own review_states"
  on public.review_states
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Own daily_effort" on public.daily_effort;
create policy "Own daily_effort"
  on public.daily_effort
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Own garden_active" on public.garden_active;
create policy "Own garden_active"
  on public.garden_active
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Own garden_blooms" on public.garden_blooms;
create policy "Own garden_blooms"
  on public.garden_blooms
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Own compositions" on public.compositions;
create policy "Own compositions"
  on public.compositions
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Own doc_sync_cursors" on public.doc_sync_cursors;
create policy "Own doc_sync_cursors"
  on public.doc_sync_cursors
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Own user_settings" on public.user_settings;
create policy "Own user_settings"
  on public.user_settings
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

-- ==============================================================================
-- Reading, KOReader, Ask logs, and Daily Backups tables
-- ==============================================================================
drop policy if exists "Users manage own reading progress" on public.user_reading_progress;
create policy "Users manage own reading progress"
  on public.user_reading_progress
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Users manage own custom readings" on public.user_custom_readings;
create policy "Users manage own custom readings"
  on public.user_custom_readings
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Users manage own koreader cards" on public.koreader_cards;
create policy "Users manage own koreader cards"
  on public.koreader_cards
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Users manage own ask logs" on public.user_ask_logs;
create policy "Users manage own ask logs"
  on public.user_ask_logs
  for all
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Users can view their own daily backups" on public.daily_backups;
create policy "Users can view their own daily backups"
  on public.daily_backups
  for select
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Users can insert their own daily backups" on public.daily_backups;
create policy "Users can insert their own daily backups"
  on public.daily_backups
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Users can update their own daily backups" on public.daily_backups;
create policy "Users can update their own daily backups"
  on public.daily_backups
  for update
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()))
  with check ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

drop policy if exists "Users can delete their own daily backups" on public.daily_backups;
create policy "Users can delete their own daily backups"
  on public.daily_backups
  for delete
  to authenticated
  using ((select auth.uid()) = user_id and (select public.is_allowed_cloud_user()));

-- ==============================================================================
-- Private Storage bucket (`mnn-audio`)
-- ==============================================================================
drop policy if exists "Authenticated read mnn-audio" on storage.objects;
create policy "Authenticated read mnn-audio"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'mnn-audio' and (select public.is_allowed_cloud_user()));
