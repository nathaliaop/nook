# Nook Bug Audit Instructions

Concise, diff-scoped bug audit workflow for `nathaliaop/nook`.

- **Last audited commit:** `ae5d1b4` (Round 101: Pass 1 `0942398` + Pass 2 `ae5d1b4` verified the `3aec252..ae5d1b4` feature batch, 1,401 passing tests. Full historical archive lives in git history at `git show c072de2:bug_audit_log.md` and does **not** need to be read).
- **Current status:** Pass 1 complete (`6f36334`) — ready for Pass 2 verification (`git diff ae5d1b4..HEAD`, 1,403 passing tests, 0 bugs found).
- **Known Low leftovers (non-blocking):** `study_calendar` `newCardIds` 7-day prune is undone by `mergeStudyCalendarLogs` union (slow JSONB growth); `undoLastRep` does not restore a prev ALL stream lock set by `markDailyQueueComplete`; `upsert_reading_progress` remains whole-doc last-write-wins across devices; finishing a video on one device does not clear another device's local "Continue watching" entry; `hasPendingWeeklyDeskActions` docstring still says 2x/week; `t.common.playSlowly` in `en.ts`/`pt.ts` is unused after removing Play slowly; priority mode setters (`setQuickMode`/`setOnlineFirstMode`/`setWriteFirstMode`) stamp `new Date()` while reading `clientNow` during the 59s window after 04:00 BRT.

---

## 1. Scope & Severity Rules

- **Diff-scoped:** Audit `git diff <Last audited commit>..HEAD` plus direct callers, shared types, persistence boundaries (`localStorage`, IndexedDB, backup, Supabase sync), service worker / offline flows, and EN/PT localization touched by the diff. Do **not** re-audit unrelated untouched files across the whole repository.
- **Blocking (`Critical`, `High`, `Medium`):** Fix every verified bug that can cause crashes, data loss, cross-account leaks, sync/backup corruption, broken offline/SW behavior, wrong grading or FSRS scheduling, broken UI/mobile layout (`320px`-`390px`), stale state, or EN/PT parity breaks.
- **Non-blocking (`Low`):**
  - During **Pass 1 only**, fix cheap, obvious, zero-risk Low bugs opportunistically while editing touched files.
  - **Never** trigger an extra round for Low bugs.
  - **Skip** theoretical or contrived long-tail edge cases (especially invented Japanese/French sentences in `reading-helpers.ts`, `furigana.ts`, or `formation-drill.ts` that do not occur in real curriculum/story content or user reports). List any notable leftover Low observations briefly in the final report without blocking.

---

## 2. Two-Pass Workflow & Default Model Pairing

Use two different model families (Gemini + Claude) across two passes. **No need to swap their roles across batches:**

### Pass 1 — Diff-Scoped Audit, Fixes & Tests
- **Default model:** **Gemini Pro** (or **Neon high**) — handles the heavier diff reading, multi-file fixes, regression tests, and build cycles cleanly and quota-efficiently.
- **Steps:**
  1. Pull latest `origin/main` (`git fetch origin main`) and inspect `git diff <Last audited commit>..HEAD`. Split the audit across 2-4 focused read-only subagents (`research`, `Model: "inherit"`) if the diff spans multiple subsystems.
  2. Verify every candidate bug against live code and existing tests before editing.
  3. Fix all verified `Medium+` bugs (plus any obvious, safe Low wins) and add targeted regression tests.
  4. Run the full verification gate: `pnpm typecheck && pnpm lint && pnpm test && pnpm build` (must exit 0, 0 lint errors).
  5. Update **Current status** above to `Pass 1 complete (<Pass 1 commit SHA>) — ready for Pass 2 verification` while keeping **Last audited commit** at the pre-feature baseline SHA so Pass 2 reviews both the new features and Pass 1's fixes together.
  6. Commit explicitly staged files directly to `main` (never stage `.vitest/` or scratch files) and push to `origin/main`.

### Pass 2 — Skeptical Verification
- **Default model:** **Claude Opus (high)** (ideally in a fresh chat for independent review).
- **Steps:**
  1. Inspect `git diff <Last audited commit>..HEAD` (covering both the original feature commits and Pass 1's fixes), checking for missed `Medium+` bugs, integration regressions, and untested edge cases.
  2. **Do not bounce back to Pass 1:** if Pass 2 finds any `Medium+` bug, fix it in-place, add/update regression tests, and re-run `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.
  3. Once clean, update **Last audited commit** to the verified commit SHA (or set **Current status** to `Clean after Pass 2` and record the verified baseline), commit directly to `main`, and push to `origin/main`.

---

## 3. Repository Guardrails

- **Typography guard** (`src/lib/__tests__/typography-style.test.ts`): zero literal em dashes, prose semicolons, middle dots, or single `&` in user-facing strings or unescaped regex/replacement strings in `src/` (use `\x26`, `\u2014`, `\u2013`, or replacement callbacks).
- **TypeScript / React / Next:** ES2017 target; React Compiler safe (no ref reads/writes during render, accurate hook dependencies); 0 ESLint errors.
- **Localization:** Zero English leaks in PT-BR mode; check `src/i18n/{en,pt,localize}.ts` whenever UI copy or curated cards change.
- **Database:** Do not add unprompted Supabase DDL migrations (migrations require manual deployment to production).
- **Git:** Commit directly to `main` and push after verification unless the user asks to wait; never force-push; never stage `.vitest/`.

---

## 4. Intentional Behaviors, Tested Contracts & Deferred Items (Do NOT Report as Bugs)

- `DayCompleteCard` intentionally has no Open Desk button (`f6ef3db`).
- `AskDrawer` intentionally shows all lesson links, including self-links to the currently open lesson (`07ec308`).
- Japanese exercise AI feedback intentionally stays in English (except Japanese correction phrases and `yokudekimasu`), while French feedback can be in French.
- `defi35-produce-subjpasse` variant 2 and `openrouter.ts` (`checkFrenchBienArriveMismatch`) intentionally flag `arrivés bien` / `arrivés bien avant` as incorrect while accepting `bien arrivés` (`05b460f`).
- `defi36-transform-1` intentionally puts `promet` directly in `sourceSentence` without the `using promettre` nudge (`03db3f6`).
- Regular study stream intentionally locks intraday due checks on finish even with saved-for-later cards remaining (`a806094`), while post-lock reviews stay evaluated against live time.
- Default `uiLocale` is `"en"` (`5cae167`, asserted in `src/lib/__tests__/i18n.test.ts`). Pre-existing `e2e/smoke.spec.ts` tests 1 and 2 expect `pt-BR` and are intentionally left untouched.
- `decodeExternalIdParam` (`src/lib/vocab-sync.ts`) and `PUT`/`DELETE` in `src/app/api/cards/[external_id]/route.ts`: explicitly tested contract in `src/lib/__tests__/vocab-sync.test.ts` (tests call route handler directly with `%3A`-encoded param).
- `shiftReviewsForTripResume` (`src/lib/fsrs.ts`): intentionally shifts `State.New` due dates (`src/lib/__tests__/fsrs.test.ts`).
- `koreader:future` unreviewed cards intentionally remain excluded when `due > nowMs` (`src/lib/__tests__/koreader-study.test.ts`).
- `weakSpot` intentionally remains `undefined` during Sprint in `gradeBinaryReview` (`src/lib/__tests__/fsrs.test.ts`).
- `futur antérieur` -> `/lessons/defi-3-9` is intentionally kept because `src/data/seed-defi-exercises-2.ts` holds `futur antérieur` exercises under `defi-3-9`.
- Atomic `essay_credits` deduction RPC is deferred (requires a new Supabase DDL migration applied manually against live prod).
- Persisting effective `study_date` on `compositions` and `garden_blooms` is deferred (neither table has a `study_date` column in `supabase/migrations/`; requires DDL migration).
- The `/api/ai/*` routes and `/api/backup/email` intentionally call `req.json()` before auth solely to read `uiLocale` for localized 401/403 messages via `extractUiLocale`.
- `backup.ts` intentionally allows `read-vocab-*` entries with omitted `payload.word` (`payload: {}`) because `src/lib/__tests__/backup.test.ts` asserts it (non-string `payload.word` is rejected; `upsertReaderVocabBatch` still requires string `payload.word`).
- `fsrs.ts` `buildStudyQueue` / `computeCardLifecycleStats` intentionally keep `isBacklogTrickle: false` + `reps: 0` without `customOverrides` treated as reviewed Maintenance (`src/lib/__tests__/fsrs.test.ts`).
