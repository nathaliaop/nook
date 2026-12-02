-- 0017: Optional origin tag (e.g. "study:mnn-12-v3", "desk:watch:video:...", "desk:essays")
-- on ai_usage_events so Ask Nook (and any future surface) can be analyzed by tab or specific item.

alter table public.ai_usage_events
  add column if not exists source text;

create index if not exists idx_ai_usage_events_surface_source
  on public.ai_usage_events (surface, source)
  where source is not null;
