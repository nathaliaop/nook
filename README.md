# nook

A calm, local-first Japanese and French spaced-repetition study PWA built around real textbooks (*Minna no Nihongo 1 and 2*, *Basic Kanji Book Vol. 1*, *Kana*, *Défi 1–3*), graded reading, YouTube watch comprehension, cached neural audio, and a gentle botanical garden.

- **Live demo:** [https://nook-garden.vercel.app](https://nook-garden.vercel.app)
- **Documentation:** [nook documentation](https://docs.google.com/document/d/1VoBP00OHhiRO9ueMzlacQHigQfZwK8dZkukY0EfFRA0/edit?tab=t.0)

> Works immediately in **Local Mode** (browser storage, zero account, zero API keys). Sign in with Supabase for multi-device sync, or optionally connect OpenRouter for AI tutor/essay/chat features.

---

## Mobile Screenshots

| Study | Lessons | Desk |
| :---: | :---: | :---: |
| ![nook Study view on mobile](https://nook-garden.vercel.app/screenshots/mobile-study.png) | ![nook Lessons view on mobile](https://nook-garden.vercel.app/screenshots/mobile-lessons.png) | ![nook Desk Read shelf on mobile](https://nook-garden.vercel.app/screenshots/mobile-desk-read.png) |

| Reader | Garden | Settings |
| :---: | :---: | :---: |
| ![nook Graded Reader on mobile](https://nook-garden.vercel.app/screenshots/mobile-reader.png) | ![nook Living Garden on mobile](https://nook-garden.vercel.app/screenshots/mobile-garden.png) | ![nook Settings on mobile](https://nook-garden.vercel.app/screenshots/mobile-settings.png) |

---

## What’s Included

- **107 curriculum units and 4,493 curated cards** (*Minna no Nihongo* L1–L50, *Basic Kanji Book Vol. 1* L1–L22, *Kana* K1–K5 Katakana & H1–H5 Hiragana, and *Défi 1–3* grammar-point lessons with 185 article-extracted Défi 3 idioms, non-cognates, and false friends pinned to exact lesson spreads) plus **75 lesson recaps** with interactive formation quick drills.
- **Direct JP→PT and FR→PT localization**: Built-in **Brazilian Portuguese** (default) and **English** switcher in Settings (`BR | EN`), with 100% direct overlays lazy-loaded on demand (zero runtime translation cost).
- **Binary FSRS + language-tailored cadence**: Powered by `ts-fsrs` with simple **Wrong / Right** grading. Japanese runs 40% Vocab / 40% Kanji / 20% active Grammar (with smart furigana hiding based on unlocked BKB kanji and cross-device synced counter cloze cycling); French prioritizes Cloze conjugation + active Transform/Nuance alongside article-extracted Défi 3 vocabulary and Listening.
- **KanjiVG stroke-order canvas**: 251 BKB kanji + 92 Kana characters backed by KanjiVG stroke geometries with Freestyle, Guided, and Paper modes.
- **Desk → Read, Watch, Essays, and Chat**:
  - **56 built-in graded readings** (120 chapters: 26 Mini-Books + 30 Short Reads, including 12 public-domain classics from Aozora Bunko and French literature) with **270 JLPT/DELF-style comprehension questions**, Continue reading strip, Completed shelf, **Paste your own text** offline reader, and optional AI story generator.
  - **Watch**: YouTube comprehension shelf with curated videos, custom URL import, automatic captions via [Supadata](https://supadata.ai/r/5FNKBKW4) (or manual transcript paste), and interactive comprehension quizzes.
  - **Cached neural `.mp3` audio** from Supabase Storage with `0.8×` / `1×` speed control, scrubber, free Microsoft Edge Neural TTS (`ja-JP-NanamiNeural` / `fr-FR-DeniseNeural`), and automatic browser TTS fallback offline.
  - Optional AI-powered **Weekly Essays**, **Spoken Chat**, **Ask nook** tutor (strictly fail-closed behind `ALLOWED_AI_EMAILS`), and admin-only **Extra cards** (`/extra-cards`) aggregating Desk Read saves, KOReader Kindle cards, and Google Docs Class Notes (with romaji search).
- **Living Garden, Orchard, Backups, and PWA offline shell**: Potting bench with dual JP/FR companion flowers (right-only watering, never wilt on rest days) and admin PT/EN reading fruit pots (10 right/stage, 4 stages), Greenhouse (harvested flowers + rare Lesson mastery, Backlog mastery, and 80+ Essay milestones), Orchard (harvested fruits with global harvest picker), Almanac calendar with expandable per-category study-time breakdown, KOReader Kindle sync, Trip Mode pause, 3-layer backups (30-day cloud snapshots, Sunday email with auto-compact/gzip fallback + `.json.gz` restore, 7-day local snapshots, and manual Export/Restore), IndexedDB offline sync queue, and a static-shell Service Worker.

---

## Running It Yourself

### 1. Instant Local Mode (Zero Env Vars Required)

You can run the full offline app immediately, with **no `.env` file, no database, and no API keys needed**:

```bash
git clone https://github.com/nathaliaop/nook.git
cd nook
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). All 107 units, 4,493 cards, 56 graded readings, KanjiVG stroke canvas, FSRS scheduling, Living Garden, browser TTS, JSON/`.gz` backup/restore, and PT-BR/EN localization work out of the box using `localStorage`.

---

### 2. Optional Environment Variables (Cloud Sync, AI, Backups, and Audio)

Copy [`.env.example`](./.env.example) to `.env.local` and enable only the layers you want:

#### A. Multi-Device Cloud Sync (Optional: Supabase Free Tier)
| Variable | Required for | Where to get it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Cloud auth, Postgres sync, public `.mp3` audio | Supabase → **Project Settings → Data API** (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server auth/sync (RLS-protected) | Supabase → **Project Settings → API Keys → Publishable key** (or legacy `anon`) |
| `NEXT_PUBLIC_SITE_URL` | OAuth redirect base URL in production | Your deployed URL (e.g. `https://your-app.vercel.app`) |
| `ADMIN_EMAILS` *(optional)* | Owner/admin allowlist (Google Docs sync, KOReader sync, email backups, mastery forecast) | Comma-separated email addresses (**fail-closed** when blank) |

Run the SQL migrations in [`supabase/migrations/`](./supabase/migrations) (`0001` through `0030`) in your Supabase SQL Editor to create all RLS-protected tables and the `nook-audio` Storage bucket.

#### B. Neural `.mp3` Audio Upload (Optional: One-Time Script or GitHub Action)
| Variable | Required for | Where to get it |
| --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Uploading `.mp3` clips to `nook-audio` and running server cron jobs (**never** expose to client) | Supabase → **Project Settings → API Keys → Secret key** (or legacy `service_role`) |

You can generate and upload all **300 neural `.mp3` clips** for free via Edge TTS either locally (`pnpm audio:generate --upload`) or directly in GitHub via **Actions → Generate and Upload Neural Audio** after adding `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as **Repository secrets**.

#### C. AI Features: Ask Tutor, Essays, Spoken Chat, Speech, Watch, and Story Generator (Optional: OpenRouter)
| Variable | Required for | Notes |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | All `/api/ai/*` routes | OpenRouter API key (`sk-or-v1-...`) |
| `ALLOWED_AI_EMAILS` | Allowlist of signed-in emails permitted to call AI | **Fail-closed:** if left blank, all AI endpoints stay disabled so visitors can never spend your credits |
| `OPENROUTER_MANAGEMENT_KEY` *(optional)* | Reading OpenRouter balance in Settings | Only needed if `/api/v1/credits` returns `403` on your inference key |
| `OPENROUTER_FAST_MODEL` *(optional)* | Transform/Produce grading, Speech, Chat, lookups | Defaults to `google/gemini-3.5-flash-lite` |
| `OPENROUTER_ASK_MODEL` *(optional)* | Ask nook tutor | Defaults to `google/gemini-3.8-flash` |
| `OPENROUTER_DEEP_MODEL` *(optional)* | Weekly Essays, Chat recaps, Custom AI Stories | Defaults to `anthropic/claude-sonnet-5.5` |
| `SUPADATA_API_KEY` *(optional)* | Automatic YouTube captions in Desk Watch (free tier: 100/month) | Uses `mode=native` (1 credit per saved video, free on preview) and falls back to manual transcript paste if unset or exhausted |

#### D. Automated Backups & Google Docs Class-Notes Sync (Optional)
| Variable | Required for |
| --- | --- |
| `CRON_SECRET` | Authenticating Vercel Cron / GitHub Actions calls to `/api/cron/daily-backup` and `/api/cron/sync-docs` |
| `RESEND_API_KEY` *(optional)* | Weekly Sunday backup emails, failure alerts, and manual **Settings → Backup → Email** |
| `BACKUP_FROM_EMAIL` *(optional)* | Custom sender address for Resend (defaults to `nook <onboarding@resend.dev>`) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` *(optional)* | Unattended weekly Google Docs sync (raw or base64-encoded JSON key) |
| `GOOGLE_DOC_JP_TEACHER_ID`, `GOOGLE_DOC_JP_PERSONAL_ID`, `GOOGLE_DOC_FR_TEACHER_ID`, `GOOGLE_DOC_FR_PERSONAL_ID` | Importing new vocabulary/notes from your own Google Docs (requires `ADMIN_EMAILS` + `ALLOWED_AI_EMAILS`) |

See [`SETUP.md`](./SETUP.md) for full step-by-step Supabase, Google OAuth, and Vercel deployment instructions.

---

## Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Run Next.js dev server (`http://localhost:3000`) |
| `pnpm build` | Create production build |
| `pnpm start` | Run production server |
| `pnpm typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint |
| `pnpm test` | Run Vitest unit test suite (55 files · 369 tests) |
| `pnpm test:e2e` | Run Playwright browser E2E smoke tests (requires `pnpm build` first) |
| `pnpm audio:generate --dry-run` | Preview all 300 neural `.mp3` listening and reading audio jobs |
| `pnpm env:check` | Check which optional environment variables are configured |

---

## Attribution

- Kanji stroke-order vector data is derived from [KanjiVG](https://kanjivg.tagaini.net/) (Copyright © 2009–2025 Ulrich Apel), licensed under [Creative Commons Attribution-ShareAlike 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Public-domain literary readings include works by Niimi Nankichi (*手袋を買いに*), Ryūnosuke Akutagawa (*蜘蛛の糸*), Alphonse Daudet (*La Chèvre de M. Seguin*), and Guy de Maupassant (*La Parure*).
- YouTube subtitle and transcript extraction in Desk → Watch is powered by Supadata.

<a href="https://supadata.ai/r/5FNKBKW4" rel="sponsored" target="_blank"><img src="https://supadata.ai/badge/powered-by-supadata-dark.svg" alt="Powered by Supadata" width="232" height="54" /></a>

