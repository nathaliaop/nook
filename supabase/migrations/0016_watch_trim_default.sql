-- 0016: Store user's default 3-minute trim preference for added Watch YouTube videos

alter table public.user_settings
  add column if not exists watch_trim_by_default boolean not null default true;
