-- 0022: Standardize koreader_cards.language on canonical BCP 47 (RFC 5646) tags
-- (e.g. 'en', 'fr', 'ja', 'pt', 'pt-BR', 'en-US', 'zh-Hans').

alter table public.koreader_cards
  drop constraint if exists koreader_cards_language_check;

-- Normalize any existing rows created under migration 0021 ('EN', 'FR', 'JP') to BCP 47
update public.koreader_cards
set language = case
  when upper(language) = 'JP' then 'ja'
  when language ~ '^[A-Z]{2}$' then lower(language)
  else language
end
where language ~ '^[A-Z]{2}$';

alter table public.koreader_cards
  alter column language set default 'en';

alter table public.koreader_cards
  add constraint koreader_cards_language_check
  check (language ~ '^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2})?$');
