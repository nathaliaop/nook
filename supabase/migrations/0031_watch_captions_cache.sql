-- 0031: Server-side cache for Desk -> Watch timed subtitle cues (FR & JP with cached furigana)
-- Accessed server-side via SUPABASE_SERVICE_ROLE_KEY so every video is fetched/transcribed once.

create table if not exists public.watch_captions_cache (
  cache_key text primary key,
  youtube_id text not null,
  language text not null check (language in ('FR', 'JP')),
  source text not null default 'youtube',
  track_kind text not null default 'unknown',
  language_code text,
  cues jsonb not null default '[]'::jsonb,
  furigana_ready boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_watch_captions_cache_video
  on public.watch_captions_cache (youtube_id, language);

alter table public.watch_captions_cache enable row level security;
