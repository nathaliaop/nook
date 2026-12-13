-- 0028: Preserve nook-enriched context fields (example, native_definition, surface_word)
-- and lemmatized word when KOReader re-syncs an existing external_id.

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
    word = case
      when public.koreader_cards.context ? 'surface_word'
        and lower(public.koreader_cards.context->>'surface_word') = lower(excluded.word)
      then public.koreader_cards.word
      else excluded.word
    end,
    language = case
      when public.koreader_cards.language_locked then public.koreader_cards.language
      else excluded.language
    end,
    definition = coalesce(excluded.definition, public.koreader_cards.definition),
    definitions = case
      when jsonb_typeof(excluded.definitions) = 'array'
        and jsonb_array_length(excluded.definitions) > 0
      then excluded.definitions
      else public.koreader_cards.definitions
    end,
    phonetic = coalesce(excluded.phonetic, public.koreader_cards.phonetic),
    context = case
      when jsonb_typeof(public.koreader_cards.context) = 'object'
        and (
          public.koreader_cards.context ? 'example'
          or public.koreader_cards.context ? 'native_definition'
          or public.koreader_cards.context ? 'surface_word'
        )
      then coalesce(excluded.context, '{}'::jsonb)
        || jsonb_strip_nulls(
          jsonb_build_object(
            'example', public.koreader_cards.context->'example',
            'native_definition', public.koreader_cards.context->'native_definition',
            'surface_word', public.koreader_cards.context->'surface_word'
          )
        )
      else excluded.context
    end,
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
