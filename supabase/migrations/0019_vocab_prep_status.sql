-- 0019: Add first-class vocab_prep lesson status (Locked -> Vocab prep -> Sprint -> Maintenance)
-- and persist per-sub-lesson Défi vocab prep state on user_settings.

alter table public.user_unit_states
  drop constraint if exists user_unit_states_status_check;

alter table public.user_unit_states
  add constraint user_unit_states_status_check
  check (status in ('locked', 'vocab_prep', 'sprint', 'maintenance'));

alter table public.user_settings
  add column if not exists defi_vocab_prep_lessons jsonb not null default '{}'::jsonb;
