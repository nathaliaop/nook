-- 0023: Persist active study languages (JP / FR / BOTH) and admin KOReader sync preferences on user_settings.

alter table public.user_settings
  add column if not exists study_languages text not null default 'BOTH'
    check (study_languages in ('JP', 'FR', 'BOTH')),
  add column if not exists koreader_sync_settings jsonb not null
    default '{"enabled": true, "languages": ["en", "pt-BR", "fr", "ja"]}'::jsonb;
