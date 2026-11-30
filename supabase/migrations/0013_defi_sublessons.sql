-- 0013: Persist per-lesson Défi unlock progress (0..3 sub-lessons per unit) on user_settings
alter table public.user_settings
  add column if not exists defi_unlocked_lessons jsonb not null default '{}'::jsonb;
