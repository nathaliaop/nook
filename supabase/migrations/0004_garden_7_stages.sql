-- nook — Upgrade active garden plant from 4 stages (0..3) to 7 stages (0..6)
-- Safe to run multiple times in Supabase -> SQL Editor.

alter table public.garden_active
  drop constraint if exists garden_active_stage_check;

alter table public.garden_active
  add constraint garden_active_stage_check check (stage between 0 and 6);
