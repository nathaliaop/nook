# Bug Audit Handoff (bugfix.md)

This file is the single source of truth for the ongoing multi-track bug audit of nook. Any agent should be able to pick up the work from this file alone. It is updated every round and at least every 30 minutes while the audit is running.

- **Last updated:** 2026-12-18 21:32 PST
- **Current HEAD when written:** `89eb9f6`
- **Current status:** Round 65 wave A running at `89eb9f6` (Tracks 1, 3, 8). The Track 7 auditor failed with "Individual quota reached" (Claude Opus quota), so Track 7 must be re-audited for Round 65. Wave B (Tracks 2, 4, 5) after. Track 6 graduated.
- **Audit model:** Claude Opus (high) since Round 59. Rounds 1-58 used Gemini Neon (high).

## Goal

Audit the app for bugs in 8 focused, disjoint tracks and fix every verified bug (all severities, down to Low). Keep auditing until **each track individually** comes back with zero verified bugs **3 audits in a row** (`3 / 3`).

- A track's streak goes up by 1 on a `NO_BUGS_FOUND` audit.
- A track's streak resets to `0 / 3` when the audit reports a verified bug, or when any file in that track's scope is modified (including by upstream commits on `origin/main`).
- A track at `3 / 3` is **graduated** and skipped in later rounds unless a later change touches its files (then it resets to `0 / 3`).
- The whole goal is done only when all 8 tracks are `3 / 3` on a clean tree pushed to `origin/main`.

## Per-Track Streaks

| Track | Name | Streak | Notes |
| :--- | :--- | :---: | :--- |
| 1 | Study UI | `0 / 3` | Reset in Round 64 (Another way box for unplaced slips) |
| 2 | Study Logic & FSRS | `0 / 3` | Reset in Round 64 (skip map trim, d' dedupe) |
| 3 | Provider, Shell & PWA | `0 / 3` | Reset in Round 64 (weekly read/watch/chat cap bypasses) |
| 4 | Sync, Storage, Backups & DB | `1 / 3` | Clean in Round 64 |
| 5 | API Routes & Security | `0 / 3` | Reset in Round 64 (article titles, wbr, mdash spacing) |
| 6 | AI Layer, Ask Nook & Audio | `3 / 3` | **GRADUATED** (clean in Rounds 62, 63, 64) |
| 7 | Desk, Readers, Watch, Chat & Essays | `0 / 3` | Reset in Round 64 (adjective + noun + が merge) |
| 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | `0 / 3` | Reset in Round 64 (4 curriculum data items) |

## Track Scopes

1. **Study UI:** `src/components/study/**`, `src/app/page.tsx`, `src/app/extra-cards/**`, `src/app/weak-spots/**`
2. **Study Logic & FSRS:** `src/lib/{fsrs,defi-lessons,undo,saved-for-later,saved-words,koreader-study,furigana,exercise-variants,formation-drill,answer-match,minor-slips,nuance-diff,romaji,kanjivg,unit-limits,study-prefs,study-time-pause,typography,vocab-filter}.ts`
3. **Provider, Shell & PWA:** `src/context/NookProvider.tsx`, `src/types/**`, `src/components/ActiveStudyTimeTracker.tsx`, root `src/components/*.tsx` (excluding `AskDrawer.tsx` and subdirectories), `src/app/layout.tsx`, `src/app/globals.css`, `public/sw.js`, `public/manifest*`, `src/app/manifest*`
4. **Sync, Storage, Backups & DB:** `src/lib/supabase/**` (excluding `ai-auth.ts`), `src/lib/storage/**`, `src/lib/{backup,backup-email,vocab-sync,koreader-enrich}.ts`, `src/lib/doc-sync*`, `src/lib/kaiwa*`, `src/lib/audio/kaiwa-storage.ts`, `supabase/migrations/**`
5. **API Routes & Security:** `src/app/api/**`, `src/app/auth/**`, `src/lib/supabase/ai-auth.ts`, `src/lib/article-extract.ts`, `src/lib/youtube-captions.ts`, `next.config.ts`, `vercel.json`
6. **AI Layer, Ask Nook & Audio:** `src/lib/ai/**`, `src/context/AskProvider.tsx`, `src/components/AskDrawer.tsx`, `src/lib/ask-*`, `src/lib/audio/**` (excluding `kaiwa-storage.ts`), `src/lib/grammar-concept-links.ts`, `src/lib/curriculum-context.ts`, `src/hooks/useInputLimitWarning.ts`
7. **Desk, Readers, Watch, Chat & Essays:** `src/components/{desk,essays}/**`, `src/app/{desk,chat,essays}/**`, `src/lib/{chat-word-segments,custom-readings,custom-videos,reading-progress,reading-source,reading-helpers,desk-drafts}.ts`, `src/lib/essay-*.ts`, `src/lib/comprehension-*.ts`
8. **Garden, Orchard, Calendar, Lessons, Settings & Data:** `src/components/{garden,lessons,settings}/**`, `src/app/{garden,lessons,settings,about}/**`, `src/lib/{garden,orchard,study-calendar,birthday,language-settings,weak-spots-grouping,lesson-search}.ts`, `src/i18n/**`, `src/data/**`

## How to Run a Round

1. `git fetch origin && git log --stat HEAD..origin/main`. If upstream moved, rebase onto it and reset every track whose files the upstream commits touched.
2. Launch one read-only auditor per non-graduated track (at most 4 at a time). Each auditor gets: the track scope, what to look for, the Intentional Behaviors list below, recent fixes to double-check, and must reply either exactly `NO_BUGS_FOUND` or a list of `Severity / file:line / concrete repro / minimal fix`.
3. Verify every reported bug in the source yourself before fixing. Skip anything speculative or style-only.
4. Fix minimally. Do not touch files of tracks that are currently clean unless forced (if forced, reset that track). Add a regression test in `src/lib/__tests__/roundNN-audit-fixes.test.ts` when practical.
5. Verify: `pnpm typecheck && pnpm lint && pnpm test && pnpm build` (lint must have 0 errors, warnings are pre-existing).
6. Commit directly to `main` with explicit `git add <paths>`, then `git push origin main`. Never force-push.
7. Update the streak table and Round Log in this file, commit and push it.

## Intentional Behaviors and Contracts (do NOT report as bugs)

- `DayCompleteCard` has no Open Desk button.
- Ask Nook drawer shows lesson links even to the currently open lesson. Mobile drawer height is 84dvh.
- Storm card: `arrivés bien` / `arrivés bien avant` are marked incorrect, `bien arrivés` is accepted.
- `defi36-transform-1` / `defi-3-6` put the reporting verb directly in `sourceSentence` (`la marque promet «…»`) without a nudge to use promettre. French guillemets « » are correct French.
- The regular study stream locks intraday once finished, even if saved-for-later cards remain. Study/Saved streams pin the first two cards.
- Skip has no Undo banner and buries the card for the full day.
- Kanji Write and Speak lock the first evaluated attempt as the official SRS grade (retries are practice only).
- Kanji Write (exerciseType `kanji`, which also covers Hiragana/Katakana writing cards) awards 3 garden effort points like Transform and Produce. Cloze and Speak award 2.
- Praises `よくできました！` / `Bien joué !`. Unit codes `MNN L#`, `BKB L#`, `Hiragana L#`, `Katakana L#`, `Défi L#`, `D#-U#`.
- Garden: 120 pts per stage (720 bloom), v4 to v5 migration, StageGrowthModal, ceremonies, Gift Box, 1/2/3 tiers, Desk +15/+25/+40, Potting Bench.
- Settings: no Re-sync button, no Pause study time, KOReader pills, separate Docs and Backup cards, X close icon.
- Default `uiLocale` is `"en"`. `e2e/smoke.spec.ts` expects pt-BR and is intentionally left untouched.
- Zero English text may be visible in Portuguese mode (that IS a bug when found). Enriched exercise variants are EN-only (PT mode drops them).
- Gemini Flash is tried before Flash-Lite. Claude is used for Watch quiz, Essays, Transform, Produce and Docs Sync. AI calls have `max_tokens` caps. Docs Sync uses 6 blocks.
- 9 `/api/ai/*` routes and `/api/backup/email` read `req.json()` before auth (to localize errors). `/api/sync/docs` 502 responses include `lastError`.
- `decodeExternalIdParam` + PUT/DELETE `cards/[external_id]` percent-decoding is a tested contract.
- `shiftReviewsForTripResume` shifts New cards. `koreader:future` unreviewed cards stay excluded while due > now. `weakSpot` stays undefined during Sprint. `isBacklogTrickle:false` + `reps:0` counts as Maintenance.
- `backup.ts` allows `read-vocab-*` with omitted `payload.word`. `futur antérieur` links to `/lessons/defi-3-9`. `localizeLessonRecap` keeps `grammarPoints[].pattern` untranslated.
- `round14-reader-chat-fixes.test.ts` expects `["いく"]`. `saved-for-later.test.ts:361-366` asserts referential equality.
- iOS `appleWebApp.statusBarStyle` is `"default"` (chosen by the user so status icons are readable in light theme).
- No new Supabase DDL migrations are allowed. Fixes must be code-side.

## Code Gotchas

- `src/lib/__tests__/typography-style.test.ts` forbids em dashes, literal semicolons in UI/prompt strings, middle dots and ampersands (even in code comments in scanned files). Use `\x3b` in regexes instead of a literal semicolon.
- React Compiler lint rules: no `Date.now()` during render (use `nowMs` from `useNook()`), no synchronous setState inside effects.
- `usePathname()` must not be used in `NookProvider` (breaks prerender outside Suspense).
- Postgres `timestamptz` strings use `+00:00`, JS uses `Z`. Compare timestamps with `Date.parse`, not string compare.
- TypeScript target is below ES2020.

## Round Log (newest first)

- **Round 64 wave B** (at `35c98e3`): Track 6 `NO_BUGS_FOUND`, now `3 / 3` GRADUATED. Track 4 `NO_BUGS_FOUND` (`1 / 3`). Track 2: `saved-for-later.ts` skip map trimmed by key order at the 120 cap (Postgres jsonb reorders keys, re-skips keep old position), dropping today's skips (now keeps newest by studyDate); `vocab-filter.ts` stripped leading d' so d'ailleurs deduped ailleurs. Track 5: `article-extract.ts` title tail regex was lazy (cut "A - B - Site" at the first dash), host label broken for bbc.co.uk, `<wbr>` became a space, spaced `&mdash;` produced " , ". Tests in `round64b-audit-fixes.test.ts`.
- **Round 64 wave A** (at `11b41bf`): every track had findings. Track 1: `ProductionFeedbackCard.tsx` showed an "Another way" box (and hid feedback) when an ambiguous unplaced slip was the only difference (new `listSlipPlacementVariants` in `minor-slips.ts`). Track 3: `NookProvider.tsx` weekly read/watch cap bypassed by same-day un-mark (cap now counts logged plus awarded ids via `countWeeklyAwardSlotsUsed`), chat weekly cap used createdAt dates while awards use the effective study date (now also counts awarded `chat:` ids). Track 7: `reading-helpers.ts` i-adjective / 少し + 1-kanji noun + が merged (白い猫, 少し頭). Track 8: `mnn-44-v-times-fold-18` この去年, `mnn39-cloze-node` cue said noun, `mnn46-cloze-tokoro` variant cue said これから, `mnn33-vocab-tsutaeru` EN gloss. Tests in `round64-audit-fixes.test.ts`.
- **Round 63 wave B** (at `b31abaa`): Track 6 `NO_BUGS_FOUND` (`2 / 3`). Track 2: `minor-slips.ts` single-kana JP slips marked at every occurrence, and double-space answers made slips unplaceable (regexes now match `\s+`). Track 4: `koreader-enrich.ts` Jisho 403 without a User-Agent, pt.wiktionary syllabified headword and example sentences returned as definitions, stray spaces before punctuation in en.wiktionary output; `kaiwa-storage.ts` MNN L1-9 Kaiwa path not zero-padded like the upload script. Track 5: `article-extract.ts` inline tags turned into spaces (broke JP sentences and FR punctuation, `round47` test expectation corrected), missing named entities, titles cut at the first dash (now only a site-name tail is stripped). Tests in `round63b-audit-fixes.test.ts`.
- **Round 63 wave A** (at `12f704f`): every track had findings. Track 1: `minor-slips.ts` `segmentSentenceWithSlips` marked every occurrence of an ambiguous slip word (a/à, ou/où, la/là), crossing out correct words (now left unmarked so the UI chip fallback shows it). Track 3: re-marking a read/watch on a later day of the week counted twice toward weekly goals (fixed by deduping ids in `garden.ts` `countWeeklyCalendarActivities`). Track 7: `reading-helpers.ts` noun + に + next word merged (に removed from renyou classes), ICU が|い fusion split, i-row ichidan volitional (起きよう) joined. Track 8: 3 PT cue spoilers already removed from EN, PT negative subjonctif passé cue, 2 partir cues mentioning absent context, `defi39-produce-2` sample. Tests in `round63-audit-fixes.test.ts`.
- **Round 62 wave B** (at `bf507a6`): Track 5 and Track 6 `NO_BUGS_FOUND`. Track 2: `minor-slips.ts` reverted context slip dropped when the answer had a double space (key now whitespace-collapsed). Track 4: `koreader-enrich.ts` `parsePtWiktionaryExtract` expected `== Português ==` but the live API returns `= Português =` / `== Substantivo ==`, so the PT fallback never returned definitions (heading levels now relative). Both fixed with tests in `round62b-audit-fixes.test.ts`.
- **Round 62 wave A** (at `f0d45d3`): Track 1 and Track 3 `NO_BUGS_FOUND`. Track 7: `reading-helpers.ts` JP segmentation split renyou stems before に / ながら and ichidan volitional よう (fixed). Track 8: stray comma in `defi28-cloze-y-en`, 5 keigo cloze answerDisplays repeating the `after` ending, unnatural `mnn45-cloze-1` sentence, `mnn42-produce-purpose` placeholder (all fixed).
- **Round 61** (`47b9c58` to `f0d45d3`): Opus re-check of the previously graduated Tracks 2, 4, 5, 6 found 7 bugs (minor-slip trimming, full-width digits in JP cloze, Google Docs tables and soft breaks, daily backup prune keeping 31 days, quadratic article extraction, raw markdown tables in Ask Nook). All fixed. Upstream user commit `a6fe39d` (Kanji Write 3 points) rebased, its `&` comment fixed.
- **Round 60** (`52d9a3a` to `47b9c58`): 18 bugs in Tracks 1, 3, 7, 8 fixed (Speak locked-grade footer, iOS status bar, Portuguese titles detected as French, French hyphen words in chat, pasted citation brackets, 12 curriculum items, Garden pt label).
- **Round 59** (`452b20e` to `52d9a3a`): switched to Claude Opus after Gemini quota ran out. 10 bugs in Tracks 1, 3, 7, 8 fixed.
- **Rounds 1-58** (Gemini Neon): all tracks had reached `3 / 3` at some point except Tracks 3, 7, 8, but Opus re-checks reset every track.
