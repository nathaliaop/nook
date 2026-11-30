-- 0014: Persist cross-device "Save for later" queue and weekly Google Docs auto-sync schedule on user_settings
alter table public.user_settings
  add column if not exists saved_for_later jsonb not null default '{}'::jsonb,
  add column if not exists weekly_doc_sync jsonb not null default '{}'::jsonb;
