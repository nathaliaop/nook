-- 0011: Public read-only Supabase Storage bucket for cached neural .mp3 audio
-- Shared by Listening cards (listening/<lang>/<itemId>-v<idx>.mp3) and
-- Graded Reading chapters (reading/<lang>/<readingId>/ch-<idx>.mp3).
-- Static CDN delivery with zero AI invite gate and automatic browser TTS fallback.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nook-audio',
  'nook-audio',
  true,
  5242880,
  array['audio/mpeg', 'audio/mp3']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read access for nook cached audio" on storage.objects;
create policy "Public read access for nook cached audio"
  on storage.objects
  for select
  using (bucket_id = 'nook-audio');
