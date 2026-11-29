# nook — Cloud & Curriculum Setup Guide

`nook` works immediately in **Local Mode** (browser `localStorage` + deterministic local AI fallbacks) with zero API keys required. Follow the steps below whenever you are ready to enable multi-device cloud sync, live LLM grading, and Google Docs class-note syncing.

---

## 1. Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local` — it is already ignored by `.gitignore`):

```bash
cp .env.example .env.local
```

Fill in the keys as you set up each service below.

---

## 2. Supabase (Postgres + Google OAuth)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(used only by the offline `pnpm seed:db` script)*
3. Open **SQL Editor** in Supabase and run the entire migration in [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql).
4. *(Optional, for Google Docs sync)* Enable **Google** under **Authentication → Providers**:
   - Create an OAuth 2.0 Web Client in Google Cloud Console with the **Google Docs API** enabled.
   - Add `https://<your-supabase-ref>.supabase.co/auth/v1/callback` as an authorized redirect URI.
   - In `nook`, signing in requests `https://www.googleapis.com/auth/documents.readonly` so your teacher/personal docs can be read incrementally on demand.

---

## 3. OpenRouter (Inline AI Grading, Ask Tutor & Weekly Essays)

1. Create an API key at [openrouter.ai](https://openrouter.ai).
2. Set in `.env.local`:
   ```env
   OPENROUTER_API_KEY=sk-or-...
   OPENROUTER_FAST_MODEL=google/gemini-2.5-flash
   OPENROUTER_ESSAY_MODEL=anthropic/claude-3.5-sonnet
   ```
3. Without `OPENROUTER_API_KEY`, all AI endpoints fall back cleanly to deterministic local evaluation so development and testing remain fast and free.

---

## 4. Google Docs Class Notes (Optional)

Add the Document IDs (the string between `/d/` and `/edit` in a Google Docs URL) to `.env.local`:

```env
GOOGLE_DOC_FR_TEACHER_ID=
GOOGLE_DOC_JP_TEACHER_ACTIVE_ID=
GOOGLE_DOC_JP_PERSONAL_ID=
GOOGLE_DOC_FR_PERSONAL_ID=
```

Once signed in via **Settings → Sign in with Google**, click **Sync now** in **Settings** to pull new paragraph blocks and `DD/MM` sections into your active Sprint queue.

---

## 5. Seeding Earlier Textbook Lessons (Offline Batch Pipeline)

Active frontier lessons (`MNN L29–L34`, `BKB L14–L17`, `Défi 3 U3–U7`) are already bundled in `src/data/curriculum-seed.ts`.

To extract and seed earlier lessons (`MNN L1–L29`, `BKB L1–L13`, `Défi 1–2`) from your personal textbook PDFs without committing copyrighted files to git:

1. Place your local textbook PDFs inside `data/raw/` (gitignored).
2. Run the offline Vision-LLM extractor:
   ```bash
   pnpm seed:extract -- --input data/raw/mnn1-translation.pdf --track mnn --lesson 1
   ```
3. Push curated JSON + bundled seed data to Supabase:
   ```bash
   pnpm seed:db
   ```

---

## 6. Deploying to Vercel

1. Import this repository in [vercel.com](https://vercel.com).
2. Add the same environment variables from `.env.local` in **Project Settings → Environment Variables**.
3. Add your production URL (`https://<your-app>.vercel.app/auth/callback`) to **Supabase → Authentication → URL Configuration → Redirect URLs**.
4. Deploy! Install as a PWA on iOS/Android via **Share → Add to Home Screen** (manifest + icon included in `public/`).
