-- 0027: Add auto_play_audio preference column to public.user_settings so the setting syncs across devices.

alter table public.user_settings
  add column if not exists auto_play_audio boolean not null default false;
