-- 0030: Add Kana track (Hiragana H1-H5 + Katakana K1-K5) and unlock user_unit_states FK
-- so newly added bundled curriculum units sync cleanly across devices.

alter table public.curriculum_units
  drop constraint if exists curriculum_units_track_check;

alter table public.curriculum_units
  add constraint curriculum_units_track_check
  check (track in ('mnn', 'bkb', 'kana', 'defi', 'docs'));

alter table public.user_unit_states
  drop constraint if exists user_unit_states_unit_id_fkey;

insert into public.curriculum_units (id, track, language, sort_order, code, title, hidden_in_v1)
values
  ('kana-h1', 'kana', 'JP', 1, 'H1', 'あ い う え お か き く け こ', false),
  ('kana-h2', 'kana', 'JP', 2, 'H2', 'さ し す せ そ た ち つ て と', false),
  ('kana-h3', 'kana', 'JP', 3, 'H3', 'な に ぬ ね の は ひ ふ へ ほ', false),
  ('kana-h4', 'kana', 'JP', 4, 'H4', 'ま み む め も や ゆ よ', false),
  ('kana-h5', 'kana', 'JP', 5, 'H5', 'ら り る れ ろ わ を ん', false),
  ('kana-k1', 'kana', 'JP', 6, 'K1', 'ア イ ウ エ オ カ キ ク ケ コ', false),
  ('kana-k2', 'kana', 'JP', 7, 'K2', 'サ シ ス セ ソ タ チ ツ テ ト', false),
  ('kana-k3', 'kana', 'JP', 8, 'K3', 'ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ', false),
  ('kana-k4', 'kana', 'JP', 9, 'K4', 'マ ミ ム メ モ ヤ ユ ヨ', false),
  ('kana-k5', 'kana', 'JP', 10, 'K5', 'ラ リ ル レ ロ ワ ヲ ン', false)
on conflict (id) do nothing;
