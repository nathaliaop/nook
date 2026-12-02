-- 0015: Server-side OpenRouter AI usage log for the admin-only AI Credits breakdown
-- Strictly accessed server-side via SUPABASE_SERVICE_ROLE_KEY (no public/authenticated RLS policies).

create table if not exists public.ai_usage_events (
  id uuid primary key default gen_random_uuid(),
  surface text not null,
  model text not null default '',
  cost_usd double precision not null default 0,
  prompt_tokens int not null default 0,
  completion_tokens int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_usage_events_created
  on public.ai_usage_events (created_at desc);

alter table public.ai_usage_events enable row level security;
