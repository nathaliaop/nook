-- nook — Independent language-matched watering columns on garden_active
-- Safe & idempotent: adds per-plant stage & in-stage effort tracking for JP + FR plants.

alter table public.garden_active
  add column if not exists secondary_species_id text,
  add column if not exists effort_in_stage int not null default 0,
  add column if not exists secondary_stage int not null default 0 check (secondary_stage between 0 and 6),
  add column if not exists secondary_effort_in_stage int not null default 0;
