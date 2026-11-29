# nook

A calm, anti-burnout Japanese & French study PWA built around your real textbooks (*Minna no Nihongo 1 & 2*, *Basic Kanji Book Vol. 1*, *Défi 1–3*) and live Google Docs class notes.

## Core Principles

- **Pure binary FSRS (`Wrong` / `Right`)**: Powered by `ts-fsrs` silently in the background — zero 4-button anxiety, zero red overdue counters, zero streaks.
- **Sprint → Maintenance flow**: Active lessons stay in Sprint until every item hits `3× Right`, then graduate automatically into calm FSRS Maintenance. Completed backlog lessons trickle in reverse-chronologically and jump 30+ days out on first-sight `Right`.
- **7 active exercise formats**: `Vocab`, `Nuance`, `Reading` (tap-to-reveal furigana), `Kanji` (Freestyle KanjiVG stroke-order canvas + Paper Check + Guided fallback), `Cloze`, `Transform`, and `Produce` — plus an inline `Ask` tutor.
- **Weekly Essays**: Rolling 7-day cadence with gentle credit banking and explicit feedback covering grammar patterns used, kanji used, and studied kanji written in hiragana.
- **Living Garden**: Effort-based daily growth (capped at 1 stage/day, never wilts on rest days) with milestone blooms that automatically condense every 3 of a kind into groves, bouquets, orchards, and zen moss gardens.
- **Works out of the box locally**: Runs immediately with local browser persistence and deterministic local evaluators, and upgrades seamlessly when Supabase + OpenRouter keys are added.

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

## Cloud Setup (Supabase + OpenRouter + Google Docs)

See [`SETUP.md`](./SETUP.md) for step-by-step instructions to connect Supabase Auth/Postgres, OpenRouter models, Google Docs read-only sync, and Vercel deployment.
