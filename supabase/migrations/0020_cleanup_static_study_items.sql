-- nook: Remove retired static textbook seed rows from public.study_items.
-- Static textbook catalogs (MNN, BKB, Defi) now live solely in the app bundle so
-- Supabase never drifts from Git or resurrects retired 1st-Edition cards.
-- Safe and idempotent: guarantees review_states FK is dropped first so zero
-- review history is ever touched, and preserves any custom or doc-synced items.

alter table public.review_states
  drop constraint if exists review_states_item_id_fkey;

delete from public.study_items
where id not like 'custom-%'
  and id not like 'doc-%';
