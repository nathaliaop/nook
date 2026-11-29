# nook

A calm, anti-burnout Japanese & French study PWA built around your real textbooks (*Minna no Nihongo 1 & 2*, *Basic Kanji Book Vol. 1*, *Défi 1–3*) and live Google Docs class notes.

## Core Principles

- **Smart recall + binary FSRS**: Powered by `ts-fsrs` silently in the background — input exercises (`Nuance`, `Cloze`, `Transform`, `Produce`, Freestyle `Kanji`, mic `Speak`) auto-check correctness, while recognition cards (`Vocab`, `Reading`, Paper `Kanji`) use simple `Wrong` / `Right`.
- **Language-tailored pacing**: Japanese uses a **40% Vocab / 40% Kanji / 20% Grammar & Context** cadence (with automatic furigana only on unstudied *Basic Kanji Book* kanji), while French rotates **equally across every exercise format** (`Cloze`, `Nuance`, `Transform`, `Produce`, `Speak`, `Vocab`).
- **Sprint → Maintenance flow**: Active lessons stay in Sprint until every item hits `3× Right`, then graduate automatically into calm FSRS Maintenance. Completed backlog lessons trickle in reverse-chronologically and jump 30+ days out on first-sight `Right`.
- **8 exercise formats**: `Vocab` (+ Browser TTS), `Nuance`, `Reading` (adaptive + tap-to-reveal furigana), `Kanji` (stylus-friendly 380–420px Freestyle KanjiVG canvas + Guided overlays + Paper mode), `Cloze`, `Transform`, `Produce`, and `Speak` (mic recognition + Browser TTS, gated by `Can speak`), plus optional private *Kaiwa* audio playback and an inline `Ask` tutor.
- **Weekly Essays**: Rolling 7-day cadence with gentle credit banking and explicit feedback covering grammar patterns used, kanji used, and studied kanji written in hiragana.
- **Living Garden**: Effort-based daily growth (capped at 1 stage/day, never wilts on rest days) with milestone blooms that automatically condense every 3 of a kind into groves, bouquets, orchards, and zen moss gardens.
- **Offline-ready Cloud Sync**: Works immediately in Local Mode and syncs bidirectionally across devices via Supabase Postgres + IndexedDB offline mutation queue.

## Quick Start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to start studying immediately in Local Mode.

## Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Run Next.js dev server |
| `pnpm test` | Run Vitest unit test suite |
| `pnpm typecheck` | Run TypeScript strict type-checking |
| `pnpm build` | Build production bundle |
| `pnpm seed:extract` | Offline Vision-LLM extraction helper for scanned PDFs |
| `pnpm seed:db` | Seed verified curriculum units & items into Supabase |
| `pnpm audio:upload` | Upload local MNN *Kaiwa* MP3s into private Supabase Storage bucket `mnn-audio` |

## Cloud Setup (Supabase + OpenRouter + Google Docs)

See [`SETUP.md`](./SETUP.md) for step-by-step instructions to connect Supabase Auth/Postgres, OpenRouter models, Google Docs read-only sync, private audio storage, and Vercel deployment.

## Attribution

Kanji stroke-order vector data is derived from [KanjiVG](https://kanjivg.tagaini.net/) (Copyright © 2009–2025 Ulrich Apel), licensed under [Creative Commons Attribution-ShareAlike 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
