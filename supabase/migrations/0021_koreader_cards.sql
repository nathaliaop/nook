-- 0021: User-scoped KOReader / Exlibris vocabulary cards table and atomic upsert RPC.
-- Strictly scoped per authenticated user via Row-Level Security (auth.uid() = user_id).

create table if not exists public.koreader_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  external_id text not null,
  word text not null,
  language text not null default 'EN' check (language in ('EN', 'FR', 'JP')),
  language_locked boolean not null default false,
  definition text,
  definitions jsonb not null default '[]'::jsonb,
  phonetic text,
  context jsonb,
  book text,
  looked_up_at timestamptz not null,
  source text not null default 'koreader',
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, external_id)
);

create index if not exists idx_koreader_cards_user_active
  on public.koreader_cards (user_id, looked_up_at desc)
  where deleted_at is null;

create index if not exists idx_koreader_cards_user_lang
  on public.koreader_cards (user_id, language)
  where deleted_at is null;

alter table public.koreader_cards enable row level security;

drop policy if exists "Users manage own koreader cards" on public.koreader_cards;
create policy "Users manage own koreader cards"
  on public.koreader_cards
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Atomic upsert used by the server-side Vocabulary Sync API.
-- Preserves manual language overrides (when language_locked = true),
-- restores soft-deleted cards, and reports whether the row was newly created.
create or replace function public.upsert_koreader_card(
  p_user_id uuid,
  p_external_id text,
  p_word text,
  p_language text,
  p_definition text,
  p_definitions jsonb,
  p_phonetic text,
  p_context jsonb,
  p_book text,
  p_looked_up_at timestamptz,
  p_source text
)
returns table (
  id uuid,
  user_id uuid,
  external_id text,
  word text,
  language text,
  language_locked boolean,
  definition text,
  definitions jsonb,
  phonetic text,
  context jsonb,
  book text,
  looked_up_at timestamptz,
  source text,
  deleted_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz,
  was_created boolean
)
language sql
security definer
set search_path = public
as $$
  insert into public.koreader_cards (
    user_id,
    external_id,
    word,
    language,
    definition,
    definitions,
    phonetic,
    context,
    book,
    looked_up_at,
    source,
    deleted_at,
    updated_at
  )
  values (
    p_user_id,
    p_external_id,
    p_word,
    p_language,
    p_definition,
    coalesce(p_definitions, '[]'::jsonb),
    p_phonetic,
    p_context,
    p_book,
    p_looked_up_at,
    p_source,
    null,
    now()
  )
  on conflict (user_id, external_id) do update
  set
    word = excluded.word,
    language = case
      when public.koreader_cards.language_locked then public.koreader_cards.language
      else excluded.language
    end,
    definition = excluded.definition,
    definitions = excluded.definitions,
    phonetic = excluded.phonetic,
    context = excluded.context,
    book = excluded.book,
    looked_up_at = excluded.looked_up_at,
    source = excluded.source,
    deleted_at = null,
    updated_at = now()
  returning
    public.koreader_cards.id,
    public.koreader_cards.user_id,
    public.koreader_cards.external_id,
    public.koreader_cards.word,
    public.koreader_cards.language,
    public.koreader_cards.language_locked,
    public.koreader_cards.definition,
    public.koreader_cards.definitions,
    public.koreader_cards.phonetic,
    public.koreader_cards.context,
    public.koreader_cards.book,
    public.koreader_cards.looked_up_at,
    public.koreader_cards.source,
    public.koreader_cards.deleted_at,
    public.koreader_cards.created_at,
    public.koreader_cards.updated_at,
    (xmax = 0) as was_created;
$$;

revoke all on function public.upsert_koreader_card(
  uuid,
  text,
  text,
  text,
  text,
  jsonb,
  text,
  jsonb,
  text,
  timestamptz,
  text
) from public, anon, authenticated;

grant execute on function public.upsert_koreader_card(
  uuid,
  text,
  text,
  text,
  text,
  jsonb,
  text,
  jsonb,
  text,
  timestamptz,
  text
) to service_role;
