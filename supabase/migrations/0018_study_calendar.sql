-- 0018: Persist cross-device Study Calendar daily activity log on user_settings
alter table public.user_settings
  add column if not exists study_calendar jsonb not null default '{}'::jsonb;
