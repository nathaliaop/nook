-- Optional companion active plant when studying both Japanese and French
alter table public.garden_active
  add column if not exists secondary_species_id text;
