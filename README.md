# nook

A calm, local-first Japanese & French spaced-repetition study PWA built around real textbooks (*Minna no Nihongo 1 & 2*, *Basic Kanji Book Vol. 1*, *Défi 1–3*), graded reading, cached neural audio, and a gentle botanical garden.

**Live demo:** [https://nook-garden.vercel.app](https://nook-garden.vercel.app)

> Works immediately in **Local Mode** (browser storage, zero account, zero API keys). Sign in with Supabase for multi-device sync, or optionally connect OpenRouter for AI tutor/essay/chat features.

---

## Mobile Screenshots

| Study | Lessons | Desk · Read |
| :---: | :---: | :---: |
| <img src="https://raw.githubusercontent.com/nathaliaop/nook/main/docs/screenshots/mobile-study.png" alt="nook Study view on mobile" width="240" /> | <img src="https://raw.githubusercontent.com/nathaliaop/nook/main/docs/screenshots/mobile-lessons.png" alt="nook Lessons view on mobile" width="240" /> | <img src="https://raw.githubusercontent.com/nathaliaop/nook/main/docs/screenshots/mobile-desk-read.png" alt="nook Desk Read shelf on mobile" width="240" /> |

| Graded Reader | Living Garden | Settings (BR / EN) |
| :---: | :---: | :---: |
| <img src="https://raw.githubusercontent.com/nathaliaop/nook/main/docs/screenshots/mobile-reader.png" alt="nook Graded Reader on mobile" width="240" /> | <img src="https://raw.githubusercontent.com/nathaliaop/nook/main/docs/screenshots/mobile-garden.png" alt="nook Living Garden on mobile" width="240" /> | <img src="https://raw.githubusercontent.com/nathaliaop/nook/main/docs/screenshots/mobile-settings.png" alt="nook Settings on mobile" width="240" /> |

---

## What’s Included

- **97 curriculum units & 4,492 curated cards** (*Minna no Nihongo* L1–L50, *Basic Kanji Book Vol. 1* L1–L22, *Défi 1–3* U1–U9) plus **75 lesson recaps** with interactive formation quick drills.
- **Direct JP→PT & FR→PT localization**: Built-in **Brazilian Portuguese** (default) and **English** switcher in Settings (`Português | English`), with 100% direct overlays lazy-loaded on demand (zero runtime translation cost).
- **Binary FSRS + language-tailored cadence**: Powered by `ts-fsrs` with simple **Wrong / Right** grading. Japanese runs 40% Vocab / 40% Kanji / 20% active Grammar (with smart furigana hiding based on unlocked BKB kanji); French prioritizes Cloze conjugation + active Transform/Nuance alongside curated Défi 1–3 vocabulary and Listening.
- **KanjiVG stroke-order canvas**: 331 kanji backed by KanjiVG stroke geometries with Freestyle, Guided, and Paper modes.
- **Desk → Read, Essays & Chat**:
  - **32 built-in graded readings** (14 Mini-Books + 18 Short Reads, including 4 public-domain classics from Aozora Bunko & French literature), **Paste your own text** offline reader, and optional AI story generator.
  - **Cached neural `.mp3` audio** from Supabase Storage with `0.8×` / `1×` speed control, scrubber, and automatic browser TTS fallback offline.
  - Optional AI-powered **Weekly Essays**, **Spoken Chat**, and **Ask nook** tutor (strictly fail-closed behind `ALLOWED_AI_EMAILS`).
- **Living Garden & PWA offline shell**: Dual JP/FR companion plants that grow from daily effort (never wilt on rest days), Trip Mode pause, JSON backup/restore, IndexedDB offline sync queue, and a static-shell Service Worker.

---

## Running It Yourself

### 1. Instant Local Mode (Zero Env Vars Required)

You can run the full offline app immediately — **no `.env` file, no database, and no API keys needed**:

```bash
git clone https://github.com/nathaliaop/nook.git
cd nook
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). All 97 units, 4,492 cards, 32 graded readings, KanjiVG stroke canvas, FSRS scheduling, Living Garden, browser TTS, JSON backup/restore, and PT-BR/EN localization work out of the box using `localStorage`.

---

### 2. Optional Environment Variables (Cloud Sync, AI & Audio)

Copy [`.env.example`](./.env.example) to `.env.local` and enable only the layers you want:

#### A. Multi-Device Cloud Sync (Optional — Supabase Free Tier)
| Variable | Required for | Where to get it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Cloud auth, Postgres sync, public `.mp3` audio | Supabase → **Project Settings → Data API** (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser & server auth/sync (RLS-protected) | Supabase → **Project Settings → API Keys → Publishable key** (or legacy `anon`) |
| `NEXT_PUBLIC_SITE_URL` | OAuth redirect base URL in production | Your deployed URL (e.g. `https://your-app.vercel.app`) |

Run the SQL migrations in [`supabase/migrations/`](./supabase/migrations) (`0001` through `0012`) in your Supabase SQL Editor to create all RLS-protected tables and the `nook-audio` Storage bucket.

#### B. Neural `.mp3` Audio Upload (Optional — One-Time Script or GitHub Action)
| Variable | Required for | Where to get it |
| --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Uploading `.mp3` clips to `nook-audio` (local CLI or GitHub Action only — **never** expose to client) | Supabase → **Project Settings → API Keys → Secret key** (or legacy `service_role`) |
| `OPENAI_API_KEY` *(optional)* | Only if using `--provider openai` (`--provider edge` is 100% free via `pip install edge-tts`) | OpenAI API dashboard |
| `GOOGLE_TTS_API_KEY` *(optional)* | Only if using `--provider google` | Google Cloud Text-to-Speech |

You can generate & upload all **300 neural `.mp3` clips** either locally (`pnpm audio:generate --provider edge --upload`) or directly in GitHub via **Actions → Generate & Upload Neural Audio** after adding `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as **Repository secrets**.

#### C. AI Features — Ask Tutor, Essays, Spoken Chat, Speech & Story Generator (Optional — OpenRouter)
| Variable | Required for | Notes |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | All `/api/ai/*` routes | OpenRouter API key (`sk-or-v1-...`) |
| `ALLOWED_AI_EMAILS` | Allowlist of signed-in emails permitted to call AI | **Fail-closed:** if left blank, all AI endpoints stay disabled so visitors can never spend your credits |
| `LLM_FAST_MODEL` *(optional)* | Ask tutor, Transform/Produce grading, Speech, Chat | Defaults to `google/gemini-2.5-flash` |
| `LLM_ESSAY_MODEL` *(optional)* | Weekly Essays, Chat recaps, AI Story Generator | Defaults to `anthropic/claude-3.5-sonnet` |

#### D. Google Docs Class-Notes Sync (Optional)
| Variable | Required for |
| --- | --- |
| `GOOGLE_DOC_JP_TEACHER_ACTIVE_ID`, `GOOGLE_DOC_JP_PERSONAL_ID`, `GOOGLE_DOC_FR_TEACHER_ID`, `GOOGLE_DOC_FR_PERSONAL_ID` | Importing new vocabulary/notes from your own Google Docs (requires Google OAuth enabled in Supabase with `documents.readonly` scope + your email in `ALLOWED_AI_EMAILS`) |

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
| `pnpm test` | Run Vitest unit test suite (20 files · 98 tests) |
| `pnpm test:e2e` | Run Playwright browser E2E smoke tests (requires `pnpm build` first) |
| `pnpm audio:generate --dry-run` | Preview all 300 neural `.mp3` listening & reading audio jobs |
| `pnpm env:check` | Check which optional environment variables are configured |

---

## Attribution

- Kanji stroke-order vector data is derived from [KanjiVG](https://kanjivg.tagaini.net/) (Copyright © 2009–2025 Ulrich Apel), licensed under [Creative Commons Attribution-ShareAlike 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Public-domain literary readings include works by Niimi Nankichi (*手袋を買いに*), Ryūnosuke Akutagawa (*蜘蛛の糸*), Alphonse Daudet (*La Chèvre de M. Seguin*), and Guy de Maupassant (*La Parure*).
