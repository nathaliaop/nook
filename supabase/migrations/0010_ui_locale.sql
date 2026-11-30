-- Optional cross-device sync for interface language preference ('pt' | 'en')
alter table public.user_settings
  add column if not exists ui_locale text not null default 'pt'
  check (ui_locale in ('en', 'pt'));
