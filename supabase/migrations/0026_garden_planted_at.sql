-- 0026: Track plant grow window (planted_at) on active plants and harvested blooms
alter table public.garden_active
  add column if not exists planted_at timestamptz,
  add column if not exists secondary_planted_at timestamptz;

alter table public.garden_blooms
  add column if not exists planted_at timestamptz;
