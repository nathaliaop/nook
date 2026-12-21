# Nook Multi-Track Bug Audit Log

- **Goal:** Audit `nathaliaop/nook` across 8 focused disjoint tracks and fix verified bugs until each individual track comes back with zero verified bugs **3 times in a row** (a track's streak resets to `0 / 3` whenever that track reports a verified bug or any file in that track is edited; once a track reaches `3 / 3` clean, it is graduated and skipped in subsequent rounds).
- **Starting HEAD:** `07ec308` (`main...origin/main`)
- **Current HEAD:** Round 98 commit (`main...origin/main`, **4/8 TRACKS GRADUATED (`3 / 3`): Tracks 4, 5, 6, 8!** Tracks 1, 2, 3, 7 fixed 18 bugs in Round 98 (`0 / 3`); paused before Round 99 while user makes commits)
- **Model history:** Rounds 1-58 Gemini Neon (high); Rounds 59-64 Claude Opus (high); Round 65-75a Gemini Pro (`inherit`); Round 75b-77a active inherited model (`inherit`); Round 77b-84 Claude Opus (high, `inherit`); Round 85+ Gemini Pro (`inherit`) after Claude Opus quota exhaustion. Upstream `1894855..ed79a34` (10 user commits) rebased cleanly under `6ffc030`.
- **Post-graduation rule (user, Round 77b):** Only once ALL 8 tracks reach `3 / 3`, re-audit every graduated track exactly once more with Claude. Any track that reports bugs gets fixed and re-audited until it returns clean a single time. Only then is the goal complete.

## Per-Track Clean Streaks (Target: `3 / 3` each)
| Track | Scope | Streak | Status |
| :--- | :--- | :---: | :--- |
| **Track 4** | Sync, Storage, Backups & DB | `3 / 3` | **GRADUATED** (Clean in Rounds 71a, 72a, 73a; untouched & skipped) |
| **Track 5** | API Routes & Security | `3 / 3` | **GRADUATED** (Clean in Rounds 83, 84, 85; untouched & skipped) |
| **Track 8** | Garden, Orchard, Calendar, Lessons, Settings & Data | `3 / 3` | **GRADUATED** (Clean in Rounds 95, 96, 97; untouched & skipped) |
| **Track 6** | AI Layer, Ask Nook & Audio | `3 / 3` | **GRADUATED** (Clean in Rounds 96, 97, 98; untouched & skipped) |
| **Track 1** | Study UI | `0 / 3` | Fixed 2 bugs in Round 98 (`StudyStream.tsx`) |
| **Track 2** | Study Logic & FSRS | `0 / 3` | Fixed 6 bugs in Round 98 (`furigana.ts`, `formation-drill.ts`) |
| **Track 3** | Provider, Shell & PWA | `0 / 3` | Fixed 3 bugs in Round 98 (`NookProvider.tsx`) |
| **Track 7** | Desk, Readers, Watch, Chat & Essays | `0 / 3` | Fixed 7 bugs in Round 98 (`ChatPracticePanel.tsx`, `reading-helpers.ts`) |

## Audit Tracks
1. **Track 1 (Study UI):** `src/components/study/**`, `src/app/page.tsx`, `src/app/extra-cards/**`, `src/app/weak-spots/**`
2. **Track 2 (Study Logic & FSRS):** `src/lib/{fsrs,defi-lessons,undo,saved-for-later,saved-words,koreader-study,furigana,exercise-variants,formation-drill,minor-slips,nuance-diff,romaji,kanjivg,unit-limits,study-prefs,study-time-pause,typography,vocab-filter}.ts`
3. **Track 3 (Provider, Shell & PWA):** `src/context/NookProvider.tsx`, `src/types/**`, `src/components/ActiveStudyTimeTracker.tsx`, root `src/components/*.tsx` (excluding `AskDrawer.tsx`), `src/app/layout.tsx`, `src/app/globals.css`, `public/sw.js`, `public/manifest*`, `src/app/manifest*`
4. **Track 4 (Sync, Storage, Backups & DB):** `src/lib/supabase/**` (excluding `ai-auth.ts`), `src/lib/storage/**`, `src/lib/{backup,backup-email,vocab-sync,koreader-enrich}.ts`, `src/lib/doc-sync*`, `src/lib/kaiwa*`, `src/lib/audio/kaiwa-storage.ts`, `supabase/migrations/**`
5. **Track 5 (API Routes & Security):** `src/app/api/**`, `src/app/auth/**`, `src/lib/supabase/ai-auth.ts`, `src/lib/article-extract.ts`, `src/lib/youtube-captions.ts`, `next.config.ts`, `vercel.json`
6. **Track 6 (AI Layer, Ask Nook & Audio):** `src/lib/ai/**`, `src/context/AskProvider.tsx`, `src/components/AskDrawer.tsx`, `src/lib/ask-*`, `src/lib/audio/**` (excluding `kaiwa-storage.ts`), `src/lib/grammar-concept-links.ts`, `src/lib/curriculum-context.ts`, `src/hooks/useInputLimitWarning.ts`
7. **Track 7 (Desk, Readers, Watch, Chat & Essays):** `src/components/{desk,essays}/**`, `src/app/{desk,chat,essays}/**`, `src/lib/{chat-word-segments,custom-readings,custom-videos,reading-progress,reading-source,reading-helpers,desk-drafts}.ts`, `src/lib/essay-*.ts`, `src/lib/comprehension-*.ts`
8. **Track 8 (Garden, Orchard, Calendar, Lessons, Settings & Data):** `src/components/{garden,lessons,settings,about}/**`, `src/app/{garden,lessons,settings,about}/**`, `src/lib/{garden,orchard,study-calendar,birthday,language-settings,weak-spots-grouping,lesson-search}.ts`, `src/i18n/**`, `src/data/**`

## Intentional Behaviors, Tested Contracts & Deferred Items
- `DayCompleteCard` has no Open Desk button (`f6ef3db`).
- `AskDrawer` shows all lesson links including self-links to the currently open lesson (`07ec308`).
- `defi35-produce-subjpasse` variant 2 and `openrouter.ts` (`checkFrenchBienArriveMismatch`) flag `arrivés bien` / `arrivés bien avant` as incorrect while accepting `bien arrivés` (`05b460f`).
- `defi36-transform-1` puts `promet` directly in `sourceSentence` without the `using promettre` nudge (`03db3f6`).
- Regular stream locks intraday due checks on finish even with saved-for-later cards remaining (`a806094`), while post-lock reviews stay evaluated against live time.
- Default `uiLocale` is `"en"` (`5cae167`, asserted in `src/lib/__tests__/i18n.test.ts:31-35`). Pre-existing `e2e/smoke.spec.ts` tests 1 & 2 expect `pt-BR` and were left untouched (failed 2/5 on unmodified `0671d00`).
- `decodeExternalIdParam` (`src/lib/vocab-sync.ts:369-376`) and `PUT`/`DELETE` in `src/app/api/cards/[external_id]/route.ts:29-36,233-240`: explicitly tested contract in `src/lib/__tests__/vocab-sync.test.ts:288-294,472-496` (tests call route handler directly with `%3A`-encoded param).
- `shiftReviewsForTripResume` (`src/lib/fsrs.ts`): shifts `State.New` due dates (`src/lib/__tests__/fsrs.test.ts:186-199`).
- `koreader:future` unreviewed cards remain excluded when `due > nowMs` (`src/lib/__tests__/koreader-study.test.ts:119-154`).
- `weakSpot` remains `undefined` during Sprint in `gradeBinaryReview` (`src/lib/__tests__/fsrs.test.ts:218,298-318`).
- `futur antérieur` -> `/lessons/defi-3-9` kept because `src/data/seed-defi-exercises-2.ts` holds `futur antérieur` exercises under `defi-3-9`.
- Atomic `essay_credits` deduction RPC deferred (would require a new Supabase DDL migration applied manually against live prod).
- Persisting effective `study_date` on `compositions` and `garden_blooms` deferred (neither table has a `study_date` column in `supabase/migrations/`; requires DDL migration).
- The 9 `/api/ai/*` routes and `/api/backup/email` still call `req.json()` before auth solely to read `uiLocale` for localized 401/403 messages via `extractUiLocale`.
- `backup.ts` allows `read-vocab-*` entries with omitted `payload.word` (`payload: {}`) because `src/lib/__tests__/backup.test.ts:316` asserts it (non-string `payload.word` is rejected; `upsertReaderVocabBatch` still requires string `payload.word`).
- `fsrs.ts` `buildStudyQueue` / `computeCardLifecycleStats` keep `isBacklogTrickle: false` + `reps: 0` without `customOverrides` treated as reviewed Maintenance because `src/lib/__tests__/fsrs.test.ts:516-539,582-605,1133-1157` assert that fixture shape.

---

## Round 1 — Base `07ec308` → `a584ac7` (Clean streak: `0 / 3`)
All 8 tracks audited; verified bugs fixed across 4 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch 1 — `53753f5`** (`fix(sync,api): harden SSRF, offline replay, backups, and cloud merges`, 37 files changed, +1804/-510)
   - Tracks 4 & 5 (+ shared storage/sync/PWA): SSRF protection, offline replay, backups, and cloud merge fixes.
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (55 passed files, 382 passed tests).
2. **Batch 2 — `163e7bb`** (`fix(study,provider): harden undo, offline queue, sync-down, and scheduling`, 15 files changed, +1794/-517)
   - Tracks 1, 2 & 3: undo, offline queue, sync-down, study stream lock/eval, scheduling, furigana, SpeakCard, KanjiCanvas, plus `src/lib/__tests__/batch2-study-fixes.test.ts` (9 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (56 passed files, 391 passed tests).
3. **Batch 3 — `5431cfc`** (`fix(ai,ask,audio,desk): harden OpenRouter parsing, recording, drafts, and Desk flows`, 18 files changed, +1525/-416)
   - Tracks 6 & 7: OpenRouter `readOpenRouterJson` / `parseAiJsonOrThrow` / `after()` usage scheduling / tool-calling model reuse & auth/credit stops / `generateWatchVideoQuiz` `correctIndex` remapping; `AskProvider` & `AskDrawer` concurrency/recording/IME/quote guards; `tts.ts` stale utterance guards, `recorder.ts` early `onerror` & timer cleanup, `cached-audio.ts` code-4-only blacklisting & teardown; `desk-drafts.ts` & `curriculum-context.ts` API-limit clamping & tail retention; `custom-readings.ts` & `custom-videos.ts` `correctIndex` remapping & `optionsPt` alignment; `ChatTabPanel`, `EssaysPanel`, `ReadShelfPanel`, `WatchShelfPanel`, `WatchVideoView`, `GradedReaderView`, `ChatPracticePanel` URL sync, abort, concurrency, clamping, atomic commit, and timer fixes; plus `src/lib/__tests__/batch3-ai-audio-desk.test.ts` (8 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (57 passed files, 399 passed tests).
4. **Batch 4 — `a584ac7`** (`fix(garden,settings,lessons): harden orchard merges, calendar dates, backups, and prototype lookups`, 14 files changed, +627/-144)
   - Track 8: `orchard.ts` timestamp validation & harvest-first merge preventing unharvested progress wipes; `garden.ts` `leaf -> leaves` pluralization, legacy undefined `secondaryStage` seeded from `stage`, cross-year `formatGrowWindow` years, NaN-safe `studyDateForTimestamp` weekly chat/essay helpers; `study-calendar.ts` drop sub-half-second durations rounding to 0, recompute stale day `languages` on activity removal, `studyDateForTimestamp` for blooms/compositions/mastery; `GardenRhythmCard` shared weekly helpers; `StudyCalendarView` & `StudyCalendarIcons` min year 2000 bound, non-current period labels, study-time-only day copy; `settings/page.tsx` user-scoped daily backups, account-switch state clearing, partial manual backup omission disclosure, download guard, cloud snapshot race protection, safe JSON parse on docs sync; `KoreaderSettingsCard` abort backfill on disable, stalled backfill error, keyboard/touch combobox blur & click; `Object.hasOwn` guards in `lesson-recaps.ts`, `localize.ts`, `jp-counters.ts`, `study-calendar.ts`, `lessons/[unitId]/page.tsx`; `lessons/[unitId]/page.tsx` `kana` book name, unknown-unit guards, `particleTypingHint` support in `FormationQuickDrill`; `LessonPracticeDeck` ID-derived deck order and `answerLimitWarning` clear on card change; plus `src/lib/__tests__/batch4-garden-settings-lessons.test.ts` (7 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (58 passed files, 406 passed tests).

---

## Round 2 — Base `a584ac7` → `c905909` (Clean streak: `0 / 3`)
Raw finding counts across 8 tracks (before cross-track deduplication):
- Track 1 (Study UI): 12 (5M, 7L)
- Track 2 (Study Logic): 9 (4M, 5L)
- Track 3 (Provider/Shell/PWA): 7 (1C, 1H, 3M, 2L) + 1 minor
- Track 4 (Sync/DB): 12 (2H, 6M, 4L) + 1 minor
- Track 5 (API/Security): 8 (1M, 7L)
- Track 6 (AI/Ask/Audio): 9 (1H, 4M, 4L) + 1 minor
- Track 7 (Desk/Readers/Watch/Chat/Essays): 15 (1C, 2H, 9M, 3L)
- Track 8 (Garden/Orchard/Calendar/Lessons/Settings/Data): 13 (1H, 6M, 6L)

Verified bugs fixed across 3 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch A — `8e60957`** (`fix(desk,ai,ask,audio): fix voice chat drop, reader long-press, Ask switch leak, and romaji stack overflow`, 18 files changed, +961/-330)
   - `ChatPracticePanel`, `GradedReaderView`, `EssaysPanel`, `ReadShelfPanel`, `WatchShelfPanel`, `AskProvider`, `romaji.ts` (512-char chunking avoiding `wanakana@5.3.1` stack overflow), `desk-drafts.ts`, `reading-progress.ts`, `custom-readings.ts`, `custom-videos.ts`, `reading-helpers.ts`, `article-extract.ts` (IPv6 check order + `Object.hasOwn`), `furigana.ts` (`真っ白` + malformed `kanaForLearnedKanji`), `openrouter.ts` (`input_audio` HTTP 400 retry without `response_format`), `recorder.ts`, `speech.ts` (`œ`/`æ` folding), plus `src/lib/__tests__/round2-desk-ai-audio-fixes.test.ts` (9 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (59 passed files, 415 passed tests).
2. **Batch B — `b5c84ce`** (`fix(sync,provider,api): harden account switching, backups, offline drain, and API guards`, 19 files changed, +1541/-369)
   - `NookProvider.tsx`, `sync.ts`, `backup.ts`, `daily-backups.ts`, `offline-queue.ts`, `public/sw.js`, `ActiveStudyTimeTracker.tsx`, `TopNav.tsx`, `vocab-sync.ts`, `doc-sync-runner.ts`, `settings/page.tsx`, `/api/read/extract`, `/api/sync/docs`, `/api/ai/grade-essay`, `/api/sync/offline-replay`, `Cache-Control: no-store` on `/api/cards`, `/api/cron/daily-backup`, `/api/cron/sync-docs`; plus `src/lib/__tests__/round2-sync-provider-api-fixes.test.ts` (10 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (60 passed files, 425 passed tests).
3. **Batch C — `c905909`** (`fix(study,garden,lessons): fix card lifecycle, scheduling, orchard skew, and prototype lookups`, 22 files changed, +773/-155)
   - `StudyStream.tsx`, `SpeakCard.tsx`, `KanjiCanvas.tsx`, `extra-cards/page.tsx`, `study-time-pause.ts`, `saved-for-later.ts`, `fsrs.ts`, `koreader-study.ts`, `saved-words.ts`, `defi-lessons.ts`, `formation-drill.ts`, `kanjivg.ts`, `KoreaderSettingsCard.tsx`, `orchard.ts`, `garden.ts`, `pt-garden.ts`, `study-calendar.ts`, `StudyCalendarView.tsx`, `LessonPracticeDeck.tsx`, `lessons/[unitId]/page.tsx`, `jp-counters.ts`; plus `src/lib/__tests__/round2-study-garden-fixes.test.ts` (11 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (61 passed files, 436 passed tests).

---

## Round 3 — Base `c905909` → `307d22f` (Clean streak: `0 / 3`)
Raw finding counts across 8 tracks (before deduplication & excluding tested `decodeExternalIdParam` contract):
- Track 1 (Study UI): 6 (5M, 1L)
- Track 2 (Study Logic): 7 (1H, 4M, 2L; #7 overlaps Track 1 #5)
- Track 3 (Provider/Shell/PWA): 9 (2H, 6M, 1L)
- Track 4 (Sync/DB): 7 (3H, 3M, 1L)
- Track 5 (API/Security): 3 (1M, 2L; #2 `decodeExternalIdParam` preserved as tested contract)
- Track 6 (AI/Ask/Audio): 1 (1L)
- Track 7 (Desk/Readers/Watch/Chat/Essays): 4 (2H, 2L)
- Track 8 (Garden/Orchard/Calendar/Lessons/Settings/Data): 7 (3M, 4L)

Verified bugs fixed across 2 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch A — `92c401d`** (`fix(sync,provider,api): harden bootstrap resume, offline fallback, account switches, and timestamps`, 12 files changed, +1210/-280)
   - `article-extract.ts` (remove overly broad `fc`/`fd`/`fe[89ab]` host regexes blocking public domains, add `asciiLower` preventing UTF-16 offset drift on `\u0130`); `vocab-sync.ts` & `backup.ts` (enforce Postgres `timestamptz` bounds: reject year `0000` and tz offset `> 15:59`, normalize hour-only/compact offsets for V8 `Date.parse`, validate `exportedAt` strictly, preserve KOReader `context` with rich fields even without `sentence`); `offline-queue.ts` (runtime `memoryQueue` fallback when IndexedDB fails/blocks without infinite replay loops); `public/sw.js` (chunk offline replay batches to `<= 200` items and `<= 1 MB` serialized JSON); `undo.ts` (`shouldClearRepUndoAfterSync` order-insensitive structural check immune to Postgres `jsonb` key order and `timestamptz` formatting); `sync.ts` (complete interrupted `isPartialBootstrap` with merged `dailyEffort`/blooms/compositions, resumable `firstReadingMigration` uploading custom stories/videos/reader vocab before `user_reading_progress` without swallowing errors, skip `setDailyGoalReached`/`removeActivityId` on `alreadyReverted` calendar undo replay); `ActiveStudyTimeTracker.tsx` & `TopNav.tsx` (per-user study time buffer + `expectedUserId` drop guard, clear `lastLessonPath` on account switch); `NookProvider.tsx` (`signOutCloud` wipes state before sign-out await & restores `aiStatusLoaded`, strip `askLogs` from queued `upsert_settings`, `userId`-filtered queued readings, `restoringBackupRef`/`restoreEpochRef` guarding `backupExtras` & `/api/cards` during restore, `Object.hasOwn` in `recordRep`/`editItem`); `AskProvider.tsx` (`loadOlderLogs` fallback when all loaded unstarred logs were starred/deleted); plus `src/lib/__tests__/round3-sync-provider-api-fixes.test.ts` (9 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (62 passed files, 445 passed tests).
2. **Batch B — `307d22f`** (`fix(study,desk,settings,lessons): harden romaji, FSRS hydration, Desk scoping, and practice flows`, 24 files changed, +845/-231)
   - `romaji.ts` (unified chunker keeping `IMEMode: imeMode`, hard-reset cuts, and even consonant/`n`-run parity from run start); `fsrs.ts` (harden `hydrateCard` for invalid `state`, non-positive `stability`, `NaN`/out-of-range `difficulty`, and bad counters); `saved-words.ts` (prefer `context.native_definition` for FR KOReader cards); `saved-for-later.ts` (`applyStudyStreamLock` sanitizes upfront while preserving reference identity for already-clean locks); `formation-drill.ts` (choonpu-preserving check inside `JP_PARTICLE_TYPING_TRAPS`); `NookProvider.tsx` & `StudyStream.tsx` (`deletingLastCardBackfills` prevents premature stream lock on deleting a capped new card, disable/ignore blank Check submissions, require boolean `data.passed` in AI eval, `Object.hasOwn` on drafts/`reviewStates`); `SpeakCard.tsx` (reset `transcript`/`result`/`errorMsg`/`lastAudioBase64` on target change, require boolean `data.passed` and non-null object); `KanjiCanvas.tsx` (`Object.hasOwn` on `KANJI_GEOMETRIES`); `weak-spots/page.tsx` (clear drill on account switch, filter against live `allItems`, wire `snoozeSpeakOneHour`); `lessons/[unitId]/page.tsx` & `LessonPracticeDeck.tsx` (filter `"speak"` when `!canSpeak`, wire `onCantSpeakNow`); `DeskWorkspace.tsx`, `EssaysPanel.tsx`, `ChatTabPanel.tsx`, `ChatPracticePanel.tsx`, `ReadShelfPanel.tsx`, `WatchShelfPanel.tsx` & `NookProvider.tsx` (account-keyed Desk panels, `AbortController` + `mountedRef` + `expectedUserId` guards across essay/chat/reading/video saves and drafts, `Object.hasOwn` on Watch quiz maps); `GradedReaderView.tsx` (`setAudioEngine("tts")` on `handleFinish`); `settings/page.tsx` (reset busy flags on account switch, request-ID guards on download/email backup, unified `restoreSelectionReqIdRef` across local/cloud/file/Cancel); `GardenCardStats.tsx` (`Object.hasOwn` lookups); `essay-prompts.ts` (`en + gérondif` -> `defi-2-8`) & `defi-lessons.ts` (token-weighted keyword fallback so `pronoms indéfinis` -> `Les indéfinis`); plus `src/lib/__tests__/round3-study-desk-garden-fixes.test.ts` (6 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (63 passed files, 451 passed tests).

---

## Round 4 — Base `307d22f` → `f7a70b8` (Clean streak: `0 / 3`)
Verified genuine bugs found across all 8 tracks (38 reported + 2 bonus edge cases caught during verification):
- Track 1 (Study UI): 7 (cross-account reset & `kaiwaAudio` leak in `StudyStream`, Undo from Saved mode stuck in `savedMode`, `WeakSpotsPage` `langFilter` switch & live items, deleting last unseen saved card backfill guard, `ExtraCardsPage` account switch reset, `DayCompleteCard` malformed `fromStage` & reactive seed picker, `SpeakCard` `micUnsupported` reset)
- Track 2 (Study Logic): 7 (`hydrateCard` FSRS v6 `sMin = 0.001` & joint zero-memory pair, backward clock skew `delta_t < 0` clamp in `gradeBinaryReview`, `safeToKana` trie/sentinel equivalence & `safeToRomaji` carry equivalence, `checkClozeAnswer` `toHiragana` stack overflow + bonus $O(n^2)$ chunking fix, `shouldClearRepUndoAfterSync` orchard/unit/Défi/stream-lock coverage, `furigana.ts` `Object.hasOwn`)
- Track 3 (Provider/Shell/PWA): 6 (`signOutCloud` `signingOutRef` & backup cleanup regression via `signOutSeqRef` + `onAuthStateChange` guard, skip `/api/ai/status` while signed out/signing out, reset `hasLocalCache` & `cloudSyncReady` on account switch/sign-in + `authEpoch` sync guard + daily backup gate, `/api/cards` post-restore refetch via `restoreCompletedVersion`, `recordRep`/`isUnseenMaintenanceItem`/`seedInactiveWeakSpotsForMaintenance` `Object.hasOwn`, `dismissDayCompleteAndPlant` single-language harvest scoping)
- Track 4 (Sync/DB): 4 (`isPartialBootstrap` epoch-ms timestamp deduplication + bonus `hasCloudAccountData` blooms/compositions/effort check, `offline-queue.ts` `idbKnownIds` propagation on `openDb`/delete failures, `backup.ts`/`ask-logs.ts` Postgres `timestamptz` year bounds on `askLogs`, `daily-backups.ts` same-day preservation of `docSyncCursors` and `koreaderCards`)
- Track 5 (API/Security): 3 (`article-extract.ts` self-closing non-content tags & removal of leftover IPv4/IPv6 prefix regexes in `BLOCKED_HOST_PATTERNS`, `/api/read/extract` preserving all pinned DNS records for Node 22 Happy Eyeballs failover)
- Track 6 (AI/Ask/Audio): 3 (`AskProvider` cross-device delete resurrection via per-user synced marker, `AskProvider` `openForPath` reset on account switch/sign-out, `AskDrawer` History & "Load older chats" visibility when `hasMoreOlderLogs` is true)
- Track 7 (Desk/Readers/Watch/Chat/Essays): 5 (`WatchShelfPanel.triggerBackgroundQuiz` `expectedUserId` guard, `ChatPracticePanel` persist-before-adopt effect order & microtask timestamp re-check, `EssaysPanel` `saveEssayDraft`/`saveComposition` boolean check before localStorage write, `chat-word-segments.ts` ruby-preserving `Intl.Segmenter` JP word segmentation, `essay-annotations.ts` abbreviation lookbehind fix)
- Track 8 (Garden/Orchard/Calendar/Lessons/Settings/Data): 3 (`LessonPracticeDeck` index/completion reconciliation via `completedKeptCount`, `settings/page.tsx` split download vs restore-selection loading states, `settings/page.tsx` clearing stale `pendingRestore` & invalidating selection requests on confirm)

Verified fixes across 3 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch A — `5000cbb`** (`fix(provider,sync,api): harden sign-out, account sync readiness, backups, and article extraction`, 9 files changed, +790/-132)
   - `NookProvider.tsx`, `sync.ts`, `offline-queue.ts`, `backup.ts`, `ask-logs.ts`, `daily-backups.ts`, `article-extract.ts`, `/api/read/extract/route.ts`, plus `src/lib/__tests__/round4-sync-storage-api-fixes.test.ts` (6 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (64 passed files, 457 passed tests).
2. **Batch B — `a7f9075`** (`fix(study,lessons,settings): harden FSRS bounds, romaji chunking, deck reconciliation, and backup UI`, 14 files changed, +811/-120)
   - `fsrs.ts`, `romaji.ts`, `formation-drill.ts`, `undo.ts`, `furigana.ts`, `NookProvider.tsx`, `StudyStream.tsx`, `weak-spots/page.tsx`, `extra-cards/page.tsx`, `DayCompleteCard.tsx`, `SpeakCard.tsx`, `LessonPracticeDeck.tsx`, `settings/page.tsx`, plus `src/lib/__tests__/round4-study-lessons-settings-fixes.test.ts` (7 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (65 passed files, 464 passed tests).
3. **Batch C — `f7a70b8`** (`fix(ask,desk,chat,essays): harden Ask delete sync, Desk drafts, and JP chat segmentation`, 9 files changed, +367/-158)
   - `src/lib/chat-word-segments.ts`, `AskProvider.tsx`, `AskDrawer.tsx`, `WatchShelfPanel.tsx`, `ChatPracticePanel.tsx`, `EssaysPanel.tsx`, `essay-annotations.ts`, `NookProvider.tsx`, plus `src/lib/__tests__/round4-ask-desk-chat-essays-fixes.test.ts` (5 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (66 passed files, 469 passed tests).

---

## Round 5 — Base `f7a70b8` → `4ace4d6` (Clean streak: `0 / 3`)
Verified genuine bugs found across all 8 tracks (23 total — all fixed and verified):
- Track 1 (Study UI): 5 (grace-window `00:00–03:59` Undo of final Delete/Skip ordering & raw `skippedStudyCards` lookup; grace-window `markDailyQueueComplete` double-fire into `calendarToday`; `handleGrade(true)` premature stream lock when new-card backfill exists; synchronous `evalAbortRef` abort in `resetLocalCard` + `useLayoutEffect` + controller identity checks; caught-up `todayPlantGrowths.fromStage` validation/clamping + hydration sanitization)
- Track 2 (Study Logic): 2 (`safeToRomaji` fallback cut splitting yōon digraphs after long carry runs; `safeToRomaji` re-attaching `ッ`/`ン` carry across intervening `・`/`ヵ`/`ヶ` before `ー`)
- Track 3 (Provider/Shell/PWA): 4 (`/api/ai/status` effect missing `if (!hydrated) return;` guard wiping signed-in cache on mount + `setAiStatusLoaded(false)` on `isNewSessionUser`; post-restore `koreaderEnabled === false` clearing `koreaderCardsLoadedForUserRef` via `prevKoreaderEnabledRef` transition guard; `restoreBackupState` reconciling `dailyNewCards`, `dailyPlantGrowthRecord`, `weeklyAwardedRef`, and `nook_pinned_study_cards_v1`; `saveAskLogs` pruning `cloudAllAskLogsRef` on delete/edit/authoritative sync)
- Track 4 (Sync/DB): 5 (`removeOfflineMutation` keeping dual-resident row in `memoryQueue` when IDB open/delete fails; `hasCloudAccountData` including `readingProgressOutcome.row` and `customReadingsOutcome.rows`; fresh cloud bootstrap preserving local `read-vocab-*` items alongside `extraItemsFromDocs`; `fetchCloudBackupPayload` emitting empty `readingProgress` when table available with no row & expanding `hasCloudData` to all fetched tables; `backup.ts` canonical ISO timestamp normalization for Postgres-formatted `askLogs` timestamps)
- Track 5 (API/Security): 1 (`article-extract.ts` linear $O(N)$ `findOpeningTagEnd` quote fallback + `break` on `openEnd < 0` eliminating quadratic CPU exhaustion)
- Track 6 (AI/Ask/Audio): 2 (`AskProvider` awaiting `upsertAskLogsBatch` before latching `skipInitialBackfillRef`/`markAskLogsSyncedForUser`; `tts.ts` clearing `pendingSpeakCleanup` before invoking it and removing stale `options?.onEnd?.()` on deferred cancellation)
- Track 7 (Desk/Readers/Watch/Chat/Essays): 2 (`ChatPracticePanel.applyChatDraft` clamping `shouldWrapUp` to `clampedTurns >= MAX_TURNS`; `addCustomReading`/`addCustomVideo` returning `boolean` so `WatchShelfPanel` and `ReadShelfPanel` bail before URL navigation or quiz dispatch on account mismatch)
- Track 8 (Garden/Orchard/Calendar/Lessons/Settings/Data): 2 (`LessonPracticeDeck` synchronous `effectiveIndex`/`effectiveCompleted` derivation + monotonic `entryKey` keys preventing transient card shifts, eval aborts, and remounts when earlier items disappear; `/garden` Orchard specimen modal tracking live `selectedOrchardSpeciesId` and closing on `Escape`)

Verified fixes across 2 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch A — `d437179`** (`fix(sync,provider,ask,audio,desk): harden bootstrap, backups, TTS cancel, and account guards`, 11 files changed, +697/-67)
   - `article-extract.ts`, `offline-queue.ts`, `sync.ts`, `backup.ts`, `AskProvider.tsx`, `tts.ts`, `ChatPracticePanel.tsx`, `WatchShelfPanel.tsx`, `ReadShelfPanel.tsx`, `NookProvider.tsx`, plus `src/lib/__tests__/round5-sync-api-ask-tts-fixes.test.ts` (7 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (67 passed files, 476 passed tests).
2. **Batch B — `4ace4d6`** (`fix(study,romaji,lessons,garden): harden grace-window undo, backfill guards, romaji cuts, deck keys, and orchard modal`, 6 files changed, +414/-106)
   - `romaji.ts`, `NookProvider.tsx`, `StudyStream.tsx`, `LessonPracticeDeck.tsx`, `src/app/garden/page.tsx`, plus `src/lib/__tests__/round5-study-romaji-lessons-garden-fixes.test.ts` (5 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (68 passed files, 481 passed tests).

---

## Round 6 — Base `4ace4d6` → `8a4d493` (Clean streak: `0 / 3`)
Verified genuine bugs found across 7 of 8 tracks (23 total; Track 5 API/Security returned 0 bugs; +1 bonus PT-mode `Stories` subtitle fix in `saved-words.ts`):
- Track 1 (Study UI): 2 (`StudyStream.tsx` `handleSkipCurrent`/`handleDeleteCurrent` `willTriggerDayComplete` missing `hasUnlockedUnits && !yesterdayCompletedInGrace` guard; `StudyStream.tsx` + `NookProvider.tsx` shared Reader+KOReader reading-quota backfill awareness for `otherLanguageQueue` and `"ALL"` lock scope)
- Track 2 (Study Logic): 4 (`romaji.ts` `safeToRomaji` sokuon + `ん`/`ン` carry across chunk boundaries; `furigana.ts` `isPlainWordMastered` hiding furigana on mastered bare nouns matched via particle-anchored `SENTENCE_FURIGANA_ENTRIES` while excluding derived verb stems; `minor-slips.ts` `resolveClozeAccentTypedWord` skipping earlier accented occurrences to return the slipped occurrence and scanning apostrophes left-to-right for elided words with internal apostrophes)
- Track 3 (Provider/Shell/PWA): 4 (`NookProvider.tsx` `restoreBackupState` reconciling all 6 Desk essay/chat draft `localStorage` keys; `mergeSyncedDocItems` invalidating and refreshing `cloudDocSyncCursorsRef`; `dismissDayCompleteAndPlant` pruning only harvested languages from `dailyPlantGrowthRef`; `deletedAskLogIdsRef` + session-created Ask log tracking preventing `backupExtras` resurrection or loss)
- Track 4 (Sync/DB): 3 (`sync.ts` partial bootstrap merging local reading progress/custom readings/videos/reader vocab even when `user_reading_progress` row exists; preserving local `read-vocab-*` items on pre-0012 DBs lacking `user_custom_readings`; `fetchCloudBackupPayload` including active `koreader_cards` in initial `Promise.all` and `hasCloudData`)
- Track 5 (API/Security): 0 bugs found
- Track 6 (AI/Ask/Audio): 2 (`AskProvider.tsx` removing premature backfill-skip latch from `commitAskLogs` and advancing `lastAskLogsSyncMsRef` only on success; resetting older-log pagination state when `state.settings.askLogs` is replaced externally by backup restore)
- Track 7 (Desk/Readers/Watch/Chat/Essays): 3 (`ChatPracticePanel.tsx` calling `onSaveCompletedChat` before clearing draft / showing recap and bailing on `false`; bounding `userTurnCount` and `shouldWrapUp` in `desk-drafts.ts` and `ChatPracticePanel.tsx` against actual user messages; `ReadShelfPanel.tsx` preserving `translatedPreview` when article re-extraction fails)
- Track 8 (Garden/Orchard/Calendar/Lessons/Settings/Data): 5 (+1 bonus) (`LessonPracticeDeck.tsx` render-phase synchronous UI reset via `uiEntryKey` eliminating 1-frame stale answer flash and vocab autoplay suppression; `study-calendar.ts` excluding `kana` track units from `kanji` mastery totals; `garden.ts` + `GardenModals.tsx` + `ActiveBloomModal.tsx` + `WeeklyBoostModal.tsx` + `layout.tsx` coordinating Garden Full Bloom, Orchard Harvest, and Weekly Boost modals synchronously with stale-boost auto-dismissal; `garden/page.tsx` localizing `Mastered <lesson>` bloom reasons in PT; `localize.ts` PT-BR overlay for bundled `read-vocab-jp-1796900001000-hanamizu` plus `saved-words.ts` localizing `Stories` subtitle to `Histórias` in PT mode)

Verified fixes across 2 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch A — `dcc0751`** (`fix(sync,provider,ask,desk): harden partial bootstrap, backup sync, drafts, and chat guards`, 8 files changed, +641/-105)
   - `sync.ts`, `AskProvider.tsx`, `NookProvider.tsx`, `desk-drafts.ts`, `ChatPracticePanel.tsx`, `ReadShelfPanel.tsx`, `round2-desk-ai-audio-fixes.test.ts`, plus `src/lib/__tests__/round6-sync-provider-desk-fixes.test.ts` (4 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (69 passed files, 485 passed tests).
2. **Batch B — `8a4d493`** (`fix(study,romaji,furigana,garden,i18n): harden backfill lock, chunking, modals, and PT overlays`, 15 files changed, +734/-81)
   - `romaji.ts`, `furigana.ts`, `minor-slips.ts`, `study-calendar.ts`, `garden.ts`, `GardenModals.tsx`, `ActiveBloomModal.tsx`, `WeeklyBoostModal.tsx`, `layout.tsx`, `garden/page.tsx`, `LessonPracticeDeck.tsx`, `StudyStream.tsx`, `localize.ts`, `saved-words.ts`, plus `src/lib/__tests__/round6-study-romaji-lessons-garden-fixes.test.ts` (6 tests).
   - Checks: `pnpm typecheck && pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (70 passed files, 491 passed tests).

---

## Round 7 — Base `8a4d493` → `23866e6` (Clean streak: `0 / 3`)
Verified genuine bugs found across all 8 tracks (27 deduplicated total — all fixed and verified):
- Core subsystems already clean in Round 7: `fsrs.ts`, `romaji.ts`, `undo.ts`, `saved-for-later.ts`, `defi-lessons.ts`, `koreader-study.ts`, `kanjivg.ts`, `garden.ts`, `orchard.ts`, `study-calendar.ts`, `openrouter.ts`, `tts.ts`, `cached-audio.ts`, `offline-queue.ts`, `backup.ts`, `vocab-sync.ts`, `article-extract.ts`, SSRF/security, `public/sw.js`, `ActiveStudyTimeTracker`, `TopNav`, `DeskWorkspace`, `DayCompleteCard`, `KanjiCanvas`, `ListenCard`, `LessonPracticeDeck`.
- Track 1 (Study UI): 3 (`StudyStream.tsx` `{ preserveRepUndo: true }` on legacy skip migration + localizing `"Stories"` badge to `"Histórias"` in PT; `SpeakCard.tsx` localizing voice/mic/network errors in PT; `extra-cards/page.tsx` replacing `"no Desk"` with `"na Mesa"` in PT)
- Track 2 (Study Logic): 5 (`furigana.ts` optional bracket forms `[お]酒`, parenthetical kanji alternatives `トイレ（お手洗い）`, splitting `・`/`、` paired vocab in `registerMasteredWord`, hiding furigana on mastered compound cards in `segmentWordWithReading`; `minor-slips.ts` `resolveClozeAccentTypedWord` handling curly/backtick apostrophes, apostrophe spacing, and double spaces; `formation-drill.ts` `checkClozeAnswer` returning matched multi-answer `acceptedAnswer` for French Cloze accent hints; `saved-words.ts` localizing built-in English class notes `sourceRef` strings in PT)
- Track 3 (Provider/Shell/PWA): 6 (`NookProvider.tsx` `syncDownForUser` bounded retry loop on concurrent `localMutationEpochRef` bump + authoritative `dailyNewCards` sync; `restoreFailedRef` guard & unlock on restore catch; `buildOtherQueue` `!state.settings.showAllLang` guard; `recordRep` `isRight && !isKoreader` effort/garden guard; `koreaderCards` reconnect retry on `syncStatus`; clearing rep undo on `saveForLater`/`removeFromSavedForLater`/`mutateSkippedStudyCards`)
- Track 4 (Sync/DB): 2 (`sync.ts` cross-account global PK collision detection + UUID re-minting for `garden_blooms` and `compositions` in `bootstrapNewCloudUser` and `syncRestoredBackupToCloud` with local ID remapping; `doc-sync-runner.ts` localizing Google Docs sync errors and summary strings in PT)
- Track 5 (API/Security): 4 (`/api/read/extract`, `/api/read/lookup-word`, `/api/ai/credits`, `/api/sync/docs` localizing auth/rate-limit/validation/upstream error responses in PT)
- Track 6 (AI/Ask/Audio): 4 (`AskProvider.tsx` clearing in-memory threads/activeLogIds on external `localAskLogs` replacement + using opened History log origin/language/context for follow-ups/retries; `AskDrawer.tsx` clearing `micError` on New chat/History/quick prompts + localizing `"Chat"` badge and mic errors in PT; `credits.ts` + `AiCreditsCard.tsx` localizing OpenRouter credit lookup failures in PT; `recorder.ts` `localizeClientError` + `curriculum-context.ts` localizing JP fallback essay nudges and dynamic Chat grammar focus labels in PT)
- Track 7 (Desk/Readers/Watch/Chat/Essays): 4 (`ChatPracticePanel.tsx` synchronous `autoPlayVoiceRef.current = next` before `stopChatVoice()` + `localizeClientError`; `essay-annotations.ts`/`GradingFeedback.tsx`/`AnnotatedEssayText.tsx` handling legacy archived corrections lacking `category`; `custom-readings.ts` + `ReadShelfPanel.tsx` + `GradedReaderView.tsx` localizing default pasted/custom subtitles and client errors in PT; `EssaysPanel.tsx` `localizeClientError`)
- Track 8 (Garden/Orchard/Calendar/Lessons/Settings/Data): 4 (`localize.ts` stripping untranslated `variants` on `cloze`/`nuance`/`transform`/`produce` in PT mode; `pt-items-defi.ts` French transform placeholders; `settings/page.tsx` extending `localizeSyncError` and passing `uiLocale` to `/api/sync/docs`; lazy-loaded `pt-recap-formations.ts` + `lesson-recaps.ts` `sourceLabel` + `lessons/[unitId]/page.tsx` localizing all Lesson Recap formation guides, quick drills, irregular notes, and prerequisite chips in PT while preserving Défi sub-lesson routing)

Verified fixes across 4 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch A — `134eda0`** (`fix(sync,provider,ask,desk): harden pull retry, PK remapping, undo, Ask history, and legacy essays`, 10 files changed, +746/-214)
   - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (71 passed files, 495 passed tests).
2. **Batch B — `577147f`** (`fix(study): harden furigana paired/bracketed mastery and French Cloze accent slips`, 4 files changed, +381/-70)
   - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (72 passed files, 500 passed tests).
3. **Batch C1 — `b7ee33f`** (`fix(i18n,api,desk,study): eliminate remaining English leaks in Portuguese mode`, 23 files changed, +727/-170)
   - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (73 passed files, 506 passed tests).
4. **Batch C2 — `23866e6`** (`fix(i18n,lessons): localize lesson recap formation guides, quick drills, and prerequisite chips in PT`, 5 files changed, +880/-15)
   - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 8 warnings); `pnpm test` exit 0 (74 passed files, 509 passed tests).

---

## Round 8 — Base `23866e6` → `2b64785` (Clean streak: `0 / 3`)
Note: Before pushing Batch A, 13 external upstream commits (`308db7c..06cced3`) landed on `origin/main` (lessons search, Défi titles/curated vocab, 4-state `vocab_prep`, KanjiCanvas guided mode grading, bare French verb drills, semicolon-to-comma card normalization, FR/JP KOReader plant counting, dead `priorityLessonId` removal, grammar-pattern vocab filtering); Batch A was rebased cleanly onto `06cced3` and verified.

Verified genuine bugs found across all 8 tracks (20 deduplicated + 1 bonus PT network error — all fixed and verified):
- Tracks already clean in Round 8: **Track 5 (API/Security — 0 bugs)** and **Track 7 (Desk/Readers/Watch/Chat/Essays — 0 bugs)**.
- Track 1 (Study UI): 4 (`StudyStream.tsx` excluding unreachable non-core KOReader saved cards from `otherLangHasPending` when `!showAllLang`, guarding global `keydown` for `<audio>`/`<video>` focus, clearing Skip/Delete/Saved undo banners in `handleCantSpeakNow`/`handleCantListenNow`; `ProductionFeedbackCard.tsx` + `StudyStream.tsx` + `LessonPracticeDeck.tsx` showing exact `evalResult.accentHint` inline span extraction on failed Cloze accent slips instead of dumping full multi-answer strings)
- Track 2 (Study Logic): 5 (`furigana.ts` preserving `、` / `／` / `・` readings in `segmentWordWithReading` fallback, stripping matching leading bracket kana when `rawReading` omits brackets + trailing sentence punctuation normalization, splitting `"A と B"` paired cards during mastery registration and display, registering all slash-separated alternate readings for single words like `毎月`, restricting polite `〜します` noun registration to 2+ kanji compounds so 1-kanji godan `-su` verbs like `話します` register verb stems instead of bogus standalone noun readings; `saved-words.ts` localizing Google Docs `docKind` refs `fr_teacher`/`jp_teacher`/`jp_personal`/`fr_personal` in PT)
- Track 3 (Provider/Shell/PWA): 2 (`NookProvider.tsx` gating `backupExtras` and `koreaderCards` persistence effects on `restoreFailedRef.current`; bounding offline-queue pruning in `restoreBackupState` to a synchronous `restoreCutoffSeq = nextMutationSeq()`)
- Track 4 (Sync/DB): 2 (+1 bonus) (`sync.ts` applying `remappedBloomIds`/`remappedCompositionIds` in `isPartialBootstrap` path and canonicalizing UUIDs to lowercase across `upsertGardenBloomsBatch`, `upsertCompositionsBatch`, and `detectGlobalIdCollisions`; `backup-email.ts` omitting raw English `netDetail` in PT network error)
- Track 6 (AI/Ask/Audio): 3 (`AskProvider.tsx` tracking in-flight cloud writes via `pendingAskWriteCountRef` so pulls cannot clobber concurrent writes; gating `syncAskLogsFromCloud` while `syncStatus === "syncing"`, invalidating stale pulls on external `localAskLogs` replacement, and re-syncing on `"synced"`; preserving opened older History log metadata across `windowShifted` cloud syncs via `openedLogSnapshotByKeyRef`)
- Track 8 (Garden/Orchard/Calendar/Lessons/Settings/Data): 4 (`settings/page.tsx` adding `localizeAuthError` and localizing restore/magic-link/Google sign-in/auth errors in PT; `KoreaderSettingsCard.tsx` wrapping `handleBackfillExamples` catch in `localizeClientError`; `LessonPracticeDeck.tsx` Cloze failed-accent-slip rendering aligned with `StudyStream.tsx`)

Verified fixes across 2 commits, each verified with full `pnpm typecheck && pnpm build`, `pnpm lint`, and `pnpm test`, committed directly to `main`, and pushed:

1. **Batch A — `b94ec99`** (`fix(sync,provider,ask,settings): harden partial bootstrap, UUID casing, restore guards, Ask write sync, and PT errors`, 7 files changed, +524/-73)
   - Rebased cleanly onto upstream `06cced3`. Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (77 passed files, 524 passed tests).
2. **Batch B — `2b64785`** (`fix(study,furigana,i18n): fix Cloze accent slip rendering, snooze/keyboard/other-lang guards, furigana mastery, and PT doc refs`, 6 files changed, +357/-55)
   - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (78 passed files, 531 passed tests).

---

## Round 9 — Base `2b64785` → `f08c6cf` (Clean streak: `0 / 3`)
Verified genuine bugs found across all 8 tracks (21 deduplicated + 1 bonus `extra-cards/page.tsx` NFC fix = 22 total — all fixed and verified):
- **Batch A — `7fd190c`** (`fix(sync,provider,ask,vocab-filter): harden restore queue guards, Ask sync/snapshots, Sprint blooms, doc cursor parsing, and PT Resend errors`, 8 files changed, +549/-192)
  - `vocab-filter.ts` (Unicode-aware boundaries for French grammar formulas including `passé composé`, removed JP hiragana false positives `とかい`/`〜ばん`/`〜ばい`, null/object guard in `isGrammarPatternVocabCard`, exported `isValidDocSyncStudyItem`); `backup.ts`, `sync.ts`, `doc-sync-runner.ts` (validated `docSyncCursors[].synced_block_hashes.items` + filtered grammar-pattern vocab items); `backup-email.ts` (removed raw English Resend detail from PT errors); `NookProvider.tsx` (`restoringBackupRef`/`restoreFailedRef` guards in `flushOfflineQueue`/`persistCloudMutations`/`syncDownForUser`/`onVisibilityChange`/`onOnline`, clearing `restoringBackupRef` inside `enqueueCloudWork` `finally`, exposed `isRestoreBlocked`/`resumeSpeak`/`resumeListen`, cleared rep undo on Speak/Listen snooze, `!alreadyAwarded` Sprint bloom guard & decoupling `upsert_unit`/undo rollback); `AskProvider.tsx` (`isRestoreBlocked` gate, preserved `lastAskLogsSyncMsRef === 0` sentinel across writes, state-backed `openedLogSnapshots` fallback across `windowShifted` syncs); plus `src/lib/__tests__/round9-sync-provider-vocab-filter-fixes.test.ts` (3 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (79 passed files, 534 passed tests).
- **Batch B — `d80bc3e`** (`fix(study,furigana,curriculum,saved-words): fix audio snooze pause/resume, na/suru mastery, FR Cloze frame accents, mixed Défi unlock context, and non-admin notes gating`, 11 files changed, +579/-59)
  - `furigana.ts` (`な`/`する`/`さん` + 2+ kanji `します` particle-anchored mastery matching); `formation-drill.ts` (full-sentence French Cloze blank-span extraction avoiding false Wrong when static prompt frame omits accents); `curriculum-context.ts` + `EssaysPanel.tsx`/`ChatPracticePanel.tsx`/`settings/page.tsx`/`doc-sync-runner.ts` (`DefiUnlockContext` for mixed `maintenance`+`vocab_prep` Défi units & `"vocab_prep"` active-unit fallback); `saved-words.ts` (`if (isAdmin)` gating for class notes section 3); `NookProvider.tsx` + `StudyStream.tsx` (`snoozedAudioPending`, snoozed other-language pending guard, preventing premature `DayCompleteCard` / `markDailyQueueComplete`, paused Speak/Listen state with 1-click Resume); plus `src/lib/__tests__/round9-study-furigana-cloze-curriculum-fixes.test.ts` (4 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (80 passed files, 538 passed tests).
- **Batch C — `f08c6cf`** (`fix(lookup,search,i18n,lessons): harden MyMemory lookup, NFC search, comma definitions, and PT error localization`, 15 files changed, +357/-96)
  - `/api/read/lookup-word/route.ts` (480-byte UTF-8 truncation, `responseStatus === 200`, `!quotaFinished`, `MYMEMORY_ERROR_BANNER_RE` rejection, `normalizeCardDefinition` across all return paths); `GradedReaderView.tsx`, `ChatPracticePanel.tsx`, `custom-readings.ts`, `custom-videos.ts`, `reading-helpers.ts`, `NookProvider.tsx` (`normalizeCardDefinition` for stored/displayed/added definitions; `isGrammarPatternVocabWord` gate on Reader Add button); `sync.ts` (filter grammar-pattern items in `sanitizeReaderVocabItem`); `lesson-search.ts` & `extra-cards/page.tsx` (`.normalize("NFC")` after NFD combining-diacritic strip to preserve voiced Japanese kana); `lessons/[unitId]/page.tsx` (`FormationQuickDrill` failed accent slip hint & `passed={checked.correct}`); `recorder.ts` (`options?.isRecorder` scoping for mic errors, `TimeoutError`, hiding raw browser runtime errors in PT); `settings/page.tsx` & `KoreaderSettingsCard.tsx` (no raw English `syncError` leaks in PT, single-pass `localizeAuthError` at render); plus `src/lib/__tests__/round9-lookup-search-error-localization-fixes.test.ts` (4 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (81 passed files, 542 passed tests).

---

## Round 10 — Base `f08c6cf` → `c78cf58` (Clean streak: `0 / 3`)
Verified genuine bugs found across all 8 tracks (23 verified total — excluding preserved `grammar-concept-links.ts:17` tested contract — all fixed and verified):
- **Batch A — `0a609cc`** (`fix(sync,provider,ask,api): harden restore-blocked sync/IDB guards, Ask write/pull races, reader vocab upsert, MyMemory echo, and PostgREST errors`, 9 files changed, +490/-47)
  - `NookProvider.tsx` (`syncDownForUser` `restoreFailedRef` guard; `persistCloudMutations` skips IDB enqueue & Background Sync while `restoreFailedRef` is set and purges mid-restore sequenced rows if restore fails; `restoreBackupState` catch clears user IDB mutations under `OFFLINE_SYNC_LOCK_NAME`; `saveAskLogs` with `authoritativeComplete` sets `askLogsBackupCompleteForUserRef`); `sync.ts` (`upsertReaderVocabItem` sanitized via `sanitizeReaderVocabItem`; `loadOrBootstrapCloudState` initializes `latestDocSyncIso = null` so rollbacks/clears aren't masked); `AskProvider.tsx` (`trackAskCloudWrite` checks `writeSucceeded` before forced recovery pull; `isRestoreBlockedRef` gates `loadOlderLogs`, `commitAskLogs` eviction, and all 4 cloud writes; `buildAskError` delegates non-offline errors to `localizeClientError`); `/api/read/lookup-word/route.ts` (MyMemory echo filter checks truncated `query` and normalized `query`); `/api/cron/daily-backup/route.ts` & `/api/cards/{,backfill-examples/,reclassify/}route.ts` (extract plain PostgREST `.message` instead of `"Unknown backup error"` / `"[object Object]"` and localize empty PT alert fallback); plus `src/lib/__tests__/round10-sync-provider-ask-api-fixes.test.ts` (4 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (82 passed files, 546 passed tests).
- **Batch B — `fb62bbd`** (`fix(study,furigana,curriculum,syllabus): guard audio snooze locking, fix elided FR Cloze, display furigana mastery, Défi sub-lesson topics, and NFC syllabus search`, 7 files changed, +330/-46)
  - `NookProvider.tsx` + `StudyStream.tsx` (compute `snoozedAudioPending` at `primary.queue.length <= 1` with independent `otherLang` boolean; guard `finishingRegularToday`, `finishingSavedToday`, `lockScope` escalation, and `willTriggerDayComplete` against pending snoozed Speak/Listen cards); `formation-drill.ts` (mirror leading/trailing apostrophes onto `BLANK_SENTINEL` and normalize extracted blank slice for elided FR Cloze answers); `furigana.ts` (`isWordMasteredForDisplay` matches `PARTICLE_ANCHOR_RE` and 2+ kanji `します` against mastered bare words); `curriculum-context.ts` (`getUnlockedGrammarPointsForUnit` filters Défi grammar points to unlocked non-`vocab_prep` sub-lessons with Sprint first); `curriculum-syllabus.ts` (`.normalize("NFC")` in `stripAccentsLower` fixing voiced JP romaji lookups, and hyphenated Défi unit IDs like `"defi-3-5"` in `resolveUnitIdFromCode`); plus `src/lib/__tests__/round10-study-cloze-furigana-syllabus-fixes.test.ts` (4 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (83 passed files, 550 passed tests).
- **Batch C — `c78cf58`** (`fix(reader,chat,settings,garden,data): fix JP word lookup/tokenizer false matches, align 6 MNN furigana readings, and harden auth callback & Garden locales`, 7 files changed, +250/-25)
  - `ChatPracticePanel.tsx` (skip leading `〜` affix/counter headwords and restrict JP reading-key indexing to pure-kana headwords so particles/auxiliaries aren't hijacked); `reading-helpers.ts` + `GradedReaderView.tsx` (skip bound `〜` affix/counter catalog cards, pass `seg.furigana` into `lookupJpKanjiDefinition` and validate non-glossary standalone matches with rendaku support, require `>= 4` chars for kanji-word inline hiragana matchers, and guard `〜て`/`〜で` auxiliary verb stems in `tokenizeTextWithGlossary`); `seed-mnn-vocab.json` (align punctuation/brackets/spaces in 6 MNN readings for per-kanji furigana); `settings/page.tsx` (`AUTH_FALLBACK_CALLBACK` sentinel for `?auth_error` redirect); `garden/page.tsx` (explicit `"en-US"` locale on 4 `toLocaleDateString` calls); plus `src/lib/__tests__/round10-reader-chat-vocab-fixes.test.ts` (3 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (84 passed files, 553 passed tests).

---

## Round 11 — Base `c78cf58` → `3f15ed9` (Clean streak: `0 / 3`)
Verified genuine bugs found across 5 of 8 tracks (11 total; **Tracks 1, 4, and 5 already returned `NO BUGS FOUND`** — all 11 fixed and verified):
- **Batch A — `b7e0d5e`** (`fix(provider,ask,study,curriculum,calendar): harden restore Ask guard, post-grade snooze probes, Ask backfill, elided Cloze slips, Défi nudges, and Calendar toggle`, 7 files changed, +283/-51)
  - `NookProvider.tsx` + `StudyStream.tsx` (synchronous restore-blocked guard at top of `saveAskLogs` rejecting stale authoritative cloud Ask pulls; `snoozeAudioOverride` forwarded into delete-backfill probes & `buildOtherQueue`; post-grade `afterGradeCurrent`/`afterGradeOther`/`afterSavedGradeCurrentIds`/`afterSavedGradeOtherIds` snooze probes consumed in `StudyStream.handleGrade`); `AskProvider.tsx` (`preSyncUpsertedIdsRef` preventing pre-initial-sync single-row upserts from cancelling first-time local Ask backfill); `minor-slips.ts` (`resolveClozeAccentTypedWord` trailing apostrophe elision cuts); `curriculum-context.ts` (`selectUnlockedGrammarNudges` filters Défi `preferredNudges` by sub-lesson status via `findDefiSubLessonIndexByLabel`/`getDefiSubLessonStatus`); `StudyCalendarView.tsx` (snapshot `manualCursor` & `manualSelectedDateKey` before `syncCalendarUrl` on Month/Year view switch); plus `src/lib/__tests__/round11-cloze-curriculum-fixes.test.ts` (2 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (85 passed files, 555 passed tests).
- **Batch B — `3f15ed9`** (`fix(reader,chat): harden JP conjugated/okurigana furigana lookup, 〜て aux skipping, homograph caching, and FR determiner guard`, 4 files changed, +382/-48)
  - `reading-helpers.ts` (irregular `行っ` stem for `行く`/`行きます`; reading-aware deduplication in `registerJpKanjiStems`; exported `jpReadingMatchesFurigana` & added `jpStemReadingMatchesFurigana` validating conjugated & `kanji+okurigana` spans in `lookupJpKanjiDefinition`; full-token `JP_TE_AUX_SPAN_RE` skip for `〜て`/`〜で` auxiliaries; `startsAfterKanji` leading okurigana guard; removed unanchored kanji-reading inline matchers; skipped `われ`/`しか`/`あのう`/`かわい+そう` false stems; French nominal determiner guard for `frVerbStems` preserving subject-pronoun object clitics); `GradedReaderView.tsx` (passes `startsAfterKanji` into `tokenizeTextWithGlossary`; includes `readingHint` in lookup `cacheKey`); `ChatPracticePanel.tsx` (extracts inline furigana hint on JP word tap, includes it in `glossCacheRef` key, validates `localHit` via `jpReadingMatchesFurigana`); plus `src/lib/__tests__/round11-reader-chat-lookup-fixes.test.ts` (3 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (86 passed files, 558 passed tests).

---

## Round 12 — Base `3f15ed9` → `16bb039`
Verified genuine bugs found across 6 of 8 tracks (13 total; **Tracks 1 and 2 returned `NO BUGS FOUND` and were untouched -> `1 / 3` clean** — all 13 bugs fixed and verified):
- **Batch A — `2ea01c1`** (`fix(provider,backup,api,tts,data): defer mid-restore IDB writes, guard Ask backup pulls, and fix snooze/cron/TTS/cues`, 7 files changed, +408/-45)
  - `NookProvider.tsx` (defer IDB write-ahead enqueueing until backup restore succeeds & guard against `restoreEpochRef` bumps; track `askLogsAuthoritativeEpochRef` across `fetchAllAskLogsForBackup` so stale backup pulls cannot overwrite newer authoritative Ask syncs; probe `snoozedAfterSavedGradeCurrentIds` & `snoozedAfterSavedGradeOtherIds` whenever `!focusUnitId && savedForLaterIds.length > 0` skipping unknown saved IDs); `backup-email.ts` (`computeBackupEmailSummary` uses `isEssayEntry` and takes `Math.max` with `isCompletedChatEntry` compositions and `watch:` completed IDs); `/api/cron/sync-docs/route.ts` (report `failedExtractions > 0` as `status: "error"` returning HTTP 500); `/api/cards/[external_id]/route.ts` (keep `finalRow.word` matching DB row when `baseWord` only differs in case); `tts.ts` (join slash-separated JP readings with `"、"` when `keepSlashes` is true instead of falling back to raw kanji); `curriculum-seed.ts` (attach `VOCAB_CONTEXT_CUES` to deduplicated frontier `vocab`/`kanji_read` items like `mnn33-vocab-chuui`); plus `src/lib/__tests__/round12-backup-api-tts-seed-fixes.test.ts` (5 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (87 passed files, 563 passed tests).
- **Batch B — `16bb039`** (`fix(reader,chat): expand multi-ruby chat hints, gate JP kana noun stems, add verb stem roles, and prevent plain-text particle swallowing`, 5 files changed, +466/-104)
  - `chat-word-segments.ts` + `ChatPracticePanel.tsx` (`extractInlineFuriganaReading` expands okurigana and multi-ruby segments like `辛[つら]い`, `開[あ]く`, `十[じゅっ]分[ぷん]`, `人[ひと]気[け]` into full kana reading hints); `reading-helpers.ts` (gate kanji-word reading `registerJpKanaStems` on `extractJpKanjiConjugationStems(word).length > 0` eliminating bogus pure-kanji noun stems, defer kanji-reading stems so pure-hiragana verbs win priority, add `JpVerbStemRole` + `isValidJpVerbStemTail` rejecting invalid stem/tail pairings like `しまい+で` and `かない+よう`, add godan passive/conditional tails & multi-kanji compound continuative stem matching so `思い出す` passive/continuative/conditional forms never collapse to noun `思い出`, start `JP_POST_KANJI_BOUNDARY_RE` scan after leading `んで`, add `〜てくる` to `JP_TE_AUX_SPAN_RE`, exclude `"あのう"` from inline matchers, guard `食べにおいで` and `お金はいりません`, export particle-safe `JP_PLAIN_TAPPABLE_WORD_RE`); `GradedReaderView.tsx` (use `JP_PLAIN_TAPPABLE_WORD_RE` so unannotated JP text does not swallow particles); plus `src/lib/__tests__/round12-reader-chat-lookup-fixes.test.ts` (5 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (88 passed files, 568 passed tests).

---

## Round 13 — Base `16bb039` → `17c9e36`
Verified genuine bugs found across 7 of 8 tracks (16 deduplicated total; **Track 2 returned `NO BUGS FOUND` and was untouched -> `2 / 3` clean** — all 16 bugs fixed and verified):
- **Batch A — `479f718`** (`fix(provider,sync,api,ask,tts): harden pending-enqueue & Ask backup sync, essayCount, FK 23503 units, entities/Wiktionary, and JP TTS`, 12 files changed, +597/-147)
  - `NookProvider.tsx` (`pendingEnqueueTokensRef` yielding `syncDownForUser` before/after `flushOfflineQueue` when queued/deferred IDB writes haven't landed; `localAskLogMutationIdsRef` & `askLogsWindowEpochRef` preventing stale pre-sync `localStorage` Ask log resurrection and reconciling partial authoritative windows; `dailyBackup` using `cloudLogs` directly when tracked/complete); `AskProvider.tsx` (full staleness/epoch/block/pending-write guards after `await upsertAskLogsBatch`); `backup.ts`, `daily-backups.ts`, `/api/cron/daily-backup/route.ts` (`isEssayEntry` filter excluding `[Chat] ` transcripts from `essayCount`); `sync.ts` (`upsertUnitStatesBatch` with `UNSAFE_SYNC_KEYS` + Postgres FK `23503` row-by-row fallback returning `keptUnitIds`); `article-extract.ts` (case-sensitive uppercase accented Latin `NAMED_ENTITIES` in `decodeHtmlEntities`); `koreader-enrich.ts` (`decodeHtmlEntities` in `stripHtmlTags` + lowercase retry in `lookupEnglishWiktionary`); `/api/sync/docs/route.ts` (HTTP 502 when all configured docs fail extraction with 0 new items); `/api/ai/credits/route.ts` (PT error prefix allowlist); `tts.ts` (`「」『』` in `PURE_JP_KANA_RE` + multi-term `・`/` と ` detection in `resolveVocabSpeechText`); plus `src/lib/__tests__/round13-backup-sync-api-tts-fixes.test.ts` (7 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (89 passed files, 575 passed tests).
- **Batch B — `6a3054a`** (`fix(study,lessons): prevent cross-language undo hijacking and stabilize LessonPracticeDeck vocab auto-play`, 3 files changed, +106/-63)
  - `StudyStream.tsx` (`resolveItemSlotLang`, `lastDeletedUndo.itemLang`, gating active-view state resets and pin target slots on `matchesCurrentLang` across all four undo handlers); `LessonPracticeDeck.tsx` (primitive `currentEntryKey` dependency in vocab/kanji_read auto-play effect + moving `lastVocabAutoPlayedRef.current = cardKey` inside `setTimeout` callback); `src/app/lessons/[unitId]/page.tsx` (`useMemo` for `practiceItems` above early returns so `AskContext` updates don't churn the `items` prop).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (89 passed files, 575 passed tests).
- **Batch C — `17c9e36`** (`fix(reader,chat): use Intl.Segmenter for JP plain text, narrow compound spans, index homograph readings, and broaden kana guards`, 4 files changed, +475/-53)
  - `reading-helpers.ts` & `GradedReaderView.tsx` (`segmentJpPlainTappableWords` using `Intl.Segmenter("ja")` with verb/adj inflection merging & particle skipping, eliminating unannotated JP truncation and bundled hiragana mangling; narrowed `JP_COMPOUND_SPAN_RE` to single non-particle ren'youkei/sokuon connectors + standalone adjective/adverb prefix check in `lookupJpKanjiDefinition`; multi-reading `exactVariants` map resolving `私[わたし]`/`何[なに]`/`開[あ]く`/`土[つち]`/`十[じゅう]`/`中[ちゅう]`; excluded `ついてい`/`ついています` false stems; broadened `においで` and `はいりません` guards to zero-okurigana and unannotated text); `ChatPracticePanel.tsx` (array-valued `localVocabMap` matching `furiganaHint` across homographs); plus `src/lib/__tests__/round13-reader-chat-fixes.test.ts` (4 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (90 passed files, 579 passed tests).

---

## Round 14 — Base `17c9e36` → `142a40d`
Verified genuine bugs found across 6 of 8 tracks (18 total; **Track 2 returned `NO BUGS FOUND` and was untouched -> GRADUATED `3 / 3` CLEAN!** **Track 5 returned `NO BUGS FOUND` and was untouched -> `1 / 3` clean** — all 18 bugs fixed and verified):
- **Batch A — `e5aa2df`** (`Fix Round 14 study pin, Ask sync, unit upsert, syllabus, and lesson audio bugs`, 11 files changed, +249/-66)
  - `StudyStream.tsx` (clear matching `dismissedPin` on cross-language Undo across all 4 undo handlers; scope `pendingUndoItemId` to `{ slot, id }` so `ALL` <-> `JP`/`FR` filter switches cannot hijack pins); `NookProvider.tsx` (capture `wasUnmigratedAtStart` before `Promise.all` and recognize pre-sync single-row upserts in `isFirstTimeUnmigrated`; replace `localAskLogMutationIdsRef` with full-entry `localAskLogMutationsRef` Map, skip already-loaded `docCursors`/`askLogs` in `backupExtras`, and merge evicted local mutations; add `"online"` retry for `loadStudyItemPtOverlays`); `sync.ts` (`upsertUnitState` skips empty/virtual/`UNSAFE_SYNC_KEYS` unit IDs and ignores Postgres FK `23503`); `AskProvider.tsx` (serialize all Ask cloud writes and `upsertAskLogsBatch` backfill on `askCloudWriteChainRef`, re-checking user/restore/staleness guards before and after executing); `curriculum-syllabus.ts` (reject `BKB`/`kanji`/`kana` codes before MNN regex); `grammar-concept-links.ts` + `weak-spots-grouping.test.ts` + `grammar-concept-links.test.ts` (fix stale `"Défi 3 U5 L84"` -> `"Défi 3 U5 L83"` matching `getDefiGlobalLessonNumber("defi-3-5", 3)` and commit `025f39f`); `LessonPracticeDeck.tsx` (call `stopAllAudio()` on unmount); `src/app/lessons/[unitId]/page.tsx` (call `stopSpeaking()` on unmount/unit/sub-lesson/practice changes and add `"online"` retry for PT lesson recap overlays); plus `src/lib/__tests__/round14-sync-ask-syllabus-fixes.test.ts` (5 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (91 passed files, 584 passed tests).
- **Batch B — `142a40d`** (`Fix Round 14 Japanese reader segmentation, lookup, TTS, and chat gloss bugs`, 4 files changed, +777/-70)
  - `reading-helpers.ts` & `GradedReaderView.tsx` (harden `segmentJpPlainTappableWords` so noun+`が`/`い`/`ない` never over-merge, rejoin split ICU verb/adj inflections & detached boilerplate auxiliaries while preserving standalone `いま`/`しま`/`なか`/`せん`, add `leadingKanji` context eliminating stray okurigana chips across all 60 bundled JP chapters; share `resolveSpanningCompoundChunk` standalone i-adjective/modifier rejection across `extractJpLookupTarget` and `lookupJpKanjiDefinition` while preserving `fromGlossary` matches; match `する`/`します` dictionary entries against bare noun furigana via `jpExactEntryMatchesFurigana`; use `resolveVocabSpeechText` for popover Listen TTS and compare JP readings via `jpReadingMatchesFurigana` in `alreadyInStudy`); `ChatPracticePanel.tsx` (track `segIdx` in `WordGloss` so repeated words in one message highlight and toggle independently); plus `src/lib/__tests__/round14-reader-chat-fixes.test.ts` (7 tests).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 591 passed tests).

---

## Round 15 — Base `142a40d` → `aae37fe`
Verified genuine bugs found across only 2 of 7 audited tracks (2 total; **Track 2 GRADUATED `3 / 3`** skipped; **Track 5 returned `NO BUGS FOUND` -> `2 / 3` clean**; **Tracks 3, 4, 6, 7 returned `NO BUGS FOUND` -> `1 / 3` clean each** — both bugs fixed and verified):
- **Commit — `aae37fe`** (`Fix Round 15 ListenCard option localization and /lessons PT recap retry`, 3 files changed, +80/-10)
  - `ListenCard.tsx` (track `distractorIndex` in `ShuffledListenOption` and derive live localized options via `resolveListenSessionOptions(session, payload)` so EN -> PT updates refresh choice buttons without reshuffling); `src/app/lessons/page.tsx` (catch offline `loadLessonRecapPtOverlays()` rejection and attach/cleanup `window.addEventListener("online", load)` retry); plus regression test in `src/lib/__tests__/listen.test.ts`.
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 592 passed tests).

---

## Round 16 — Base `aae37fe` → `7ed9edd`
Verified genuine bugs found in only 1 of 7 audited tracks (2 total in Track 7; **Track 2 GRADUATED `3 / 3`** skipped; **Track 5 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** **Tracks 3, 4, 6 returned `NO BUGS FOUND` -> `2 / 3` clean each**; **Tracks 1 & 8 returned `NO BUGS FOUND` -> `1 / 3` clean each** — both Track 7 bugs fixed and verified):
- **Commit — `7ed9edd`** (`Fix Round 16 JP plain-text auxiliary splits (arimasen, shimatte, deshou, su-ne)`, 2 files changed, +56/-4)
  - `reading-helpers.ts` (`segmentJpPlainTappableWords`: merge `ありま`+`JP_MASU_SUFFIX_RE` and `ありません`+`で`+`した`, merge `しま`+`って`/`った` and trailing `しまい`, extend `JP_MASU_SUFFIX_RE` with `す(?:ね|よ|か)?` so `呼んでいますね` / `話しますね` merge cleanly, merge `で`+`しょう` and `ので`+`しょう`/`すね`/`すよ`/`すか` and filter complete auxiliary forms in `JP_PLAIN_NON_TAPPABLE_RE` while keeping standalone `いま`/`しま`/`なか`/`せん` tappable); plus regression tests in `src/lib/__tests__/round14-reader-chat-fixes.test.ts`.
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 593 passed tests).

---

## Round 17 — Base `7ed9edd` → `6c5928f` (rebased onto upstream `4ff9dba`)
Verified genuine bugs found in 2 of 6 audited tracks (5 total: 1 in Track 3, 4 in Track 7; **Track 4 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** **Track 6 returned `NO BUGS FOUND` -> `3 / 3`** then reset to `0 / 3` along with Track 2 because upstream commit `4ff9dba` touched `src/lib/minor-slips.ts` and `src/lib/ai/openrouter.ts`; **Tracks 1 & 8 returned `NO BUGS FOUND` -> `2 / 3` clean each** — all 5 bugs fixed and verified):
- **Commit — `6c5928f`** (`Fix Round 17 recordRep upsert_unit guard and JP plain-text segmentation edges`, 3 files changed, +93/-10)
  - `NookProvider.tsx` (`recordRep`: guard `upsert_unit` enqueue with `!isReadingPool && Object.hasOwn(nextUnitStates, item.unitId)` so KOReader/Reader Vocab reviews never enqueue malformed `status: undefined` mutations); `reading-helpers.ts` (`segmentJpPlainTappableWords`: merge kanji `しま`+trailing `い` and `しま`+`わ`+negation, extend `ます(?:ね|よ|か)?` continuations & `あり`+`ます*`, expand `ので`/`なので`/`なんで`/`んで` + `しょう`/`す*` and guard kanji+`んで` before `す*`/`しょう`, merge explanatory `たん`+`です`/`だ` and filter complete boilerplate forms); plus regression tests in `src/lib/__tests__/round14-reader-chat-fixes.test.ts`.
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 594 passed tests).

---

## Round 18 — Base `6c5928f` → `e16afb8`
Verified genuine bugs found in 2 of 6 audited tracks (2 total: 1 upstream regression in Track 2 from `4ff9dba`, 1 sokuon gap in Track 7; **Tracks 1 & 8 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** **Tracks 3 & 6 returned `NO BUGS FOUND` -> `1 / 3` clean each** — both bugs fixed and verified):
- **Commit — `e16afb8`** (`Fix Round 18 minorSlips pre-trim check and JP sokuon verb segmentation`, 4 files changed, +43/-2)
  - `minor-slips.ts` + `minor-slips.test.ts` (`sanitizeMinorSlips`: verify raw `typed` phrase exists in whitespace-normalized `answerLower` BEFORE trimming shared leading/trailing words, preventing hallucinated multi-word slips like `la maire -> le maire` from matching unrelated `la` in `la nouvelle`); `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: include `って|った` in non-`か` okurigana bridge follow-ups, merge 2-char `<okurigana>っ` bridges before `た|て|てい|てく` so `終[お]わった`/`止[と]まっていた` don't leak `わっ`/`まっ`, and merge single-kanji godan sokuon `っ` + `た|て|てい|てく` for `買った`/`行った`/`帰った`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 595 passed tests).

---

## Round 19 — Base `e16afb8` → `867f5cc` (rebased onto upstream `36b16ea`)
Verified genuine bugs found in only 1 of 4 audited tracks (3 in Track 7 `reading-helpers.ts`; **Tracks 3 & 6 returned `NO BUGS FOUND` -> `2 / 3` clean**; **Track 2 returned `NO BUGS FOUND` -> `1 / 3` clean**; upstream `36b16ea` modified Track 1, Track 6, Track 7, and Track 8 files, resetting Tracks 1, 6, and 8 to `0 / 3` for fresh verification — all 3 Track 7 bugs fixed and verified):
- **Commit — `867f5cc`** (`Fix Round 19 JP sokuon conditional, atte/atta, and satte/satta segmentation`, 2 files changed, +21/-6)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: widen `<okurigana>っ` and single-kanji `っ` merges to include `たら|たり` so `終わったら`/`買ったら` stay intact; merge kana-only `あっ`+`て|た|たら|たり` into `あって`/`あった`; add `さって|さった` to `JP_SINGLE_KANJI_DIRECT_INFLECTION_RE` so `刺[さ]さったよ` doesn't leak `"さった"`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 595 passed tests).

---

## Round 20 — Base `867f5cc` → `5a3db9a` (rebased onto upstream `626215d` & `99fcb77`)
Verified genuine bugs found in 2 of 6 audited tracks (3 total: 1 `36b16ea` offline deadlock regression in Track 1 `SpeakCard.tsx`, 2 in Track 7 `reading-helpers.ts`; **Track 3 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** **Track 8 returned `NO BUGS FOUND` -> `1 / 3` clean**; **Tracks 2 & 6 returned `NO BUGS FOUND`** then reset to `0 / 3` because upstream commits `626215d` & `99fcb77` modified `exercise-variants.ts`, `openrouter.ts`, `AskDrawer.tsx`, `ask-threads.ts`, and `StudyStream.tsx` — all 3 bugs fixed and verified):
- **Commit — `5a3db9a`** (`Fix Round 20 SpeakCard offline deadlock and JP -tara/-tari/attanda segmentation`, 3 files changed, +71/-17)
  - `SpeakCard.tsx` (reset `setChecking(false)` and `setRecordSeconds(0)` before returning in the `!navigator.onLine` early-return guard of `evaluateRecordedAudio` so stopping a recording offline doesn't permanently deadlock the card); `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: extend `たら|たり` conditional/listing merges across kanji/auxiliary branches and `JP_PLAIN_NON_TAPPABLE_RE`; merge `あっ` + `たん` + `です`/`だ`/`でした`/`でしょう` so `あったんだよ`/`あったんです` stay intact).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 598 passed tests).

---

## Round 21 — Base `5a3db9a` → `e46436b`
Verified genuine bugs found in 2 of 5 audited tracks (4 total: 1 in Track 1 `StudyStream.tsx` from upstream `99fcb77`, 3 in Track 7 `reading-helpers.ts`; **Track 8 returned `NO BUGS FOUND` -> `2 / 3` clean!** **Tracks 2 & 6 returned `NO BUGS FOUND` -> `1 / 3` clean each** — all 4 bugs fixed and verified):
- **Commit — `e46436b`** (`fix(study,reader): pass liveVariantSlot on delete/unsave and refine JP sokuon/negative-past merges`, 3 files changed, +67/-3)
  - `StudyStream.tsx` (`handleDeleteCurrent` & `handleUnsaveCurrent`: pass `liveVariantSlot` to `getStudyThreadKey` and add `liveVariantSlot` to `useCallback` dependencies so variant Ask threads are cleared properly on delete/unsave); `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: add `ったら|ったり` and `なかったんだ|なかったんです(?:ね|よ|か)?|なかったんでした|なかったんでしょう` to `JP_PLAIN_NON_TAPPABLE_RE`, handle split-sokuon godan `-garu` verbs like `上がった`/`立ち上がった`/`立ち上がったら`, and merge `なかったんだ`/`なかったんです` across both kanji-verb and detached-kana branches).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 599 passed tests).

---

## Round 22 — Base `e46436b` → `6ebc1ee` (rebased onto upstream `48153f8` & `5157958`)
Verified genuine bugs found in only 1 of 5 audited tracks (5 in Track 7 `reading-helpers.ts`; **Tracks 1, 2, 6, 8 all returned `NO BUGS FOUND`**: Track 2 advanced to **`2 / 3`**, Track 1 advanced to **`1 / 3`**, Track 8 hit `3 / 3` and Track 6 hit `2 / 3` before upstream commits `48153f8` & `5157958` modified Track 8 data/PT overlays and Track 6 `openrouter.ts`, resetting Tracks 6 & 8 to `0 / 3` for fresh verification — all 5 Track 7 bugs + upstream test count mismatch fixed and verified):
- **Commits — rebased Track 7 fix + `6ebc1ee`** (`fix(reader): refine JP -ndeshita, -teshimattandesu, -kattandesu, negative stems, and compound -gattari merges` + `test(variants): update grammar card count to 499 after defi36-transform-5`)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: exclude `んで`+`した` from kanji inflection merge for `-なかったんでした`/`-てしまったんでした`, merge `...っ`+`たん`+`です/だ` for `-てしまったんです`, widen `curText.endsWith("か")` and `か`+`っ`+`たん` for i-adj `-かったんです`, merge `<kana>なか`+`っ` and `<kana>ら`+`ない/なか/ず` (guarding `から` to `-karu` verb kanji so `朝からなかった` stays split), and merge `立ち`/`盛り` + `上がったり`); `exercise-variants.test.ts` (update expected grammar card count from `498` to `499` after upstream `48153f8` added `defi36-transform-5`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 600 passed tests).

---

## Round 23 — Base `6ebc1ee` → `135d836` (rebased onto upstream `39a2c13`)
Verified genuine bugs found in 2 of 5 audited tracks (6 total: 5 in Track 7 `reading-helpers.ts`, 1 in Track 8 `seed-defi-exercises-2.ts` from upstream `48153f8`; **Track 2 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** **Track 1 returned `NO BUGS FOUND` -> `2 / 3` clean!** **Track 6 returned `NO BUGS FOUND` -> `1 / 3` clean**; upstream `39a2c13` only touched Track 8 `vocab-context-cues.ts`, affecting no other tracks — all 6 bugs fixed and verified):
- **Commit — `135d836`** (`fix(reader,lessons): refine JP plain-text segmentation and assign all Défi 3 U6 reported-speech cards to L86`, 4 files changed, +132/-16)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: add `ら`/`く` to `JP_OKURIGANA_BRIDGE_RE`, add 2-kana ichidan past/te forms `[べけきげえてめせねれ][たて]` to `JP_SINGLE_KANJI_DIRECT_INFLECTION_RE` with `今きた`/`今きて` guard, handle single-kanji `っ+たん+です/だ`, `い+だ`, `ん+だ/で`, and ichidan/kuru `たん+です/だ`, allow multi-kanji `しか`/`しく` and single-kanji `たか` + `か+っ` bridge for `美味しい`/`大きい`/`小さい`/`冷たい`, and merge split-renyou compound `-がったり` like `飛び上がったり`/`這い上がったり`); `seed-defi-exercises-2.ts` + `defi-lessons.test.ts` (include `discours rapporté au passé` in `defi36-produce-1` and `defi36-transform-1/2/3/5` explanations so all Défi 3 U6 reported-speech cards assign to L86 instead of L84/L85).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 602 passed tests).

---

## Round 24 — Base `135d836` → `b24d285`
Verified genuine bugs found in only 1 of 4 audited tracks (4 in Track 7 `reading-helpers.ts`; **Track 1 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** **Track 6 returned `NO BUGS FOUND` -> `2 / 3` clean!** **Track 8 returned `NO BUGS FOUND` -> `1 / 3` clean** — all 4 Track 7 bugs fixed and verified):
- **Commit — `b24d285`** (`fix(reader): guard 今きて, merge split-kanji compound -garu, たんです, and 小さくなかった`, 2 files changed, +82/-1)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: add `curText !== "今"` guard on okurigana/compound bridges + detached `き`+`て` merge so `今きて。` -> `["今", "きて"]` and `今[いま]きて。` keeps `きて` tappable; merge split-kanji compound `-garu` verbs `飛び上がった`/`飛び上がって`/`起き上がった`/`這い上がった`; merge `[べけきげえてめせねれ]たん+です/だ`, `い+たん+です/だ`, and `endsWithKana + たん+です/だ` for `起きたんです`/`書いたんです`/`食べたんです`/`開けたんです`; merge `小` + `さく` before `ない/なか/て` for `小さくなかった`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 603 passed tests).

---

## Round 25 — Base `b24d285` → `8a97ec6`
Verified genuine bugs found in 2 of 3 audited tracks (4 total: 3 in Track 7 `reading-helpers.ts`, 1 in Track 8 `lessons/page.tsx` & `lessons/[unitId]/page.tsx`; **Track 6 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** Now 6 of 8 tracks graduated: Tracks 1–6 — all 4 bugs fixed and verified):
- **Commit — `8a97ec6`** (`fix(lessons,reader): prevent PT recap overlay race and refine JP きたんだ/negative -garu/今きます merges`, 4 files changed, +109/-4)
  - `src/app/lessons/[unitId]/page.tsx` & `src/app/lessons/page.tsx` (do not skip `loadLessonRecapPtOverlays()` in `useEffect` when `areLessonRecapPtOverlaysLoaded()` flips to `true` before `useEffect` runs while `ptRecapsReady` is still `false`, preventing stranded loading skeletons on `/lessons/[unitId]` and disabled PT recap search on `/lessons`); `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: merge detached `きたん+です/だ` for `戻ってきたんだ`/`見てきたんです`/`今きたんです`, merge negative `-garu` verbs `上がらない`/`上がらなかった`/`飛び上がらない`/`飛び上がらなかった`/`立ち上がらない`, and merge detached `き` polite/progressive forms `今きます`/`今きました`/`今きません`/`今きていた`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 604 passed tests).

---

## Round 26 — Base `8a97ec6` → `6fe7b33`
Verified genuine bugs found in only 1 of 2 audited tracks (2 in Track 7 `reading-helpers.ts`; **Track 8 returned `NO BUGS FOUND` -> `1 / 3` clean!** — both Track 7 bugs fixed and verified):
- **Commit — `6fe7b33`** (`fix(reader): handle きていました/きていなかった and negative -ず forms in JP plain segmentation`, 2 files changed, +85/-12)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: add `ず` to `JP_DIRECT_INFLECTION_RE` so negative `〜ずに` forms like `立ち上がらず`/`分からず`/`食べてしまわず` stay intact; merge `きてい`+`ま`+`JP_MASU_SUFFIX_RE`, `きていません`+`で`+`した`, and `きていなか`+`っ`+`た`/`たら`/`たり`/`て`/`たん+です/だ` for `きていました`/`きていませんでした`/`きていなかった`/`きていなかったんです`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 605 passed tests).

---

## Round 27 — Base `6fe7b33` → `2ef370f`
Verified genuine bugs found in only 1 of 2 audited tracks (3 in Track 7 `reading-helpers.ts`; **Track 8 returned `NO BUGS FOUND` -> `2 / 3` clean!** Round 28 `3/3` graduation candidate — all 3 Track 7 bugs fixed and verified):
- **Commit — `2ef370f`** (`fix(reader): handle きていたんです, single-kanji -ずに, and negative desiderative -たくない/たくなかった`, 2 files changed, +85/-4)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: merge `きてい`+`たん`+`です/だ` for `今きていたんです`/`今きていたんだ`; add `ず` to `JP_GA_VERB_FOLLOW_RE`, okurigana bridge follow-ups, and `-mu` verb `まず` merge for `食べずに`/`行かずに`/`話さずに`/`買わずに`/`泳がずに`/`読まずに`; add `たく` to `JP_DIRECT_INFLECTION_RE` and merge `-た`+`く` before `ない/なか/て` for `食べたくない`/`食べたくなかった`/`行きたくなかった`/`見たくなかった`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 606 passed tests).

---

## Round 28 — Base `2ef370f` → `29843d6`
Verified genuine bugs found in only 1 of 2 audited tracks (3 in Track 7 `reading-helpers.ts`; **Track 8 returned `NO BUGS FOUND` -> GRADUATED `3 / 3` CLEAN!** Now 7 of 8 tracks graduated: Tracks 1, 2, 3, 4, 5, 6, 8 — all 3 Track 7 bugs fixed and verified):
- **Commit — `29843d6`** (`fix(reader): add み bridge, negative desiderative stems, and たくなかった/たくなくて verb lookup`, 2 files changed, +88/-6)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: add `み` to `JP_OKURIGANA_BRIDGE_RE` for `飲みました`/`飲みます`/`飲みたくない`/`飲みたくなかった`/`住みたくない`; merge single-kanji `した`+`く` and `いたく` before `ない/なか/なく/て` for `話したくなかった`/`言いたくなかった` and widen `-た`/`-か`+`く` to include `なく` for `食べたくなくて`/`温かくなかった`; add `たくなかった`/`たくなくて`/`たくて` to `JP_VERB_TAIL_RE` and `isValidJpVerbStemTail` for local kanji/kana lookup).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 607 passed tests).

---

## Round 29 — Base `29843d6` → `b52f420`
Verified 3 genuine bugs in Track 7 (`reading-helpers.ts`), all fixed and verified:
- **Commit — `b52f420`** (`fix(reader): handle godan -たかった, 冷たくなかった, and 死ぬ a_stem conjugation lookup`, 2 files changed, +57/-4)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: lift `たか+っ` out of `isSingleKanji` for `行きたかった`/`歩きたかった`/`飲みたかった`/`行きたかったんです`, merge `い+たか+っ` (`言いたかった`) and `した+か+っ` (`話したかった`), merge single-kanji `たく+ない/なか/なく/て` (`冷たくなかった`/`冷たくなくて`); add `a_stem` (`な`) for godan `-ぬ` verbs (`死ぬ`) in both `extractJpKanjiConjugationStems` and `extractJpKanaConjugationStems`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 608 passed tests).

---

## Round 30 — Base `b52f420` → `6fbd0d9`
Verified 3 genuine bugs in Track 7 (`reading-helpers.ts`), all fixed and verified:
- **Commit — `6fbd0d9`** (`fix(reader): handle 〜っていなかった, 少なかった/少なくない, multi-kanji i-adj く, and suru-verb desideratives`, 2 files changed, +80/-13)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: merge `いなか+っ` after `て`/`で` so `待っていなかった`/`読んでいなかった`/`泳いでいなかった` never emit standalone `"いなか"`; merge `少` + `なか+っ` / `なく+ない/なか/て` for `少なかった`/`少なくない`/`少なくなかった`; widen `く+ない/なかった/なく/て/なか+っ` to multi-kanji i-adjectives (`面白くない`/`面白くなかった`/`面白くて`) and generalize `した+く`/`した+か+っ` desiderative merges to multi-kanji suru-verbs (`勉強したくない`/`勉強したかった`/`勉強したくなかった`/`勉強したくて`)).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 609 passed tests).

---

## Round 31 — Base `6fbd0d9` → `c531f08`
Verified 2 genuine bugs in Track 7 (`reading-helpers.ts`, reproducing in built-in stories `jp-classic-akai-rousoku` and `jp-book-forest-bakery`), both fixed and verified:
- **Commit — `c531f08`** (`fix(reader): merge detached いなかった, expand progressive negative verb tails, and suppress detached ていて`, 2 files changed, +53/-4)
  - `reading-helpers.ts` + `round14-reader-chat-fixes.test.ts` (`segmentJpPlainTappableWords`: merge detached `いなか+っ+た/たら/たり/て` and `いなか+っ+たん+です/だ` so `いなかった` never leaks `"いなか"`, add `ていて` to `JP_PLAIN_NON_TAPPABLE_RE` so detached `ていて` is suppressed, and add `ていませんでした`/`でいませんでした`/`ていなかった`/`でいなかった`/`でいない` to `JP_VERB_TAIL_RE`).
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 610 passed tests).

---

## Round 32 — Base `c531f08` → `b1efdf4` (rebased onto upstream `eb8b6ed`..`8a4351d`)
Verified 3 genuine bugs in Track 7 (`reading-helpers.ts`, reproducing in built-in stories `jp-book-star-train`, `jp-short-robot-barista`, `jp-classic-chuumon`, `jp-book-clock-tower`), plus fixed 3 upstream regressions surfaced during rebasing onto `eb8b6ed`..`8a4351d` (`garden.test.ts` `prefer-const` lint errors, `openrouter.ts:1532` em-dash/semicolon typography violation, and `round5-sync-api-ask-tts-fixes.test.ts` fixture word deduplicated by `362dfc4`):
- **Commits — rebased through `b1efdf4`** (`fix(reader): handle godan passive われる/まれ/たれ, -んできました, and -ったままだ`, `chore(test): fix prefer-const lint errors in garden.test.ts`, `chore(ai): remove em-dash and semicolon from openrouter prompt for typography guard`, `test(sync): use non-curriculum word in doc-sync bootstrap test after 362dfc4 dedup`)
  - Checks: `pnpm typecheck && pnpm build` exit 0; `pnpm lint` exit 0 (0 errors, 7 warnings); `pnpm test` exit 0 (92 passed files, 614 passed tests).
  - Upstream commits `eb8b6ed`, `f166123`, `398d9df`, `c08628b`, `d1e2147`, `362dfc4`, `52690be`, `36616d8`, and `8a4351d` touched Tracks 1, 2, 3, 4, 6, 7, and 8, resetting those tracks to `0 / 3` for fresh verification while **Track 5 remains GRADUATED (`3 / 3`)**.

---

## Round 33 — Base `b1efdf4` (In Progress)
- Per-track streaks entering Round 33: **Track 5 GRADUATED (`3 / 3`, skipped)**; Tracks 1, 2, 3, 4, 6, 7, 8 at `0 / 3` (auditing recent upstream changes + Round 32 fixes).
- Status: Dispatching Wave 1 (Tracks 1, 2, 3, 4) fresh read-only audits at `b1efdf4`, followed by Wave 2 (Tracks 6, 7, 8).




















---

## Round 33 (Committed & Pushed at `5ec6942`, rebased onto upstream `a628df6`..`1b729df`)

### Fixes Landed
- **Track 2 (`minor-slips.ts`, `vocab-filter.ts`):** Preserved spaces in coalesced inline sentence diff ops (`Est ce` / `Peut etre` → `Est-ce` / `Peut-être`); expanded `œ`/`æ` ligatures and handled wave dash `〜` in `vocab-filter.ts`.
- **Track 3 (`NookProvider.tsx`, `offline-queue.ts`):** Fixed pre-sync garden scale migration race, ran `migrateGardenScaleToV2` on `restoreBackupState`, and filtered `deletedItemIdSet` before `deduplicateExtractedDocItems`.
- **Track 4 (`sync.ts`, `doc-sync-runner.ts`):** Prevented non-migration `upsertUserSettings` calls from promoting `_gardenScaleVersion`; made cloud scale migration persist garden/effort/bloom deletes before updating `user_settings`; ran migration on `syncRestoredBackupToCloud`; deduplicated fallback items in `doc-sync-runner.ts`.
- **Track 7 (`reading-helpers.ts`):** Fixed okurigana merges for `<e-row>ら+れ`, `かせる`/`かさ+れ`/`かし+ながら`, `してき`, `まり`, `かけ`, and `揺らいだ`.
- **Track 8 (`garden.ts`):** Preserved Full Bloom (`stage === 6`) in `rescalePlantToV2` and inherited primary `stage` instead of `0` when `secondaryStage` is undefined during v1/v2→v3 rescaling.
- **Upstream sync fixes:** Fixed semicolon in `openrouter.ts:1532` (from `312e1a8`) and updated 3 compact unit-code test expectations (`M-L5`, `K-L1`, `K-L18`, `M-L34` from `390c2ea`).

### Per-Track Clean Streaks Entering Round 34 (`5ec6942`)
- **Track 5 (API Routes & Security):** **3 / 3 GRADUATED** (untouched, skipped)
- **Tracks 1, 2, 3, 4, 6, 7, 8:** **0 / 3** (Tracks 1 & 6 reset by upstream commits `a628df6`..`1b729df`; Tracks 2, 3, 4, 7, 8 fixed in Round 33)

---

## Round 34 (Committed & Pushed at `b661c64`, rebased onto upstream `036949b`)

### Audit Results
- **Track 5:** **3 / 3 GRADUATED** (skipped)
- **Track 1 (`Study UI`):** `NO BUGS FOUND` → **1 / 3 CLEAN**
- **Track 2 (`minor-slips.ts`):** Fixed coalescing loop dropping shared `equal` whitespace when either adjacent op is a pure insert/delete.
- **Track 3 (`NookProvider.tsx`):** Fixed `restoreBackupState` skipping v4 bloom/queue migration; gated pre-sync `gardenScaleVersion` stamp on local pre-v4 migration and queued `delete_bloom` before stamping; added `koreaderSettingsField: "gardenWaitingQueue"` to `dismissDayCompleteAndPlant`.
- **Track 4 (`sync.ts`, `offline-queue.ts`):** Fixed `syncRestoredBackupToCloud` skipping v4 bloom/queue migration; added `"gardenWaitingQueue"` to `koreaderSettingsField` so merge-safe writes preserve sibling keys and can clear `_gardenWaitingQueue`.
- **Track 6 (`curriculum-context.ts`):** Fixed `formatUnitDisplayCode` double-prefixing compact codes (`M-L33`, `K-L5`, `A-L1`, `D3-U6`).
- **Track 7 (`reading-helpers.ts`):** Fixed 5 `segmentJpPlainTappableWords` bugs (`-shisou`, godan volitional `-ou`, `見つめ*`/`見つけ、`/`傷つけない`/`終わり、`/`挽ける`, adverbial `-ku` including `丸くして`/`深くうなずき`, and `金はいりません`).
- **Track 8 (`ActiveBloomModal.tsx`, `garden.ts`):** Skipped discarded seed picker when a Potting Bench waiting plant is queued; inherited primary `stage` for undefined `secondaryStage` in v3→v4 migration step.

### Per-Track Clean Streaks Entering Round 35 (`b661c64`)
- **Track 5 (API Routes & Security):** **3 / 3 GRADUATED** (skipped)
- **Track 1 (Study UI):** **1 / 3** (Round 35 `2/3` candidate)
- **Tracks 2, 3, 4, 6, 7, 8:** **0 / 3** (Round 35 `1/3` candidates)

---

## Round 35 (Committed & Pushed at `157ce27`)

### Audit Results
- **Track 5:** **3 / 3 GRADUATED** (skipped)
- **Track 1 (`Study UI`):** `NO BUGS FOUND` → **2 / 3 CLEAN** (Round 36 graduation candidate!)
- **Track 2 (`Study Logic & FSRS`):** `NO BUGS FOUND` → **1 / 3 CLEAN**
- **Track 4 (`Sync, Storage, Backups & DB`):** `NO BUGS FOUND` → **1 / 3 CLEAN**
- **Track 3 (`NookProvider.tsx`):** Persisted `pendingLocalGardenMigRef` in `localStorage` across offline reloads; broadened pre-sync flush to any garden/effort/bloom mutation with full effort+active snapshot; cleared refs/storage on `resetAccountScopedState`, `syncDownForUser`, and `restoreBackupState`; hoisted refs above `resetAccountScopedState` for React Compiler immutability.
- **Track 6 (`curriculum-context.ts`):** Added `H` prefix (`H-L1`..`H-L10`) to `formatUnitDisplayCode`.
- **Track 7 (`reading-helpers.ts`):** Removed `もう` from `JP_SINGLE_KANJI_DIRECT_INFLECTION_RE` and guarded `今こう`; merged `終`+`わり` before polite/past endings, `-しそう` before `で`, `か` before `しそう` (`懐かしそうに`); recombined `うなずいて`/`うなずきました` and `いけない` after splitting `〜てはいけない`.
- **Track 8 (`ActiveBloomModal.tsx`, `garden.ts`):** Passed queued waiting plant targets alongside picked seeds in `handleConfirmPlant` so dual-bloom harvests both languages together; snapshotted `preStep2PrimaryStage` and materialized undefined `secondaryStage` before the Step 2 JP/FR bloom migration loop.

### Per-Track Clean Streaks Entering Round 36 (`157ce27`)
- **Track 5 (API Routes & Security):** **3 / 3 GRADUATED** (skipped)
- **Track 1 (Study UI):** **2 / 3** (Round 36 **3/3 GRADUATION CANDIDATE**)
- **Track 2 (Study Logic & FSRS):** **1 / 3** (Round 36 `2/3` candidate)
- **Track 4 (Sync, Storage, Backups & DB):** **1 / 3** (Round 36 `2/3` candidate)
- **Tracks 3, 6, 7, 8:** **0 / 3** (Round 36 `1/3` candidates)

---

## Round 36 Restart at `f812995` (after quota stall & 19 upstream commits `c53d624..f812995`)

- Previous Round 36 Wave 1 at `157ce27` hit individual quota exhaustion before producing results and was cleaned up.
- Fast-forwarded `main` cleanly from `157ce27` to `f812995` (19 upstream commits touching Tracks 1, 2, 3, 4, 5, 6, and 8; Track 7 untouched at `0/3`).
- Added new file `src/lib/nuance-diff.ts` to Track 2 scope.
- **Per-track streaks reset entering Round 36 (`f812995`):** All 8 tracks (`1`–`8`) are **`0 / 3`** (including Track 5, touched in `src/app/api/sync/docs/route.ts` by `0cb21c1`).

### Round 36 Fixes (Committed & Pushed at `682a5d7`, 93 test files / 623 tests passing, 0 lint errors / 7 warnings)
- **Track 1 (`RubyText.tsx`, `StudyStream.tsx`, `ProductionFeedbackCard.tsx`, `extra-cards/page.tsx`):** Added full-sentence `highlightRange` rendering to `RubyText` and wired it into `StudyStream` so JP nuance diffs keep accurate furigana; aligned `normalizeProductionForCompare` with `matchesSampleAnswerExactly` on commas and `œ`/`æ` so clean passes show praise instead of "Another way:"; anchored extra-cards language dropdown to `left-0` when search is hidden, switched outside-click listener to `pointerdown` with null-ref guard, and added `Escape` dismissal for row action menus.
- **Track 2 (`minor-slips.ts`, `nuance-diff.ts`, `kanjivg.ts`, `furigana.ts`):** Required `hasTypedKanji !== hasCorrectedKanji` (preserving wrong JP homophone kanji) and added adjacent equal context for okurigana-bearing stems in `computeInlineSentenceDiff`; guarded JP suffix kanji pullback in `computeNuanceOptionDiffs` when preceded by non-kanji; compared raw normalized vs bbox-aligned strokes in `validateKanjiFreestyle` stroke-count-mismatch diagnosis and removed em-dash; stopped prepending `KANA ` to `Hiragana`/`Katakana` in `summarizeUnlockedCurriculum`.
- **Track 3 (`NookProvider.tsx`):** Deduplicated lesson milestone blooms across legacy `M-L#`/`K-L#`/`H-L#` codes; cleared stale `LAST_REP_UNDO_KEY` on hydration and cloud v4 migration; preserved `pendingLocalGardenMigRef` when cloud migration persistence fails.
- **Track 4 (`sync.ts`, `doc-sync-runner.ts`):** Surfaced `gardenScaleMigrated` and `gardenScaleMigrationPending` from `loadOrBootstrapCloudState`; separated `storedCursorByDoc` from `existingCursor` during `reset: true` so untouched failed docs keep their persisted cards in `allSavedDocItems`, added `skipResetDocIds` and `persistedDocIds` on 401/403, and updated the reset failure retry message.
- **Track 5 (`api/sync/docs/route.ts`):** Passed `skipResetDocIds` on Service Account fallback after a mid-run 401/403 and exposed `failedExtractions` in the JSON response.
- **Track 6 (`curriculum-syllabus.ts`, `curriculum-context.ts`, `openrouter.ts`):** Blocked `hiragana`/`katakana` from routing to MNN in `resolveUnitIdFromCode`; fixed `KANA ` prefix in `formatUnitDisplayCode`; updated offline essay fallback `〜ので` from `MNN L26` to `MNN L39`; fixed 2 em-dash violations in `openrouter.ts`.
- **Track 7 (`reading-helpers.ts`):** Restored godan `-mu` volitional `もう` for verified verb stems; trimmed consumed `て` from `parts[i + 1]` on `うなずい` + `てく` to eliminate overlapping segments; completed `うなず` (`か`/`き`/`てい`) and `いけない` (`いけま`/`いけなか`/`いけません`) continuations.
- **Track 8 (`LessonPracticeDeck.tsx`, `settings/page.tsx`, `about/page.tsx`):** Wired `RubyText` `highlightRange` into `LessonPracticeDeck`; gated `replaceDocItems` on `mode === "live" && failedExtractions === 0`; replaced 3 `&` ampersands with `and`; updated stale `M-L5` expectation to `MNN L5` in `round7-pt-localization-fixes.test.ts`.

### Per-Track Clean Streaks Entering Round 37 (`682a5d7`)
- **Tracks 1–8:** All **0 / 3** (all 8 tracks received fixes in Round 36)

---

## Round 37 (Committed & Pushed at `ac29b37`, 93 test files / 623 tests passing, 0 lint errors / 7 warnings)

### Audit Results
- **Track 2 (`Study Logic & FSRS`):** `NO BUGS FOUND` → **1 / 3 CLEAN** (untouched)
- **Track 8 (`Garden, Orchard, Calendar, Lessons, Settings & Data`):** `NO BUGS FOUND` → **1 / 3 CLEAN** (untouched)
- **Track 1 (`ProductionFeedbackCard.tsx`):** `isSameProductionAnswer` now delegates to `matchesSampleAnswerExactly` first so exact-match passes never diverge on punctuation spacing, mid-sentence punctuation, or internal quotes.
- **Tracks 3 & 4 (`NookProvider.tsx`):** Immediately enqueues `gardenScaleMigrationPending` mutations into IndexedDB inside `syncDownForUser` (before the `localMutationEpochRef` retry check) and keeps `syncStatus` non-synced while queued; defers clearing `pendingLocalGardenMigRef` / `PENDING_GARDEN_MIG_STORAGE_KEY` until async IndexedDB enqueue succeeds; isolates `removeItem(LAST_REP_UNDO_KEY)` in its own `try/catch` before `setItem`.
- **Tracks 4 & 5 (`doc-sync-runner.ts`, `api/sync/docs/route.ts`):** Keeps `doc_sync_cursors` untouched on partial-chunk `reset: true` failures; splits `fullyPersistedDocIds` vs `partiallyPersistedDocIds` and carries `newlyAddedCount` / `docsChecked` across the Service Account 401/403 fallback, skipping re-fetching fully persisted docs and avoiding a false HTTP 502.
- **Track 6 (`curriculum-syllabus.ts`, `ask-lesson-links.ts`, `openrouter.ts`):** Added canonical `D#-U#` / `Défi D#-U#` matching to syllabus lookup and Ask lesson pills; split offline essay fallback into `〜と思っています (MNN L31)` vs `〜と思います (MNN L21)`.
- **Track 7 (`reading-helpers.ts`, `WatchShelfPanel.tsx`):** Suppressed detached `てくれます`/`てくれません`/`てくれませんでした`/`てくれましょう`/`てくれない` forms, added `なく`/`なくて` and `たん` + copula continuations for `いけ`/`うなずか`/`うなずいてい`, and replaced hardcoded `"Done"` / `"Feitos"` with `t.desk.archive`.

### Per-Track Clean Streaks Entering Round 38 (`ac29b37`)
- **Track 2 (Study Logic & FSRS):** **1 / 3** (Round 38 `2/3` candidate)
- **Track 8 (Garden, Orchard, Calendar, Lessons, Settings & Data):** **1 / 3** (Round 38 `2/3` candidate)
- **Tracks 1, 3, 4, 5, 6, 7:** **0 / 3** (Round 38 `1/3` candidates)

---

## Round 38 (`ac29b37` → `7563485`, 2026-12-17)

- **Verification:** `pnpm typecheck && pnpm build && pnpm lint && pnpm test` passed (`0` errors, `7` pre-existing warnings; **94/94** test files, **633/633** tests).
- **Commit:** `7563485` (`fix: resolve Round 38 audit bugs across Tracks 3-8`) pushed to `origin/main`.
- **Tracks untouched:** Track 1 (`NO BUGS FOUND` → **1/3**), Track 2 (`NO BUGS FOUND` → **2/3**).

### Fixes Applied
1. **Track 3 / 4 — Offline queue persistence & `subSeq` ordering (`src/lib/storage/offline-queue.ts`, `src/context/NookProvider.tsx`):**
   - Added integer `subSeq?: number` tie-breaker in `compareOfflineMutations` (avoids IEEE-754 precision loss at `Date.now() * 1000` scale).
   - Changed `enqueueOfflineMutation` to return `Promise<boolean>` (`true` when persisted to IndexedDB, `false` when stored in volatile `memoryQueue`, preserving the non-throwing contract).
   - In `persistCloudMutations`, deferred clearing `pendingLocalGardenMigRef` / `PENDING_GARDEN_MIG_STORAGE_KEY` until all mutations persist durably to IDB (or until `flushOfflineQueue` returns `remainingCount === 0`), guarded by `restoreEpochRef` and `restoringBackupRef`.
   - In `syncDownForUser`, captured `pullRestoreEpoch` and `pullBaseSeq` before `loadOrBootstrapCloudState`, added `isPullAborted()` checks (cleaning up partially enqueued migration mutations on user switch or restore), ordered migration mutations with `seq: pullBaseSeq` + `subSeq: idx`, checked `enqueueOfflineMutation`'s boolean return, and deferred `clearRepUndo()` until after the `localMutationEpochRef` check.
2. **Track 4 / 5 — Google Docs SA fallback `docsChecked` double-count (`src/lib/doc-sync-runner.ts`, `src/app/api/sync/docs/route.ts`):**
   - Removed `priorDocsChecked` from `runDocsSyncForUser`, `DocSyncRunOutcome`, and `api/sync/docs/route.ts`; incremented `docsChecked` once per skipped doc inside `skipFetchSet.has(doc.id)`.
3. **Track 5 — `/api/read/lookup-word` long `contextSentence` 400 (`src/app/api/read/lookup-word/route.ts`, `src/components/desk/GradedReaderView.tsx`):**
   - Allowed up to `8_000` chars and clamped to `420` chars in Zod schema (matching `watch-quiz/route.ts`), and sliced `contextSentence` to `420` chars in `handleLookupWord`.
4. **Track 6 — Syllabus shorthand routing & offline essay fallback (`src/lib/ai/curriculum-syllabus.ts`, `src/lib/ai/openrouter.ts`):**
   - Replaced dead `d[1-3]...u` guard and blocked non-MNN shorthand codes (`D2-L36`, `D-L17`, `D3 L12`, `D4-U1 L12`, `K-L5`, `H-L1`, `A-L1`) from falling through to `MNN L#`.
   - Included contracted `ている` forms (`てる`/`てた`/`てます`/`てませ`/`てない`/`てなか`) in `〜と思っています (MNN L31)` and excluded them from `〜と思います (MNN L21)`.
   - Expanded FR `subjonctif passé` regex to all subjunctive auxiliaries (`aie`/`aies`/`sois`/`ayez`/`soyez`) and Unicode-letter participles (`\p{L}+[éeiu]/iu`).
5. **Track 7 — Empty shelf copy & JP segmentation (`src/i18n/en.ts`, `src/i18n/pt.ts`, `src/lib/reading-helpers.ts`):**
   - Updated `emptyUnreadShelf` from `"Done"` / `"Feitos"` to `"Completed"` / `"Concluídos"`.
   - Split `のぶ` before `ら` after kanji (`犍陀多のぶら下がっている`).
   - Expanded `JP_PLAIN_NON_TAPPABLE_RE` and detached kana merger for `てくれ`, `てくれて`, `てくれてい`, `きていなく`, `ていなく`, `しまわ`, plus shipped-reading splits `おいしかった`, `うしろ`, `なつかしそう`, `なつかしかった`, and `なつかしく`.
6. **Track 8 — Garden v3→v4 migration, orphaned PT overlays, singular label & PT naming (`src/lib/garden.ts`, `src/i18n/overlays/pt-vocab-mnn-4.json`, `src/components/settings/KoreaderSettingsCard.tsx`, `src/app/about/page.tsx`):**
   - Removed `if (unbloomed.length === 0) continue;` in `migrateGardenScaleToV2` so leftover `remPts` are always written back to the active plant (added `if (benchLineup.length === 0) continue;`).
   - Deleted 2 orphaned PT overlay entries (`mnn-44-v-mnn-44-v-mitaini-shite-kudasai-2ed`, `mnn-49-v-mnn-49-v-to-iimasu-2ed`).
   - Added singular phrasing for `missingExamples === 1` in `KoreaderSettingsCard.tsx` (PT and EN).
   - Changed PT `transform` label in `about/page.tsx` from `"Transformação"` to `"Reescrita"`.
7. **Tests:** Added `src/lib/__tests__/round38-audit-fixes.test.ts` (10 tests).

### Per-Track Clean Streaks (after Round 38)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | **1 / 3** | Active (2/3 candidate in Round 39) |
| Track 2 | Study Logic & FSRS | **2 / 3** | Active (**3/3 graduation candidate in Round 39**) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `7563485`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `7563485`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `7563485`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `7563485`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `7563485`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `7563485`) |

---

## Round 39 (`7563485` → `c52ed46`, 2026-12-17)

- **Verification:** `pnpm typecheck && pnpm build && pnpm lint && pnpm test` passed (`0` errors, `7` pre-existing warnings; **95/95** test files, **640/640** tests).
- **Commit:** `c52ed46` (`fix: resolve Round 39 audit bugs across Tracks 1, 2, 3, 6, 7, 8`) pushed to `origin/main`.
- **Tracks untouched:** Track 4 (`NO BUGS FOUND` → **1/3**), Track 5 (`NO BUGS FOUND` → **1/3**).

### Fixes Applied
1. **Track 1 — Study UI (`src/components/study/StudyStream.tsx`, `src/components/study/SpeakCard.tsx`):**
   - Updated `wrongInlineDiff` to diff kana-only JP wrong answers against `resolveJapaneseModelKana(resolvedModelAnswer, evalResult.modelAnswerKana)` and skip `computeInlineSentenceDiff` when `diffTarget` contains inline ruby brackets (`[...]`).
   - Replaced undefined `--nook-warning-*` tokens in the Cloze particle typing-hint banner with `--nook-warn-border`, `--nook-warn-soft`, and `--nook-warn`.
   - Filtered starter-seed onboarding pickers by `state.settings.studyLanguages` with singular/plural heading and subtitle copy.
   - In `SpeakCard`, showed `Cancel` whenever `listening` is true (including browser mic mode) and guarded `handlePlayTarget` while recording is active.
2. **Track 2 — KanjiVG singular stroke wording (`src/lib/kanjivg.ts`):**
   - Used singular `"stroke"` when `geom.strokes.length === 1` in `validateKanjiFreestyle` mismatch messages.
3. **Track 3 — Service Worker offline-queue ordering (`public/sw.js`):**
   - Mirrored the `subSeq` tie-breaker inside `listQueuedOfflineMutations` so Round 38 migration batches sharing `seq` replay in deterministic order during Background Sync.
4. **Track 6 — AI fallback, syllabus routing & Ask log localization (`src/lib/ai/openrouter.ts`, `src/lib/ai/curriculum-syllabus.ts`, `src/lib/ask-logs.ts`, `src/context/AskProvider.tsx`, `src/components/AskDrawer.tsx`):**
   - Added `てまし` and `てて` to MNN L31 `〜と思っています` and excluded them from MNN L21 `〜と思います`.
   - Anchored the FR `subjonctif passé` offline fallback regex with accented `ée?s?`, irregular/short participles, non-participle exclusions, and `(?!\p{L})` so present-subjunctive adjectives/nouns are no longer tagged.
   - Required a separator when omitting the unit keyword after `defi` (`Défi 12` no longer splits into `defi-1-2`), accepted `unit|unite|unidade` after `d[1-3]` (`D3 Unit 5`), extended `\bd\d*`, and blocked spaced/lesson-keyword `K`/`H`/`A` shorthand.
   - Added `DEFAULT_ASK_LOG_TITLE_EN`, `DEFAULT_ASK_LOG_TITLE_PT`, and `formatAskLogTitle` in `ask-logs.ts`; passed `locale` from `AskProvider.tsx` and formatted Ask log titles for search, display, and rename in `AskDrawer.tsx`.
5. **Track 7 — JP segmentation (`src/lib/reading-helpers.ts`):**
   - Enabled `てくれてい` + `たん` + copula merging and expanded `JP_PLAIN_NON_TAPPABLE_RE` for bare `てくれてい`, `てくれていたん…`, bare `なく` (`なくて?`), `なかろう`, and `おいた`/`おいて`/`おいたら`/`おいたり`.
   - Guarded `しまわ`/`てくれてい`/`てくれ` + `なか` merges on following `っ` or `ろう`, and merged `なか` + `ろう`.
   - Extended `おい` merger for `しく`, `しそう`, `し` + `^そう`, and post-`て`/`で` `た`/`て`/`たら`/`たり` (plus added `いた|いて` to `JP_TE_AUX_SPAN_RE`).
   - Merged `う` + `ご` + `^めい` + `る`/`た`/… so `うごめいている` no longer leaks `めいてい`.
6. **Track 8 — Orchard/Garden modal copy & LessonPracticeDeck mirrors (`src/components/garden/ActiveBloomModal.tsx`, `src/app/garden/page.tsx`, `src/components/lessons/LessonPracticeDeck.tsx`):**
   - Fixed plural and PT gender agreement (`maracuja`, `caju`, `strawberry`) in the Orchard harvest modal.
   - Switched Garden Full Bloom modal subtitle based on `pickCount` (`dualBloomSub`, `bloomSub`, or singular/plural Potting Bench / Bancada message), and updated the garden harvest button to `"Harvest and plant next"` / `"Colher e plantar próxima"` when queued.
   - Mirrored the `--nook-warn-*` token fix and `resolveJapaneseModelKana` / ruby-bracket `wrongInlineDiff` fix in `LessonPracticeDeck.tsx`.
7. **Tests:** Added `src/lib/__tests__/round39-audit-fixes.test.ts` (7 tests).

### Per-Track Clean Streaks (after Round 39)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `c52ed46`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `c52ed46`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `c52ed46`) |
| Track 4 | Sync, Storage, Backups & DB | **1 / 3** | Active (2/3 candidate in Round 40) |
| Track 5 | API Routes & Security | **1 / 3** | Active (2/3 candidate in Round 40) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `c52ed46`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `c52ed46`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `c52ed46`) |

---

## Round 40 (`c52ed46` → `7fffd40`, 2026-12-17)

- **Verification:** `pnpm typecheck && pnpm build && pnpm lint && pnpm test` passed (`0` errors, `7` pre-existing warnings; **96/96** test files, **645/645** tests).
- **Commit:** `7fffd40` (`fix: resolve Round 40 audit bugs across Tracks 1, 3, 4, 6, 7`) pushed to `origin/main`.
- **Tracks untouched:** Track 5 (`NO BUGS FOUND` → **2/3**), Track 2 (`NO BUGS FOUND` → **1/3**), Track 8 (`NO BUGS FOUND` → **1/3**).

### Fixes Applied
1. **Track 1 — SpeakCard mic/TTS guard & cancel transcript (`src/components/study/SpeakCard.tsx`):**
   - Guarded `handlePlayTarget` on `voiceRecRef.current || startingMicRef.current` as well, and stopped any active TTS right after `startVoiceRecording()` resolves.
   - Cleared interim `transcript` via `setTranscript("")` in `handleCancelRecording`.
2. **Track 3 — Sign-out IDB cleanup & offline fallback account switch (`src/context/NookProvider.tsx`):**
   - In `getUser()` offline fallback, applied the same `switchedAccount` / `isNewSessionUser` reset, `writeCachedCloudUser`, and `scheduleAccountIndexedDbCleanup` guards as the online branch.
   - In `signOutCloud`, captured `signedOutUserId`, reset `syncStatus` / `syncError` synchronously alongside `setCloudUser(null)`, and enqueued IndexedDB cleanup *before* awaiting `client.auth.signOut()` (handling concurrent sign-in safely and awaiting the cleanup promise afterward).
3. **Track 4 — Migration queue overwrite & backup deduplication (`src/lib/supabase/sync.ts`, `src/lib/backup.ts`):**
   - In `upsertUserSettings`, guarded `koreaderSettingsField === "gardenScaleVersion"` writes to `_gardenWaitingQueue` on `cloudScaleVer === undefined || cloudScaleVer < targetScaleVer`.
   - In `parseBackupPayload`, deduplicated `gardenBlooms` by trimmed `id` with collision-free synthetic `restored-<n>` fallback IDs, and deduplicated `compositions` by non-empty trimmed `id`.
4. **Track 6 — FR `subjonctif passé` offline fallback regex (`src/lib/ai/openrouter.ts`):**
   - Replaced leading `\b` with `(?<!\p{L})`, allowed 0–2 intervening negation/adverb words, and extended the non-participle exclusion list (`tort`, `envie`, `droit`, `fort`, `ainsi`, `jamais`, `parfois`, `pitié`, `vert`, `bleu`, `gris`, `fou`, `mou`, `minuit`).
5. **Track 7 — JP reader segmentation (`src/lib/reading-helpers.ts`, `src/components/desk/GradedReaderView.tsx`):**
   - Added `precededByTeDe` option to `segmentJpPlainTappableWords` and passed it from `GradedReaderView.tsx` when `kIdx > 0 && /[てで]$/.test(kanaTokens[kIdx - 1].text)`; added `ておいて` to `JP_VERB_TAIL_RE`.
   - Extended `JP_PLAIN_NON_TAPPABLE_RE` and mergers for `おいたん…`, humble `おり…` (after `て`/`で`), `うごめい` / `うごめいてい` (`ま` + `JP_MASU_SUFFIX_RE`, `なか` + `っ`, `うごめいていません` + `でした`), `おりません` + `でした`.
   - Added cross-morpheme splits for `のむ` + `こう` and `たね`/`たよ` after `っ`/`れ`, plus merges for `む` + `こう`, `ま` + `ぶ` + `しく`, post-`乗り` `おく` + `れ` (+ `て`/`た`/`たら`/`たり`), and kanji + `ま`/`ら` + `しく`.
6. **Tests:** Added `src/lib/__tests__/round40-audit-fixes.test.ts` (5 tests).

### Per-Track Clean Streaks (after Round 40)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `7fffd40`) |
| Track 2 | Study Logic & FSRS | **1 / 3** | Active (2/3 candidate in Round 41) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `7fffd40`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `7fffd40`) |
| Track 5 | API Routes & Security | **2 / 3** | Active (**3/3 graduation candidate in Round 41**) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `7fffd40`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `7fffd40`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | **1 / 3** | Active (2/3 candidate in Round 41) |

---

## Round 41 (`7fffd40` → `7683eed`, 2026-12-17)

- **Verification:** `pnpm typecheck && pnpm build && pnpm lint && pnpm test` passed (`0` errors, `7` pre-existing warnings; **97/97** test files, **650/650** tests).
- **Commit:** `7683eed` (`fix: resolve Round 41 audit bugs across Tracks 1, 3, 4, 5, 6, 7`) pushed to `origin/main`.
- **Tracks untouched:** Track 2 (`NO BUGS FOUND` → **2/3**), Track 8 (`NO BUGS FOUND` → **2/3**).

### Fixes Applied
1. **Track 1 — `autoPlay` timer guards (`src/components/study/SpeakCard.tsx`, `src/components/study/ListenCard.tsx`):**
   - Guarded `SpeakCard`'s `autoPlay` timeout on `hasPlayedRef`, `browserRecRef`, `voiceRecRef`, and `startingMicRef`, and set `hasPlayedRef.current = true` inside `handleToggleMic`.
   - Re-checked `hasPlayedRef.current` inside `ListenCard`'s `autoPlay` timeout.
2. **Track 3 — `NookProvider` sign-out, IDB cleanup, restore catch & offline fallback (`src/context/NookProvider.tsx`):**
   - Restored `signOutEpoch` and guarded `client.auth.signOut({ scope: "local" })` on `authEpochRef.current === signOutEpoch && !cloudUserRef.current`.
   - Replaced blanket `clearOfflineMutations()` (`store.clear()`) with per-row `removeOfflineMutation` in both `scheduleAccountIndexedDbCleanup` and `signOutCloud`, re-checking `cloudUserRef.current` on each row so a concurrently signed-in user's queued mutations are never wiped (and unified `signOutCloud`'s loop so a mid-loop sign-in still deletes prior-account rows).
   - Added `isRestoreStale()` re-checks after `listOfflineMutations()`, inside the removal loop, and before setting sync state in `restoreBackupState`'s `catch` block.
   - Cleared `syncError` on `switchedAccount` in `getUser()`'s offline fallback, and reported `"offline"` / `"error"` instead of `"local"` whenever `cloudUserRef.current` is set in both the fallback and `.catch()`.
3. **Track 4 / 5 — Backup email filename & backup parser dedup (`src/lib/backup-email.ts`, `src/app/api/backup/email/route.ts`, `src/lib/backup.ts`):**
   - Returned `{ ok: true, filename: prepared.filename }` from `sendBackupEmailViaResend` and returned `filename: result.filename` from `POST /api/backup/email` so `.json.gz` attachments report the right filename.
   - Normalized valid UUIDs to lowercase and rejected `UNSAFE_OBJECT_KEYS` (`__proto__`) for `gardenBlooms` and `compositions` in `parseBackupPayload`, and trimmed `koreaderCards[].external_id` and `id`.
4. **Track 6 — AI fallback, `AiUpstreamError`, TTS, recorder & AskDrawer (`src/lib/ai/openrouter.ts`, `src/lib/audio/tts.ts`, `src/lib/audio/recorder.ts`, `src/components/AskDrawer.tsx`):**
   - Normalized `params.essayText` to NFC before `frChecks` and updated the FR `subjonctif passé` regex with missing intervening adverbs, non-participle exclusions, and `due`/`dus`/`dues`/`tu`.
   - Converted the 7 `!isOpenRouterConfigured()` `throw new Error(...)` checks to `throw new AiUpstreamError(...)` so localized server-configuration messages pass through API routes.
   - Normalized underscore BCP-47 tags (`_`) to `-` and matched exact primary subtags instead of `startsWith` in `tts.ts`.
   - Cached `stopPromise` inside `startVoiceRecording` so re-entrant `stop()` calls return the same promise instead of hanging/leaking.
   - Added Tab / Shift+Tab focus trap and focus restoration on close in `AskDrawer.tsx` (in a dedicated `[askOpen]` effect, with `drawerPanelRef` on `<aside>` and `tabIndex={-1}` on the backdrop).
5. **Track 7 — JP reader segmentation & FR hyphenated words (`src/lib/reading-helpers.ts`, `src/components/desk/GradedReaderView.tsx`):**
   - Honored `options?.precededByTeDe` in the split pass `prevEndsWithTeDe` (`はいけない` → `いけない`).
   - Skipped non-glossary `deferredKanjiReadingStems` colliding across multiple distinct kanji headwords (`やさし`, `とま*`, etc.), added `なれ` and `つかっ` to `JP_AMBIGUOUS_NON_GLOSSARY_KANA_STEMS`, and skipped non-glossary `はじめ + て`, `かえっ + て`, and `どこか` before `どこから`.
   - Added `ておきました`/`ておきます`/`ておきません` to `JP_VERB_TAIL_RE`, extended `JP_TE_AUX_SPAN_RE` `お(...)` with `き...`/`く`/`けば`/`こう`/`かな...`, and merged/suppressed polite `おき` forms after `て`/`で` (including `おきません` + `でした`).
   - Generalized `たね`/`たよ` split stems, dropped `prevContig` for `のむ` + `こう`, added `べた` + `いと` and `そう` + `なお` splits, and merged `しく` when `hasKanji && (curText.endsWith("ま") || curText.endsWith("ら"))` (`彼らしく`).
   - Updated `FR_TAPPABLE_WORD_RE` to allow repeated hyphenated suffixes after 1-letter leading words (`a-t-il`, `a-t-elle`).
6. **Tests:** Added `src/lib/__tests__/round41-audit-fixes.test.ts` (5 tests).

### Per-Track Clean Streaks (after Round 41)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `7683eed`) |
| Track 2 | Study Logic & FSRS | **2 / 3** | Active (**3/3 graduation candidate in Round 42**) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `7683eed`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `7683eed`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `7683eed`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `7683eed`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `7683eed`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | **2 / 3** | Active (**3/3 graduation candidate in Round 42**) |

## Round 42 (`7683eed` → `a57a617`, 2026-12-17)

- **Upstream rebase:** Before pushing, `origin/main` advanced with `3c2c913` (`chore(curriculum,essays,settings): remove Défi 3 U6 de+infinitif cloze cards, add U7 formal letter essay prompt, and remove temporary Re-sync from scratch button`), touching 5 Track 8 files (`src/app/settings/page.tsx`, `src/data/essay-prompts.ts`, `src/data/exercise-variants-active.ts`, `src/data/seed-defi-exercises-2.ts`, `src/i18n/overlays/pt-items-defi.ts`) plus 2 test files. Round 42 was rebased cleanly onto `3c2c913` (`a57a617`) and re-verified.
- **Verification:** `pnpm typecheck && pnpm build && pnpm lint && pnpm test` passed (`0` errors, `7` pre-existing warnings; **98/98** test files, **656/656** tests).
- **Commit:** `a57a617` (`fix: resolve Round 42 audit bugs across Tracks 1, 2, 3, 4, 6, 7`) pushed to `origin/main`.
- **Tracks clean at `7683eed`:** Track 5 (`NO BUGS FOUND` → **1/3**, untouched by `3c2c913` and `a57a617`), Track 8 (`NO BUGS FOUND` → reached **3/3**, then reset to **0/3** because upstream `3c2c913` modified Track 8 files).

### Fixes Applied
1. **Track 1 — `ListenCard` autoplay cleanup (`src/components/study/ListenCard.tsx`):**
   - Removed redundant `stopAllAudio()` from the `autoPlay` effect cleanup.
2. **Track 2 — `furigana.ts` kanji-only set (`src/lib/furigana.ts`):**
   - Required `KANJI_CHAR_RE.test(payload.targetKanji)` in `getStudiedBkbKanjiSet` and `getBkbKanjiUnitCodeMap` so kana drawing cards are excluded.
3. **Track 3 — `NookProvider` sign-out, sync & restore guards (`src/context/NookProvider.tsx`):**
   - Ignored `onAuthStateChange` events while `signingOutRef.current && event !== "SIGNED_IN"` (preventing `TOKEN_REFRESHED` resurrection during `signOutCloud`).
   - Cleared `syncError` (`setSyncError(null)`) in `resetAccountScopedState()`.
   - Added offline/error check in `syncDownForUser`'s `catch`.
   - Added `isPreRestoreStale()` and `belongsToRestoreUser` guards in `restoreBackupState`'s pre-restore IDB cleanup loop.
4. **Track 4 — `doc-sync-runner.ts` & `backup.ts` (`src/lib/doc-sync-runner.ts`, `src/lib/backup.ts`):**
   - Preserved unconfigured/archived `doc_sync_cursors` in `baselineExistingItems` on `reset: true` and seeded `allSavedDocItems` with them.
   - Rejected `UNSAFE_OBJECT_KEYS` on `koreaderCards[].external_id` and `id`.
5. **Track 6 — FR `subjonctif passé` regex & TTS `isJa` (`src/lib/ai/openrouter.ts`, `src/lib/audio/tts.ts`):**
   - Added `plus`/`vite`/`nous`/`vous`/`tous`/`sous`/`parmi`/`depuis`/`parfait`/`précis` and `(?!\p{L}+[qg]ues?(?!\p{L}))` exclusions, split `tue?s?` into a separate entry requiring `avoir` or reflexive `être`, and deduplicated `frPatterns`.
   - Updated `isJa` in `speakText` to `getPrimarySubtag(normalizeBcp47(targetBcp47)) === "ja"`.
6. **Track 7 — FR clue spacing & JP reader segmentation (`src/lib/comprehension-evidence.ts`, `src/lib/reading-helpers.ts`):**
   - Normalized `\u202f` and `\r` to `" "` and stripped `:;` in `comprehension-evidence.ts`.
   - Added `っと`/`おくれ` to `JP_PLAIN_NON_TAPPABLE_RE`, splits `っ`+`ちの` and `にし`+`て`/`た`, desiderative/compound/story merges (`食べたい`, `食べていこう`, `聞こえて`/`聞こえてきます`, `折りたた`/`折りたたまれ`/`折りたたまれた`, post-`て`/`で` `おく`+`れ`, `あたたかく`, `ならんで`/`んだ`, `いつでも`), expanded `JP_VERB_TAIL_RE` (`ておきませんでした`/`ておきましょう` and voiced `でおき*`) and `JP_TE_AUX_SPAN_RE` (`くれ...`), and skipped non-glossary `あとで` before `あとです`.
7. **Tests:** Added `src/lib/__tests__/round42-audit-fixes.test.ts` (6 tests).

### Per-Track Clean Streaks (after Round 42 + upstream `3c2c913`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `a57a617`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `a57a617`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `a57a617`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `a57a617`) |
| Track 5 | API Routes & Security | **1 / 3** | Active (**2/3 candidate in Round 43**) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `a57a617`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `a57a617`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (reset from 3/3 by upstream `3c2c913`) |

## Round 43 (`a57a617` → `1f372ca`, 2026-12-17)

- **Upstream rebase:** Before pushing, `origin/main` advanced with `9268ebe` and `559ad43` (Track 8 Défi 3 U6 `discours rapporté au passé` exercises, nuance cards, recaps, and PT overlays). Rebased cleanly onto `559ad43` (`bdb870a`), then fixed 12 `typography-style.test.ts` violations introduced by those upstream commits in `1f372ca`.
- **Verification:** `pnpm typecheck && pnpm build && pnpm lint && pnpm test` passed (`0` errors, `7` pre-existing warnings; **99/99** test files, **668/668** tests).
- **Commits:** `bdb870a` (`fix: resolve Round 43 audit bugs across Tracks 1, 2, 3, 4, 6, 7, 8`) + `1f372ca` (`fix(data,i18n): resolve typography-style violations in Défi 3 U6 cards`) pushed to `origin/main`.
- **Tracks clean & untouched:** **Track 5** (`NO BUGS FOUND` → **`2 / 3`**, graduation candidate in Round 44!).

### Fixes Applied
1. **Track 1 — `DayCompleteCard`, `StudyStream`, `SpeakCard` (`src/components/study/DayCompleteCard.tsx`, `src/components/study/StudyStream.tsx`, `src/components/study/SpeakCard.tsx`):**
   - Passed `gardenWaitingQueue` from `StudyStream` into `DayCompleteCard` and mirrored `ActiveBloomModal` waiting-plant preview rows, bloom subtitles, and dual-bloom target forwarding so Potting Bench plants aren't silently ignored behind a forced seed picker.
   - Passed `onError` to `startVoiceRecording()` in `SpeakCard` to tear down recording timer/state and display localized errors on mid-clip `MediaRecorder` failures.
   - Handled `ev.error` and `hadFatalError` in browser `SpeechRecognition` `rec.onerror`/`rec.onend` so permission/hardware/network errors surface localized copy and never grade truncated interim transcripts.
2. **Track 2 — `vocab-filter.ts` (`src/lib/vocab-filter.ts`):**
   - Excluded kana drawing cards (`!DEDUP_KANJI_REGEX.test(p.targetKanji)`) from `getItemWordAndReading` so single-mora hiragana characters don't pollute `CurriculumVocabIndex` and hide unstudied 1-mora JP vocab (`蚊`, `根`, `湯`, `輪`).
   - Added `UNSAFE_STUDY_ITEM_KEYS` (`__proto__`, `constructor`, `prototype`) rejection on `item.id` and `item.unitId` in `isValidDocSyncStudyItem`.
3. **Track 3 — `NookProvider` sign-out & deferred persist races (`src/context/NookProvider.tsx`):**
   - Tracked `signingOutUserIdRef` during `signOutCloud` and rejected stale `SIGNED_IN` events for the dying user in `onAuthStateChange` (blocking `_recoverAndRefresh()` / `BroadcastChannel` session resurrection while allowing a new user to sign in).
   - Added `isStalePostEnqueue()` guards after `await enqueueAllToIdb()`, in offline checks, and in `catch` inside deferred `persistCloudMutations` so sign-out/restore cannot leave `syncStatus` stuck on `"syncing"`.
4. **Track 4 — `doc-sync-runner.ts`, `backup.ts`, `sync.ts` (`src/lib/doc-sync-runner.ts`, `src/lib/backup.ts`, `src/lib/supabase/sync.ts`):**
   - Re-added failed/unpersisted configured doc items into `baselineExistingItems` when `shouldResetDoc` is true so later same-language docs don't persist duplicates or inflate `newlyAddedCount`.
   - Rejected `UNSAFE_OBJECT_KEYS`/`UNSAFE_SYNC_KEYS` and normalized trimmed `id`/`unitId` across `docSyncCursors` in `backup.ts`, `sync.ts`, and `doc-sync-runner.ts`.
   - Validated `options.replaceStudyCalendarDate` against `/^\d{4}-\d{2}-\d{2}$/` with `Object.hasOwn` checks in `upsertUserSettings`.
5. **Track 6 — Ask pills, syllabus, FR fallback, cached audio, voice quote (`src/lib/ask-lesson-links.ts`, `src/lib/ai/curriculum-syllabus.ts`, `src/lib/ai/openrouter.ts`, `src/lib/audio/cached-audio.ts`, `src/context/AskProvider.tsx`):**
   - Added standalone `Défi L#`, `Hiragana L#`, and `Katakana L#` matching in `extractAskLessonPills`.
   - Added standalone `Défi L#` global lesson resolution and `[Défi L#]` annotations/haystack tokens in `lookupCurriculumSyllabus`.
   - Extended offline FR grading checks for elided `qu'` clauses (`bien qu'`, `quoiqu'`, `étonne qu'`, `surprend qu'`, `scandaleux qu'`) and pronominal/clitic `après + infinitif passé`.
   - Shared `isMissingSource()` (`audio.error?.code === 4` while online) between `audio.onerror` and `playPromise.catch` in `playCachedAudioOrTts`.
   - Preserved `activeQuote` blockquote prefix in `AskProvider.sendVoiceQuestion`.
6. **Track 7 — Desk reader lookup, JP segmentation, FR tokens, essay boundaries, chat lookup (`src/components/desk/GradedReaderView.tsx`, `src/lib/reading-helpers.ts`, `src/lib/essay-annotations.ts`, `src/components/essays/ChatPracticePanel.tsx`):**
   - Appended leading non-particle `okuriganaScope` as `cacheScope` in `GradedReaderView.handleLookupWord` to prevent cross-word cache poisoning across kanji sharing bare stem furigana (`見[み]`).
   - Replaced blind `{0,5}` compound tail wildcard in `JP_COMPOUND_SPAN_RE` with structured `JP_COMPOUND_TAIL_RE`, leading numeral+counter stripping (`JP_COMPOUND_COUNTER_PREFIX_RE`), and `"茶色い"` in `JP_COMMON_STANDALONE_I_ADJ`.
   - Fixed compound verb `って`/`んで` stem merges (`JP_GA_TTE_STEM_RE`, `微笑んで`), `づ` okurigana bridging (`気づきました`, `気づいたらしいよ`), shipped-story kana merges (`子ぎつね`, `きもちよさそう`, `たたいて`, `ぷつり`, `ぬすっと`, `ぎつね`, `めいちゃん`, `おばあちゃん`, `けむり`, `ちかづけました`, `たまらなくなった`, `いき+ます`, `っていう`), and non-glossary guards for auxiliary `なくなる` and exclamation `しまった`.
   - Updated `FR_TAPPABLE_WORD_RE` to keep French apostrophe compounds (`aujourd'hui`, `quelqu'un`, `jusqu'à`/`au`/`aux`, `presqu'`, `entr'`) intact and skip broken elided stems (`qu`, `lorsqu`, `jusqu`).
   - Enforced per-edge Latin word boundaries on multi-word corrections in `segmentEssayWithCorrections`.
   - Normalized French apostrophes and stripped leading elisions as offline lookup fallback in `ChatPracticePanel.handleTapWord`.
7. **Track 8 — `LessonPracticeDeck` & upstream Défi 3 U6 typography (`src/components/lessons/LessonPracticeDeck.tsx`, `src/data/{exercise-variants-active,lesson-recaps-defi,seed-defi-exercises-2}.ts`, `src/i18n/overlays/{pt-items-defi,pt-recaps-defi}.ts`):**
   - Removed `-${locale}` from `ListenCard`'s React key and guarded `onAnswered` on `if (revealed) return;` in `LessonPracticeDeck.tsx`.
   - Resolved 12 `typography-style.test.ts` violations (em dashes, prose semicolons, ampersands) in the new Défi 3 U6 exercises/recaps/PT overlays.
8. **Tests:** Added `src/lib/__tests__/round43-audit-fixes.test.ts` (12 tests).

### Per-Track Clean Streaks (after Round 43)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `bdb870a`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `bdb870a`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `bdb870a`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `bdb870a`) |
| Track 5 | API Routes & Security | **2 / 3** | Active (**`3/3` graduation candidate in Round 44**) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `bdb870a`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `bdb870a`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `bdb870a`/`1f372ca`) |

---

## Round 44 — Base `1f372ca` → `7a1497e` (All 8 tracks had verified bugs → all reset to `0 / 3`)
- **Commit:** `7a1497e` (`fix: resolve Round 44 audit findings across all 8 tracks`, 21 files changed, +1060/-130), pushed to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 7 pre-existing warnings); `pnpm test` exit 0 (**100/100 test files, 686/686 tests**).
- **Fixes applied:**
  1. **Track 1 (`DayCompleteCard.tsx`, `SpeakCard.tsx`):** Fixed singular/plural grammar (`"Your next plant on the Potting Bench is ready"`); cleared stale `lastAudioBase64` when starting browser mic and cleared stale `transcript` on fatal `rec.onerror` while guarding AI Retry button on `aiAllowed && lastAudioBase64`.
  2. **Track 2 (`vocab-filter.ts`, `saved-words.ts`, `minor-slips.ts`, `furigana.ts`):** Added structural `payload.options` validation for all languages in `isMalformedNuanceCard` and chunked `normalizeJpKana` via `finalizeJapaneseRomaji` + `toHiragana(..., { passRomaji: true })`; guarded `Array.isArray` on `options`/`variants`/`segments` in `extractItemFrontAndMeaning`; required `hasTyped && hasCorrected` before coalescing across whitespace in `computeInlineSentenceDiff`; added `["を通っ", "通", "とお"]` to `SENTENCE_FURIGANA_ENTRIES`.
  3. **Track 3 (`NookProvider.tsx`):** Refactored IndexedDB cleanup into `scheduleAccountIndexedDbCleanup(departingUserId, clearBackups)` across all 5 auth-transition call sites and cleared `signingOutUserIdRef.current = null` as soon as `client.auth.signOut()` finishes (before awaiting `cleanupPromise`) so immediate same-user re-sign-in is never dropped.
  4. **Track 4 (`backup.ts`, `sync.ts`, `backup-email.ts`):** Trimmed & validated `unitStates`/`reviewStates` keys against blank/`UNSAFE_OBJECT_KEYS`, validated & trimmed `extraItems[].unitId`, `language`, and `exerciseType` (`VALID_STUDY_EXERCISE_TYPES`); trimmed/deduped/validated `unitId` across `loadOrBootstrapCloudState`, `upsertUnitStatesBatch`, `upsertUnitState`, `fetchCloudBackupPayload`, and `sanitizeReaderVocabItem`; localized PT `too_large` alert email (`"Perguntar ao nook"`).
  5. **Track 5 (`src/app/api/read/extract/route.ts`, `src/app/api/sync/offline-replay/route.ts`, `src/lib/article-extract.ts`):** Added BOM / `Content-Type` / `<meta charset>` decoding in `readBoundedNodeText`; tightened `hasValidPayloadShape` and discarded `TypeError` / permanent Postgres data-error poison pills (`22P02`, `23502`, `22001`, `22003`, `22007`, `22008`) / repeated permanent sync errors in `offline-replay`; stripped `<rt>`/`<rp>` ruby furigana with `""` (including HTML5 implicit closing) in `article-extract.ts` without splitting Japanese words.
  6. **Track 6 (`ask-lesson-links.ts`, `AskDrawer.tsx`):** Extended `LESSON_REF_RE` for `Défi X UY (Défi L#)` / `(L#)` / `[Défi L#]` and replaced/skipped redundant whole-unit Défi fallback pills before applying `MAX_PILLS_PER_MESSAGE`; prioritized structured origin-key prefixes in `resolveHistoryOriginContext`; added `showLogs, recording` to `AskDrawer` textarea resize deps.
  7. **Track 7 (`essay-annotations.ts`, `GradedReaderView.tsx`, `reading-helpers.ts`):** Expanded `CJK_CHAR_RE` with `々`/`〆`/`〇`/halfwidth katakana and switched boundary checks to `isNonCjkWordChar`; refined `okuriganaScope` lookahead in `GradedReaderView` and shared `isMissingSource()` in chapter MP3 `playPromise.catch`; improved `splitFrenchSentences` for spaced guillemets, honorifics, opening quotes, and lowercase attributions; fixed `JP_COMPOUND_TAIL_RE` (`に`/`へ` particles, mandatory-suffix `[てで]`, and `JP_ICHIDAN_DIRECT_TAIL_RE` for `流れ出た`); added JP plain kana/katakana merges (`ゴーン`, `やさしく`/`やさしかった`, `なでました`, `くだもの`, `ガタンゴトン`, `じゅわっと`, `すうっと`, `だろう`/`だろうと`) and filtered standalone `ろう`/`ろうと`/`だろう`/`だろうと`.
  8. **Track 8 (`pt-recap-formations.ts`, `exercise-variants-active.ts`):** Added missing PT formation row labels and values for `defi-3-6`; removed unaccented misspellings from `defi36-cloze-time` `acceptedAnswers`.
  9. **Tests:** Added `src/lib/__tests__/round44-audit-fixes.test.ts` (18 tests).

### Per-Track Clean Streaks (entering Round 45)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `7a1497e`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `7a1497e`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `7a1497e`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `7a1497e`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (reset from `2/3`; fixed in `7a1497e`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `7a1497e`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `7a1497e`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `7a1497e`) |

---

## Round 45 — Base `7a1497e` → `118e744` (Track 3 clean at `7a1497e`, then reset by upstream `ff43b65`)
- **Upstream rebase:** Before pushing, `origin/main` advanced with 4 commits (`7a1497e..419a585`):
  - `ff43b65`: Fix cross-device study stream sync and surface sync warnings (`StudyStream.tsx`, `NookProvider.tsx`, `sync.ts`, test).
  - `d8b347b`: Tighten doc-sync Cloze filter/prompt and restore temporary Re-sync from scratch button (`settings/page.tsx`, `openrouter.ts`, `vocab-filter.ts`, test).
  - `7ccb495`: Switch Transform and Produce grading to Claude and enforce UI-language feedback on Wrong (`openrouter.ts`).
  - `419a585`: Revert Kanji Wrong overlay and pass header reveal, lock grade and feedback after checking (`KanjiCanvas.tsx`).
  - Round 45 rebased cleanly onto `419a585` as `17982ef`, followed by `118e744` fixing 2 `typography-style.test.ts` violations introduced by `d8b347b` (`openrouter.ts:1556` em dash, `settings/page.tsx:1191` bare `&`).
- **Commits:** `17982ef` (`fix: resolve Round 45 audit findings across Tracks 1, 2, 4, 5, 6, 7, and 8`, 23 files changed, +1434/-325) + `118e744` (`fix(ai,settings): resolve typography-style violations from upstream doc-sync commit`, 2 files changed, +2/-2), pushed to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 7 pre-existing warnings); `pnpm test` exit 0 (**101/101 test files, 709/709 tests**).
- **Tracks clean at `7a1497e`:** Track 3 (`NO_BUGS_FOUND` → reached `1/3`, untouched by `17982ef`/`118e744`, then reset to `0/3` because upstream `ff43b65` modified `src/context/NookProvider.tsx`).
- **Fixes applied:**
  1. **Track 1 (`KanjiCanvas.tsx`):** Branched PT wrong-check feedback on `autoGuided` (`"Siga o guia ou tente de novo."` when `autoGuided` is true; `"Tente de novo ou ative o guia."` when false).
  2. **Track 2 (`vocab-filter.ts`, `saved-words.ts`, `furigana.ts`, `exercise-variants.ts`, `fsrs.ts`, `saved-for-later.ts`, `minor-slips.ts`):** Guarded non-string term fields in `vocab-filter.ts` + exported `hasValidStudyItemTermFields` wired into `isValidDocSyncStudyItem`; hardened null/non-string/unknown payloads in `saved-words.ts`; added `["で降り", "降", "お"]` and polyphonic `空く` entries in `furigana.ts`; guarded non-array `variants`/`options` and prototype keys in `exercise-variants.ts`; skipped unsafe keys and non-object entries in `fsrs.ts` (`shiftReviewsForTripResume`) and `saved-for-later.ts` (`getActiveSkippedStudyCards`); made whitespace diff trimming symmetric and lossless in `minor-slips.ts` while preventing whitespace-only `replace` ops in coalescing.
  3. **Track 4 (`backup.ts`, `sync.ts`):** Tightened `clampNonNegInt`, trimmed/validated `defi*Lessons` maps, and wired `hasValidStudyItemTermFields` into `backup.ts`; trimmed, validated, and deduplicated `item_id` across `sync.ts` review loaders/upserts/pruning.
  4. **Track 5 (`offline-replay/route.ts`, `article-extract.ts`, `read/extract/route.ts`):** Fixed `savedForLaterDelta`/`deletedItemDelta` scalar-string validation in `offline-replay`; stripped HTML comments before title extraction and ran `stripNonContentTags` on `<h1>` titles in `article-extract.ts`; tightened `sniffHtmlMetaCharset` `direct` regex so quoted attributes and `;`-terminated unquoted charsets parse cleanly.
  5. **Track 6 (`AskDrawer.tsx`, `curriculum-syllabus.ts`, `ask-logs.ts`, `openrouter.ts`):** Resolved `koreader:` items via `koreaderCards` and prioritized `study:`/`practice:` origin keys in `AskDrawer`; added FR bare `L#`/numeric fallback via `getDefiUnitIdByGlobalLesson` in `resolveUnitIdFromCode`; unwrapped leading `"> "` markdown quotes in `deriveAskLogTitle`; fixed upstream `d8b347b` em dash in `openrouter.ts`.
  6. **Track 7 (`reading-helpers.ts`):** Kept JP quoted `！`/`？` + `と`/`って` in sentence splits; fixed FR single-letter initials, dialogue attributions, and short fragments in `splitFrenchSentences`; added shipped-story kana merges (`おっかあ`, `にゃあ`, `じんわり`, `あっと`, `あっという`); gated polite `-ます` extraction so godan `-ます` dictionary verbs fall through to `-す`; enabled 2-char glossary kana verbs; fixed `[てで]` → `て` in `JP_COMPOUND_TAIL_RE`; added godan `-る`/`-う` `e_stem` and ichidan/1-kanji bare ren'youkei before punctuation; handled FR reflexive `se `/`s'` glossary verbs, `-oyer`/`-uyer`/`-ayer` stems, and finite verb / conjunction-clitic guards in `isPrecededByFrenchNominalDeterminer`.
  7. **Track 8 (`src/i18n/types.ts`, `src/i18n/localize.ts`, `pt-items-mnn-1.ts`, `pt-items-mnn-2.ts`, `learned-kanji-dict.ts`, `settings/page.tsx`):** Added `baseVerb` PT overlay support and localized all 43 JP Cloze English `baseVerb` cues into PT-BR; synced all 137 `learned-kanji-dict.ts` entries to canonical `BKB L#` / earliest `MNN L#`; fixed upstream `d8b347b` ampersand in `settings/page.tsx`.
  8. **Tests:** Added `src/lib/__tests__/round45-audit-fixes.test.ts` (20 tests).

### Per-Track Clean Streaks (entering Round 46 at `118e744`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `17982ef` + upstream `ff43b65`/`419a585`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `17982ef` + upstream `d8b347b`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (clean at `7a1497e`; reset by upstream `ff43b65`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `17982ef` + upstream `ff43b65`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `17982ef`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `17982ef`/`118e744` + upstream `d8b347b`/`7ccb495`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `17982ef`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `17982ef`/`118e744` + upstream `d8b347b`) |

---

## Round 46 — Base `118e744` → `9f2c4cd` (34 verified bugs fixed across all 8 tracks)
- **Upstream rebase:** Before pushing, `origin/main` advanced with 1 commit (`e73edd6`: `Batch Google Docs re-sync with time-budget checkpoints to prevent 60s timeout`, touching `src/app/api/sync/docs/route.ts`, `src/app/settings/page.tsx`, `src/lib/ai/openrouter.ts`, `src/lib/doc-sync-runner.ts`). Resolved the single conflict in `src/app/settings/page.tsx` cleanly (keeping `e73edd6`'s 12-batch loop + our `data.mode === "live"` guard) and re-ran the full verification suite.
- **Commit:** `9f2c4cd` (`fix: resolve Round 46 audit findings across all 8 tracks`, 19 files changed, +1832/-451), pushed to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 7 pre-existing warnings); `pnpm test` exit 0 (**102/102 test files, 721/721 tests**).
- **Fixes applied:**
  1. **Track 1 (`StudyStream.tsx`, `DayCompleteCard.tsx`, shared `src/i18n/localize.ts`):** Extracted `localizeSyncError`/`localizeKnownSyncError`/`isBrowserNetworkErrorText` and localized `StudyStream`'s sync warning tooltip; replaced hardcoded `amber-*`/`dark:text-amber-400` classes with Nook theme CSS variables; passed reusable `syncWarning` pill into `DayCompleteCard`; formatted reader-vocab items as `${language} Stories/Histórias` in Ask context instead of raw `"reader-vocab"` slug; fixed PT singularization (`1 restante hoje` vs `N restantes hoje`) on queue counter tooltip/`aria-label`.
  2. **Track 2 (`vocab-filter.ts`, `furigana.ts`):** Guarded `typeof item.id === "string" && item.id.startsWith("doc-")` in `isMalformedClozeCard` and required Unicode word boundaries (with `nous`/`vous` reflexive exemption on `before`) for FR doc-sync Cloze boundary checks; added 5 rendaku entries (`ガス会社`, `デザイン会社`, `旅行会社`, `かぜ薬`, `風邪薬`) to `SENTENCE_FURIGANA_ENTRIES`.
  3. **Track 3 (`NookProvider.tsx`):** Added `syncDownInFlightForUserRef` to deduplicate concurrent visibility/focus/boot foreground syncs and reset `lastVisibilitySyncRef` on account reset/offline/error; reconciled `writeLocalPinnedStudyCards` on abort/retry after `loadOrBootstrapCloudState`; moved `safeListOfflineMutations()` read before `localMutationEpochRef` gate and settled `syncStatus` out of `"syncing"` on max-attempt exhaustion; threw on `!res.ok` in `/api/ai/status` check and added `"online"` retry listener; cleared `syncError` on offline transitions when `!restoreFailedRef.current`; derived `isSyncOffline` so `koreaderCards` fetch effect does not re-fire on every `"syncing"`/`"synced"` toggle.
  4. **Track 4 (`sync.ts`, `backup.ts`):** Tightened `sanitizeReaderVocabItem` (`trim()`, unsafe-key check, non-array payload, term fields) and trimmed/guarded reader-vocab, custom-reading, custom-video, and Ask-log batch upserts/deletes + canonical kept IDs for `syncRestoredBackupToCloud` pruning; sorted `doc_sync_cursors` by `doc_id` and ran `deduplicateExtractedDocItems` in `fetchCloudBackupPayload` + filtered unsafe keys in `normalizeDocSyncCursorRows`; required `typeof rawActive?.stage === "number"` for `gardenActive.stage` in `backup.ts`.
  5. **Track 5 (`src/app/api/read/extract/route.ts`, `src/lib/article-extract.ts`):** Fixed quote-aware `httpEquivA`/`httpEquivB` regexes in `sniffHtmlMetaCharset`; folded HTML comment stripping (including `<!-->`/`<!--->`) into `stripNonContentTags`'s single left-to-right scan, ran hidden-tag + comment pre-pass before title extraction, and replaced raw `.indexOf(">")` with `findOpeningTagEnd`.
  6. **Track 6 (`AskDrawer.tsx`, `curriculum-syllabus.ts`, `AskProvider.tsx`):** Added `detailCloze` segmented rendering in `AskDrawer` so JP trailing kanji + `[ blank ]` never parses as inline ruby; normalized `[-']+` to spaces before `finalizeJapaneseRomaji` and enforced word boundaries for alphanumeric Latin tokens in `lookupCurriculumSyllabus`; cleared `quotedText` inside `AskProvider.openLogEntry`.
  7. **Track 7 (`reading-helpers.ts`, `GradedReaderView.tsx`):** Tightened FR verb stem extraction (`hasLeadingArticle`, conjugation group, 8-char suffix validation, `FR_UNAMBIGUOUS_VERB_SUFFIX_RE` on suffix, gated `FR_CONJ_BEFORE_CLITIC`); gated JP 2-char kana glossary verbs on English `to ...`, enforced leading boundary, and enabled 2-char `-る` verbs; expanded FR `un(e)`, `(e)` parenthetical, plural/feminine forms, and `soudre`; added `〜しない` `suru` stems, `JP_IE_COL_RE` bare continuative, curated compound stems, and 13 shipped-story `!hasKanji` kana merges + `ね`/`ぼうし` split; raised `plainContext` slice to `420` and extended `FR_TAPPABLE_WORD_RE` in `GradedReaderView.tsx`.
  8. **Track 8 (`settings/page.tsx`, `LessonPracticeDeck.tsx`, `jp-counters.ts`):** Reset `confirmResetDocs` on account switch and gated `mergeSyncedDocItems` on `data.mode === "live"`; gated `LessonPracticeDeck` Context and Example controls on `hasContext`/`hasExample`; extended `JpCounterClozePrompt` and added `COUNTER_HINT_OVERRIDES` (ordinals, month names, singular `1`, PT feminine `quantas`, interrogatives).
  9. **Tests:** Added `src/lib/__tests__/round46-audit-fixes.test.ts` (12 tests).

### Per-Track Clean Streaks (entering Round 47 at `9f2c4cd`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `9f2c4cd`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `9f2c4cd`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `9f2c4cd`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `9f2c4cd` + upstream `e73edd6`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `9f2c4cd` + upstream `e73edd6`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `9f2c4cd` + upstream `e73edd6`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `9f2c4cd`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `9f2c4cd` + upstream `e73edd6`) |

---

## Round 47 — Base `9f2c4cd` → `55bf9d9` (37 verified bugs fixed across all 8 tracks)
- **Commit:** `55bf9d9` (`fix: resolve Round 47 audit findings across all 8 tracks`, 22 files changed, +1379/-303), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 7 pre-existing warnings); `pnpm test` exit 0 (**103/103 test files, 736/736 tests**).
- **Fixes applied:**
  1. **Track 1 (`StudyStream.tsx`, `KanjiCanvas.tsx`, `ListenCard.tsx`, `SpeakCard.tsx`):** Hardened all card renderers, check handlers, edit defaults, Ask context label, `KanjiCanvas` `promptMeaning`, `ListenCard` variants/distractors/audioText, and `SpeakCard` `targetText`/`englishGloss`/`acceptedKeywords` against partial/malformed `StudyItem` payloads accepted by `backup.ts`/`vocab-filter.ts`.
  2. **Track 2 (`saved-for-later.ts`, `fsrs.ts`, `defi-lessons.ts`):** Validated ISO dates and trimmed IDs in `applySavedForLaterDelta`, sanitized `savedForLater` in `encodeSavedForLaterForDb`, rejected non-string/non-boolean/non-finite fields in `applySkippedStudyCardsDelta`, floored fractional timestamps before `> 0` in `sanitizeStudyStreamLock`, rejected null/boolean/array coercion and untrusted raw key spreads in `hydrateCard` and `sanitizeWeakSpotMemory`, and trimmed/sanitized keys and indices in `sanitizeDefiLessonIndexMap` and `encodeDefiLessonsForDb`.
  3. **Track 3 (`NookProvider.tsx`):** Added `koreaderCardsInFlightRef` so failed initial `/api/cards` fetches retry after `syncDownForUser` succeeds; serialized post-`MAX_PULL_ATTEMPTS` `syncStatus` settlement on `enqueueCloudWork` with `exhaustedEpoch`, `user.id` filter, and `setSyncError(null)`; reconciled `writeLocalPinnedStudyCards` in `syncDownForUser`'s `catch` and early abort paths; switched `syncDownInFlightForUserRef` to per-invocation `syncDownInFlightTokensRef` `Map`; added `retryOnFinish` + `visibilitychange` retry to `/api/ai/status` effect.
  4. **Track 4 (`doc-sync-runner.ts`):** Gated `hasMore` on actual persisted progress (`madeProgress`) and only accumulated `docRemainingBlocks` when `persisted`; deferred subsequent docs cleanly before wave 0 when `timeBudgetMs` elapsed during fetch after persisting an earlier doc; distinguished `keptExistingDocsOnReset` from `retryableFailedDocs` for accurate batched reset failure guidance.
  5. **Track 5 (`src/app/api/sync/docs/route.ts`, `src/lib/article-extract.ts`, `src/app/api/read/extract/route.ts`):** Merged `firstOutcome.fullyPersistedDocIds`/`partiallyPersistedDocIds` and passed remaining 32s route budget across Service Account fallback; gated HTTP 502 and `hasMore` on `madeProgressThisRequest`; made `findOpeningTagEnd` require `=` before attribute quotes, skipped non-stripped opening tag attributes in `stripNonContentTags` (O(N) safe), rewrote `stripTags` as a quote-aware linear scanner, and skipped whitespace-only meta values in `extractMetaContent`; stripped HTML comments before `sniffHtmlMetaCharset` matching and allowed quote-adjacent `charset=`.
  6. **Track 6 (`curriculum-syllabus.ts`, `tts.ts`, `AskDrawer.tsx`):** Precompiled word-boundary `needleMatchers` for 1–4 char alphanumeric queries in `lookupCurriculumSyllabus`; restricted `[...]` inline furigana stripping to kanji-preceded brackets while unwrapping optional `[...]` brackets in `speakText` and `cleanJpReadingForSpeech`; stripped inline ruby from JP Listen collapsed origin summaries in `AskDrawer`.
  7. **Track 7 (`reading-helpers.ts`, `ChatPracticePanel.tsx`):** Added `uire` to `FR_IRREGULAR_VERB_FORMS` (fixing `luire -> luisaient` regression); gated FR `isInfinitive`/irregular expansion on `isVerbGloss` and derived `-ère`/`-ères` for `-er` adjectives (`singulier -> singuliers/singulière/singulières`); tagged irregular FR verb inline matchers with `isVerbForm: true` and checked `isPrecededByFrenchNominalDeterminer` (expanding `FR_CLITIC_NOUN_HOMOGRAPHS`); fixed JP `だし` compound aux matching in `tokenizeTextWithGlossary`; bypassed `localVocabMap` for FR `avoir + ... + été` with `:aux` cache key in `ChatPracticePanel`.
  8. **Track 8 (`settings/page.tsx`, `AiCreditsCard.tsx`, `orchard.ts`, `birthday.ts`):** Wired `syncDocsAbortRef` (`AbortController`) + account-switch abort + unmount cleanup incrementing all 5 async request IDs in `SettingsPage`; added shared `reqIdRef` + `abortRef` and deferred `sessionStorage`/`dispatchEvent` side effects in `AiCreditsCard`; required strict finite numbers in `sanitizeOrchardState` and strict numbers or digit-only strings in `sanitizeBirthdayMonthDay`.
  9. **Tests:** Added `src/lib/__tests__/round47-audit-fixes.test.ts` (15 tests).

### Per-Track Clean Streaks (entering Round 48 at `55bf9d9`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `55bf9d9`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `55bf9d9`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `55bf9d9`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `55bf9d9`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `55bf9d9`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `55bf9d9`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `55bf9d9`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `55bf9d9`) |



---

## Round 48 — Base `55bf9d9` → `113b667` (37 verified bugs fixed across all 8 tracks)
- **Commit:** `113b667` (`fix(audit): resolve Round 48 bugs across all 8 tracks`, 27 files changed, +1921/-353), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 7 pre-existing warnings); `pnpm test` exit 0 (**104/104 test files, 747/747 tests**).
- **Fixes applied:**
  1. **Track 1 (`StudyStream.tsx`, `ListenCard.tsx`, `KanjiCanvas.tsx`, `RubyText.tsx`, `LinkedCueText.tsx`):** Gated `queueGenuinelyEmpty` and empty-queue skeleton on `cloudSyncReady && aiStatusLoaded` so cached empty queues wait for sync/AI status before calling `markDailyQueueComplete()`; preserved original `distractorIndex` in `buildListenSession` and safe fallback in `resolveListenSessionOptions`; hardened `StudyStream` (`handleContinueAutoGraded` nuance option filtering, vocab reveal auto-play, AI eval string coercion, `kanjiRuby`, `reading` `fullPassage`/`furigana`, `transform`/`produce` renderer), `KanjiCanvas` (`checkFreestyle` + header), `RubyText`, and `LinkedCueText` against partial/malformed payloads.
  2. **Track 2 (`defi-lessons.ts`, `fsrs.ts`, `saved-for-later.ts`):** Guarded plain-object/array shape in `getUnlockedDefiLessonIndices`, `getDefiVocabPrepLessonIndices`, and `getDefiSprintLessonIndices`; enforced strict `=== true` booleans and non-blank trimmed `enteredAt` in `sanitizeWeakSpotMemory`; rejected `lockedAtMs <= 0` in `resolveCardEvaluationNowMs`; guarded non-array `saved.ids` in `getActiveSavedForLaterIds`/`addSavedForLaterForDate`/`removeSavedForLaterForDate`, trimmed IDs in `addSavedForLaterId`/`removeSavedForLaterId`, and validated plain-object numeric `updatedAt` in `readLocalPinnedStudyCards`.
  3. **Track 3 (`NookProvider.tsx`):** Reconciled `getUser()` with `INITIAL_SESSION` via `initialSessionEpoch`/`initialSessionUserId` so server-revoked 401/403 sessions still sign out cleanly without triggering duplicate `syncDownForUser`; added `docCursorsEpochRef` across `resetAccountScopedState`, `backupExtras` effect, `mergeSyncedDocItems`, and `restoreBackupState` so stale doc-sync cursor fetches cannot overwrite fresher cursors or cleared states.
  4. **Track 4 (`doc-sync-runner.ts`):** Tracked `deferredResetDocs`/`deferredRetryableDocs` on pre-fetch time-budget deferral and folded them into `failedExtractions`/`keptExistingDocsOnReset`/`retryableFailedDocs` when `!madeProgress`; moved `docsChecked += 1` after JSON validation and post-fetch deferral check; added `priorProgressInRequest` so Service Account fallback passes do not miscount deferred docs when pass 1 persisted progress.
  5. **Track 5 (`src/app/api/sync/docs/route.ts`, `src/lib/article-extract.ts`, `src/app/api/read/extract/route.ts`):** Skipped Service Account Docs fetches when the 32s route budget already elapsed after pass-1 persistence (returning stored cursor items with `hasMore: true`) and passed `priorProgressInRequest` on SA fallback; replaced regex meta/tag/paragraph scanning in `article-extract.ts` with quote-aware linear HTML tag and attribute scanners; rewrote `sniffHtmlMetaCharset` in `/api/read/extract` as a quote-aware linear head scanner skipping comments, `<script>`/`<style>`/`<noscript>`/`<template>`, and empty `<meta>` declarations.
  6. **Track 6 (`speech.ts`, `curriculum-syllabus.ts`, `ask-lesson-links.ts`, `AskDrawer.tsx`):** Deduplicated normalized `acceptedKeywords` and capped the keyword denominator at unique keywords present in `normTarget` (fixing unreachable thresholds on 35/73 JP Speak cards); folded curly apostrophes (`’`/`‘`) to straight `'` in `curriculum-syllabus.ts` and `ask-lesson-links.ts`; replaced raw `openedHistoryLogId` checks with `isViewingHistoryLog` in `AskDrawer` header controls and `historyOriginContext` memo deps.
  7. **Track 7 (`reading-helpers.ts`, `ChatPracticePanel.tsx`):** Prevented `"le fait"` from matching `faire` as an irregular verb form; added PT-locale infinitive verb detection for PT-generated glossaries while excluding non-verb `-r` nouns; added `-cevoir`, feminine/plural `-uire` participles, longest-base-first matching, `{1,8}` prefixes, and excluded `-oir` verbs from regular 2nd-group `-ir` stems; aligned JP kana compound-aux matching with ichidan `base` stems; passed per-occurrence `precedingText` to `handleTapWord` in `ChatPracticePanel` without a render-time JSX IIFE.
  8. **Track 8 (`LessonPracticeDeck.tsx`, `settings/page.tsx`, `AiCreditsCard.tsx`, `garden.ts`, `study-calendar.ts`, `weak-spots-grouping.ts`, `src/app/lessons/[unitId]/page.tsx`):** Deferred `prevItemsSigRef` update inside `queueMicrotask` after `cancelled` check and hardened all card payload/fetch accesses in `LessonPracticeDeck`; added `confirmRestoreReqIdRef` and `authActionReqIdRef` plus auth feedback reset on user change/unmount in `settings/page.tsx`; aborted in-flight `AiCreditsCard` retry on unmount; validated `plantedAt` timestamps in `sanitizeGardenWaitingQueue`; replaced `DATE_KEY_RE.test` with `parseDateKey` across `study-calendar.ts` mutation helpers; guarded partial/null payloads in `weak-spots-grouping.ts` and `lessons/[unitId]/page.tsx`.
  9. **Tests:** Added `src/lib/__tests__/round48-audit-fixes.test.ts` (11 tests).

### Per-Track Clean Streaks (entering Round 49 at `113b667`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `113b667`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `113b667`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `113b667`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `113b667`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `113b667`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `113b667`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `113b667`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `113b667`) |


---

## Round 49 — Base `113b667` → `53b590a` (18 verified bugs fixed across all 8 tracks)
- **Commit:** `53b590a` (`fix(audit): resolve Round 49 bugs across all 8 tracks`, 15 files changed, +1208/-265), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 7 pre-existing warnings); `pnpm test` exit 0 (**105/105 test files, 755/755 tests**).
- **Fixes applied:**
  1. **Track 1 (`ListenCard.tsx`, `StudyStream.tsx`):** Recorded the resolved `variantIndex` in `buildListenSession` when falling back past null/non-object variant slots so live-locale option re-resolution uses the displayed variant; gated `finishingRegularToday`, `finishingSavedToday`, and `willTriggerDayComplete` on `cloudSyncReady && aiStatusLoaded` across grade/save-for-later/skip/delete handlers so finishing the last cached card before cloud hydration cannot prematurely lock the study day.
  2. **Track 2 (`unit-limits.ts`, `defi-lessons.ts`, `fsrs.ts`):** Added `cloneCleanDefiMap` in `retireCompetingActiveUnits` to sanitize plain-object maps and integer arrays and prevent non-array crashes or dropped empty-array target updates; guarded non-plain maps before spreading in `computeDefiSubLessonToggle` and `computeDefiSubLessonModeChange`; normalized persisted `weakSpot` via `sanitizeWeakSpotMemory` inside `resolveWeakSpotFlags` and `updateWeakSpotMemory`.
  3. **Track 3 (`NookProvider.tsx`):** Added `restoringBackupRef.current || restoreFailedRef.current` to the synchronous entry guard of `mergeSyncedDocItems`.
  4. **Track 4 (`doc-sync-runner.ts`):** Included `priorProgressInRequest` in both pre-fetch and post-fetch/pre-LLM time-budget deferral guards so Service Account fallback passes defer cleanly once the shared route budget elapses.
  5. **Track 5 (`src/lib/article-extract.ts`, `src/app/api/read/extract/route.ts`):** Replaced O(N²) `<rt>`/`<rp>` ruby stripping in `article-extract.ts` with a strictly O(N) scanner; added whitespace-before-`>` closing tag support (`</script >`), nesting depth tracking for structural non-content tags (`aside`/`nav`/`header`/`footer`/`form`/`svg`/`template`), `<title>` RCDATA skipping, HTML5 optional `</p>` closing rules, and trailing self-closing `/` trimming on unquoted attributes; fixed `/api/read/extract` `extractCharsetFromContentType` on empty quoted `charset=""`/`charset=''`, allowed `/` inside unquoted `<meta content=text/html;charset=...>` values, skipped `<title>` RCDATA in charset sniffing, and supported whitespace in closing raw tags.
  6. **Track 6 (`curriculum-syllabus.ts`, `AskDrawer.tsx`):** Scaled `exactScore` strictly above maximum token-only score in `lookupCurriculumSyllabus` so exact grammar phrase matches always outrank token-only fallbacks; resolved the matching `ListenClipVariant` in `AskDrawer` `resolveHistoryOriginContext` using explicit slot, `AskLogMessage.text` corpus matching, and rep-based fallback instead of always picking variant `0`.
  7. **Track 7 (`reading-helpers.ts`):** Excluded verb glossary entries (`&& !isVerbGloss`) from the French adjective plural/feminine branch (fixing false matches on `-oir`/short verbs like `devoirs`/`pouvoirs`/`savoirs`/`avoirs`/`voire`/`êtres`/`rires`/`dires`); added `"avions"` and `"savons"` to `FR_CLITIC_NOUN_HOMOGRAPHS` and ordered `ions`/`iez` before `ons`/`ez` in `rawIrrSuffix`.
  8. **Track 8 (`KoreaderSettingsCard.tsx`, `src/app/settings/page.tsx`):** Replaced pre-localized string error/notice state with structured render-time localization (`BackfillErrorState` in `KoreaderSettingsCard` and `LocalizedMessage` + `uiLocaleRef` in `SettingsPage`) so backup/restore/sync/auth/KOreader notices immediately match live `uiLocale` across language toggles and cross-locale backup restores.
  9. **Tests:** Added `src/lib/__tests__/round49-audit-fixes.test.ts` (8 tests).

### Per-Track Clean Streaks (entering Round 50 at `53b590a`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `53b590a`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `53b590a`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `53b590a`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `53b590a`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `53b590a`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `53b590a`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `53b590a`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `53b590a`) |

---

## Round 50 — Base `53b590a` → `673cdbd` (23 verified bugs fixed across all 8 tracks)
- **Commit:** `673cdbd` (`fix(audit): resolve Round 50 bugs across all 8 tracks`, 21 files changed, +1245/-301), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 7 pre-existing warnings); `pnpm test` exit 0 (**106/106 test files, 764/764 tests**).
- **Fixes applied:**
  1. **Track 1 (`StudyStream.tsx`, `src/app/weak-spots/page.tsx`):** Added `dayCompleteUndoTokenRef` in `StudyStream` so undoing a Skip or Delete that completed the last cached card before `cloudSyncReady && aiStatusLoaded` still reverts `markDailyQueueComplete()`; waited for `aiStatusLoaded` on empty weak-spots slices and merged newly available AI-only weak spots when a weak-spots drill starts before `aiStatusLoaded` settles.
  2. **Track 2 (`unit-limits.ts`, `saved-for-later.ts`, `furigana.ts`, `defi-lessons.ts`):** Blocked prototype/blank keys and validated non-negative integer `targetDefiLessonIndex` in `retireCompetingActiveUnits`; validated ISO dates and plain-object shape in `applySavedForLaterDelta`, `addSavedForLaterForDate`, and `removeSavedForLaterForDate`; enforced strict boolean `weakSpot.active === true`, non-blank `masteredAt`, and `Object.hasOwn` in `furigana.ts`; tracked `lastKanjiChar` in `annotateJapaneseText` so standalone `々[...]` inline ruby tokens inherit unstudied kanji status; added `Number.isInteger(n)` checks in `computeDefiSubLessonToggle`.
  3. **Track 3 (`NookProvider.tsx`):** Ran `applyWeeklyCreditAccrual(stateRef.current, now.getTime())` inside `saveComposition` for essays before deducting 1 credit so accrued weekly essay credits are never dropped between `refreshClock` ticks or after backup restores.
  4. **Track 4 (`backup.ts`, `src/lib/supabase/sync.ts`):** Added and exported `sanitizeEssayGradingResult` in `backup.ts` and applied it in `parseBackupPayload`, `loadOrBootstrapCloudState`, and `fetchCloudBackupPayload` so partial/malformed `compositions[].grading` objects cannot crash Essays or Chat Archive.
  5. **Track 5 (`article-extract.ts`, `src/app/api/read/extract/route.ts`, `src/app/api/cron/sync-docs/route.ts`, `src/app/api/cron/daily-backup/route.ts`):** Skipped `<title>` RCDATA in `extractFirstTagInnerHtml` and `collectParagraphsFromHtml`, decoded `titleInner` directly without `stripTags`, and added `iframe`/`textarea` to non-prose/raw-text stripping in `article-extract.ts`; mapped WHATWG `<meta>` UTF-16 labels to UTF-8, fell back past invalid HTTP/meta charsets, and tracked nested `<template>` depth in `/api/read/extract`; exported `maxDuration = 60` on both cron routes and added a shared 32s route time budget across due targets in `/api/cron/sync-docs`.
  6. **Track 6 (`AskProvider.tsx`, `AskDrawer.tsx`, `src/lib/audio/cached-audio.ts`):** Tracked `lastOpenThreadKeyRef` in `AskProvider` so closing Ask via route navigation or `aiAllowed` drop immediately cancels and clears the previously open thread; hardened every `exerciseType` payload branch in `AskDrawer` `resolveHistoryOriginContext` against missing/malformed fields; set `audio.defaultPlaybackRate = targetRate` alongside `audio.playbackRate` in `playCachedAudioOrTts` for Safari/iOS WebKit 0.8x slow playback.
  7. **Track 7 (`reading-helpers.ts`):** Tightened PT verb gloss matching from arbitrary `-or`/`-ôr` to `-por`/`-pôr` and gated FR adjective inflection exclusion on French infinitive endings (`-(er|ir|re|oir)`); moved singular `"leur"` to `FR_ARTICLE_OR_CLITIC` and added `"me"`/`"te"`/`"se"` to `FR_SUBJECT_OR_NEG_BEFORE_CLITIC`; blocked plural `-s` clitic noun homographs after conjunction + `"les"`.
  8. **Track 8 (`AiCreditsCard.tsx`, `study-calendar.ts`, `orchard.ts`):** Re-localized `AiCreditsCard` errors dynamically on `uiLocale` switches, cancelled in-flight fetches on offline Retry, entered loading state on locale refetches, and derived chart popovers dynamically from feature IDs; switched `buildStudyCalendarMap` step 2 to read sanitized `storedLog[todayKey]`; sanitized orchard state and guarded array/`speciesId` entries in `getEnabledOrchardLanguages`, `getOrchardPlant`, and `condenseOrchardHarvests`.
  9. **Tests:** Added `src/lib/__tests__/round50-audit-fixes.test.ts` (9 tests).

### Per-Track Clean Streaks (entering Round 51 at `673cdbd`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (fixed in `673cdbd`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `673cdbd`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `673cdbd`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `673cdbd`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `673cdbd`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `673cdbd`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `673cdbd`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `673cdbd`) |

---

## Round 51 — Base `673cdbd` → upstream `172daa5` → `293a802`
- **Upstream sync:** Fast-forwarded `main` across 64 upstream commits (`673cdbd..172daa5`: admin Dev timer, Trip mode polish & calendar airplane icon, Garden 120 pts/stage + `StageGrowthModal` + animated ceremonies, Kanji compare popup & redraw re-checks, Settings layout cleanup & removal of temporary Re-sync / Pause study time controls, 2-card stream pinning, Listen transcript quote bar, Défi L86 Nuance card, enriched MNN/Défi variants & 11-object counter pools, Gemini Flash-first fallback & Claude Watch quizzes). Track 4 had returned `NO_BUGS_FOUND` (`1 / 3`) at `673cdbd` before Wave 2 stalled on quota, and was reset to `0 / 3` after upstream `172daa5` modified Track 4 files.
- **Commit:** `293a802` (`fix(audit): resolve Round 51 Wave 1 bugs and upstream lint/test checks`, 22 files changed, +399/-121), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0 (39/39 static pages); `pnpm lint` exit 0 (0 errors, 5 warnings); `pnpm test` exit 0 (**107/107 test files, 776/776 tests**).
- **Fixes applied:**
  1. **Track 1 (`StudyStream.tsx`, `SpeakCard.tsx`):** Guarded non-string and blank `data.error` in `/api/ai/evaluate` and `/api/ai/evaluate-speech` handlers (plus string validation for `transcript`, `feedback`, and `pronunciationTip` in `SpeakCard`) so structured error objects never crash React or render `[object Object]`.
  2. **Track 2 (`saved-words.ts`, `vocab-filter.ts`, `koreader-study.ts`, `saved-for-later.ts`, `exercise-variants.ts`, `fsrs.ts`, `nuance-diff.ts`):** Guarded null items and non-string `sourceRef`/`item.id`; sanitized corrupted/empty future-dated `SavedForLaterState` while preserving referential identity for already-clean newer states; clamped `reps`/`lapseCount` in `getExerciseVariantIndex` and `sprintRightCount` in `computeCardLifecycleStats` to finite non-negative integers; ignored blank `masteredAt` in `gradeBinaryReview` and blank `weakSpot.enteredAt` in `getWeakSpots` sorting; returned `null` early in `computeNuanceOptionDiffs` for identical JP options ending in kanji.
  3. **Track 3 (`NookProvider.tsx`, `src/app/layout.tsx`, `TopNav.tsx`):** Extracted `recordDailyPlantGrowths` and wired it into `recordRep` and all 5 Desk effort handlers (`saveComposition`, `toggleWatchVideoCompleted`, `toggleReadingCompleted`, `toggleReadingChapterCompleted`, `completeGradedReading`); ran `applyWeeklyCreditAccrual` inside `restoreBackupState`; localized `document.title` in `NookProvider` and `PRE_PAINT_SCRIPT`; removed em dashes from `TopNav` Dev timer tooltips.
  4. **Upstream lint/test alignment (`settings/page.tsx`, `ActiveBloomModal.tsx`, `StageGrowthModal.tsx`, `StudyCalendarIcons.tsx`, `StudyCalendarView.tsx`, `openrouter.ts`, `fr-vocab-enriched.ts`, `openrouter.test.ts`, `round39-audit-fixes.test.ts`):** Fixed 3 React Compiler ESLint errors (`nowMs` instead of `Date.now()` during render in Settings; signature-derived animation state instead of sync `setState` in `useEffect` in `ActiveBloomModal`/`StageGrowthModal`), cleaned 5 upstream typography-style violations (em dash, semicolon, middle dots), and aligned `openrouter.test.ts` & `round39-audit-fixes.test.ts` with intentional upstream changes (`fb05ebc`, `80ca94f`, `431de14`).
  5. **Tests:** Added `src/lib/__tests__/round51-audit-fixes.test.ts` (5 tests).

### Per-Track Clean Streaks (entering Round 52 at `293a802`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 0 / 3 | Active (upstream `172daa5` + fixed in `293a802`) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (upstream `172daa5` + fixed in `293a802`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (upstream `172daa5` + fixed in `293a802`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (upstream `172daa5`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (upstream `172daa5`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (upstream `172daa5` + fixed in `293a802`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (upstream `172daa5` + fixed in `293a802`) |

---

## Round 52 — Base `293a802` → `1de8b68`
- **Clean tracks:** **Track 1 (Study UI)** (`NO_BUGS_FOUND` → `1 / 3`) and **Track 2 (Study Logic & FSRS)** (`NO_BUGS_FOUND` → `1 / 3`), both left completely untouched in `1de8b68`.
- **Commit:** `1de8b68` (`fix(audit): resolve Round 52 bugs across Tracks 3-8`, 16 files changed, +428/-52), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0; `pnpm lint` exit 0 (0 errors); `pnpm test` exit 0 (**108/108 test files, 783/783 tests**).
- **Fixes applied (14 verified bugs across Tracks 3–8):**
  1. **Track 3 (`NookProvider.tsx`):** Added `STAGE_GROWTH_SEEN_KEY` (`"nook_stage_growth_seen_v1"`) to `PER_USER_LOCAL_STORAGE_KEYS` and removed it in `restoreBackupState()` alongside `DAILY_PLANT_GROWTH_KEY` so sign-out/account switch and backup restores do not suppress `StageGrowthModal`.
  2. **Track 4 (`sync.ts`, `backup.ts`, `doc-sync-runner.ts`):** Preserved `mergedDay.tripDay` and `mergedDay.devSeconds` across both `replaceStudyCalendarDate` branches in `upsertUserSettings`; whitelisted `StudyItem` fields in `parseBackupPayload` (`extraItems`) and `sanitizeReaderVocabItem` to drop non-string `sourceRef` and stray `koreaderMeta`; exported `parseEssayGradingApiPayload` in `backup.ts`; forwarded `uiLocale` from `runDocsSyncForUser` to `extractDocItemsFromBlocks` and localized `"OpenRouter API key not configured"` for PT mode.
  3. **Track 5 (`next.config.ts`, `backfill-examples/route.ts`, `reclassify/route.ts`):** Added global `/(.*)` HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`); moved `createSupabaseAdminClient()` checks after caller authentication/authorization in both routes so unauthenticated callers receive `401`/`403` instead of `503`.
  4. **Track 6 (`openrouter.ts`):** Added `max_tokens: resolveMaxTokensForSurface("ask")` to `sendNoTools` in `callOpenRouterAskWithTools`; accepted and forwarded `uiLocale` in `extractDocItemsFromBlocks` to `callOpenRouter` and `parseAiJsonOrThrow`.
  5. **Track 7 (`ChatPracticePanel.tsx`, `EssaysPanel.tsx`, `GradingFeedback.tsx`, `GradedReaderView.tsx`):** Validated and sanitized `200` chat-recap and essay-grading payloads via `parseEssayGradingApiPayload` before saving or clearing drafts; defensively guarded array/string/score fields in `GradingFeedback`; set `defaultPlaybackRate` alongside `playbackRate` in `GradedReaderView` MP3 loader and speed toggle; hardened `readStoredWordLookup` with `Object.hasOwn`, plain-object checks, and explicit `WordDefinitionEntry` construction.
  6. **Track 8 (`study-calendar.ts`, `fr-vocab-enriched.ts`, `jp-vocab-enriched.ts`):** Preserved `tripDay` and `devSeconds` in `recordStudyCalendarEffort`, `recordStudyCalendarActivity`, and `removeStudyCalendarActivity`; fixed `defi38-transform-2` enriched variant to share the subject `elle` across both clauses; fixed `mnn38-transform-1` enriched variant cue from `花を育てること / 庭` to `庭`.
  7. **Tests:** Added `src/lib/__tests__/round52-audit-fixes.test.ts` (7 tests).

### Per-Track Clean Streaks (entering Round 53 at `1de8b68`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 1 / 3 | Active (clean in Round 52) |
| Track 2 | Study Logic & FSRS | 1 / 3 | Active (clean in Round 52) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `1de8b68`) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `1de8b68`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `1de8b68`) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `1de8b68`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `1de8b68`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `1de8b68`) |

---

## Round 53 — Base `1de8b68` → `b134acb`
- **Clean tracks (4 of 8, untouched in `b134acb`):**
  - **Track 1 (Study UI):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 54)
  - **Track 2 (Study Logic & FSRS):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 54)
  - **Track 3 (Provider, Shell & PWA):** `NO_BUGS_FOUND` → **`1 / 3`**
  - **Track 6 (AI Layer, Ask Nook & Audio):** `NO_BUGS_FOUND` → **`1 / 3`**
- **Commit:** `b134acb` (`fix(audit): resolve Round 53 bugs across Tracks 4, 5, 7, and 8`, 12 files changed, +465/-162), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0; `pnpm lint` exit 0 (0 errors); `pnpm test` exit 0 (**109/109 test files, 787/787 tests**).
- **Fixes applied (10 verified bugs across Tracks 4, 5, 7, and 8):**
  1. **Track 4 (`backup.ts`, `sync.ts`, `doc-sync-runner.ts`):** Exported `projectCleanDocSyncStudyItem` in `backup.ts` and applied it across all 4 `doc_sync_cursors` `items` hydration/sanitization paths (`backup.ts:825`, `sync.ts:685`, `sync.ts:3608`, `doc-sync-runner.ts:88`) to strip stray `koreaderMeta`, coerce `isQuickEligible`, and drop invalid `defiSubLessonIndex`.
  2. **Track 5 (`src/app/api/cards/route.ts`):** Moved `GET /api/cards` query parameter parsing and `parseIncomingLanguage` validation after Bearer token / Supabase session authentication so unauthenticated requests receive `401` rather than `400`.
  3. **Track 7 (`WatchShelfPanel.tsx`, `ReadShelfPanel.tsx`, `GradedReaderView.tsx`, `ChatPracticePanel.tsx`, `EssaysPanel.tsx`):** Validated and sanitized `/api/ai/watch-quiz` payloads via `sanitizeCustomWatchVideo` and `/api/ai/generate-reading` payloads via `sanitizeCustomReadingItem` before saving/opening; hardened JSON `null` and non-string field guards in `ReadShelfPanel` (`handleFetchArticleUrl`, `handleTranslateExtracted`), `GradedReaderView` (`handleLookupWord`, `handleTranslateSelection`), `ChatPracticePanel` (`handleTapWord`, `startConversation`, `submitTurnPayload`), and `EssaysPanel` (`!res.ok` error parsing); scoped `EssaysPanel` `ESSAY_SESSION_KEY` (`sessionStorage`) by `accountKey` to prevent cross-account `promptIdx` leaks.
  4. **Track 8 (`fr-vocab-enriched.ts`, `jp-vocab-enriched.ts`):** Aligned `defi32-transform-2` cleft cue & placeholder with `cette pratique d’élevage qui fait débat`, and fixed mismatched vocabulary tags in visible cues for `defi25-transform-1`, `defi37-transform-2`, `mnn29-transform-1`, and `mnn47-transform-hearsay`.
  5. **Tests:** Added `src/lib/__tests__/round53-audit-fixes.test.ts` (4 tests).

### Per-Track Clean Streaks (entering Round 54 at `b134acb`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 2 / 3 | Active (graduation candidate!) |
| Track 2 | Study Logic & FSRS | 2 / 3 | Active (graduation candidate!) |
| Track 3 | Provider, Shell & PWA | 1 / 3 | Active (clean in Round 53) |
| Track 6 | AI Layer, Ask Nook & Audio | 1 / 3 | Active (clean in Round 53) |
| Track 4 | Sync, Storage, Backups & DB | 0 / 3 | Active (fixed in `b134acb`) |
| Track 5 | API Routes & Security | 0 / 3 | Active (fixed in `b134acb`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `b134acb`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `b134acb`) |

---

## Round 54 — Base `b134acb` → `2829f7d`
- **Clean tracks (5 of 8, untouched in `2829f7d`):**
  - **Track 1 (Study UI):** `NO_BUGS_FOUND` → **`3 / 3` GRADUATED** (clean in Rounds 52, 53, 54 — skipped in Round 55+)
  - **Track 6 (AI Layer, Ask Nook & Audio):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 55)
  - **Track 4 (Sync, Storage, Backups & DB):** `NO_BUGS_FOUND` → **`1 / 3`**
  - **Track 5 (API Routes & Security):** `NO_BUGS_FOUND` → **`1 / 3`**
  - **Track 8 (Garden, Orchard, Calendar, Lessons, Settings & Data):** `NO_BUGS_FOUND` → **`1 / 3`**
- **Commit:** `2829f7d` (`fix(audit): resolve Round 54 bugs across Tracks 2, 3, and 7`, 5 files changed, +160/-10), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0; `pnpm lint` exit 0 (0 errors); `pnpm test` exit 0 (**110/110 test files, 788/788 tests**).
- **Fixes applied (6 verified bugs across Tracks 2, 3, and 7):**
  1. **Track 2 (`minor-slips.ts`):** Extracted exact shared leading/trailing whitespace back into `equal` ops before emitting coalesced `replace` ops in `computeInlineSentenceDiff`, eliminating struck-through trailing spaces and doubled spaces in `WrongAnswerInlineDiff`.
  2. **Track 3 (`NookProvider.tsx`, `globals.css`):** Cleared `dailyPlantGrowthRecord` / `DAILY_PLANT_GROWTH_KEY` on local and cloud Garden v4→v5 scale migration and pruned replaced/harvested plants during `syncDownForUser`; added `hasCalendarActivityInWeek` ISO-week deduplication across all 4 Desk Read/Watch weekly bonus handlers (`toggleWatchVideoCompleted`, `toggleReadingCompleted`, `toggleReadingChapterCompleted`, `completeGradedReading`); reset `pendingSpecialBlooms`, `pendingWeeklyBoost`, `dayCompleteVisible`, and `focusUnitId` in `restoreBackupState`; added `.nook-evidence-pulse` to `@media (prefers-reduced-motion: reduce)` in `globals.css`.
  3. **Track 7 (`ReadShelfPanel.tsx`):** Restored `"EN"` and `"PT"` to the `detectedLanguage` allow-list in `handleFetchArticleUrl` so English and Portuguese article banners render properly.
  4. **Tests:** Added `src/lib/__tests__/round54-audit-fixes.test.ts` (1 test).

### Per-Track Clean Streaks (entering Round 55 at `2829f7d`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 3 / 3 | **GRADUATED** (skipped) |
| Track 6 | AI Layer, Ask Nook & Audio | 2 / 3 | Active (graduation candidate!) |
| Track 4 | Sync, Storage, Backups & DB | 1 / 3 | Active (clean in Round 54) |
| Track 5 | API Routes & Security | 1 / 3 | Active (clean in Round 54) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 1 / 3 | Active (clean in Round 54) |
| Track 2 | Study Logic & FSRS | 0 / 3 | Active (fixed in `2829f7d`) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `2829f7d`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `2829f7d`) |

---

## Round 55 — Base `2829f7d` → `b1e6ba2`
- **Graduated (skipped):** **Track 1 (Study UI)** at **`3 / 3`** (untouched in `b1e6ba2`).
- **Clean tracks (4 of 7 active, untouched in `b1e6ba2`):**
  - **Track 4 (Sync, Storage, Backups & DB):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 56)
  - **Track 5 (API Routes & Security):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 56)
  - **Track 2 (Study Logic & FSRS):** `NO_BUGS_FOUND` → **`1 / 3`**
  - **Track 3 (Provider, Shell & PWA):** `NO_BUGS_FOUND` → **`1 / 3`**
- **Commit:** `b1e6ba2` (`fix(audit): resolve Round 55 bugs across Tracks 6, 7, and 8`, 5 files changed, +78/-21), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0; `pnpm lint` exit 0 (0 errors); `pnpm test` exit 0 (**111/111 test files, 789/789 tests**).
- **Fixes applied (4 verified bugs across Tracks 6, 7, and 8):**
  1. **Track 6 (`AskDrawer.tsx`):** Reset `startingMicRef.current` and `setStartingMic(false)` in `cancelActiveRecording`, reset `startingMicRef.current` in the `!askOpen` reset effect, and guarded `startRecording`'s `finally` reset with `recordingGenRef.current === gen` so cancelling or closing Ask while `getUserMedia` is pending never deadlocks the mic button or composer.
  2. **Track 7 (`WatchShelfPanel.tsx`):** Added `parseWatchOembedPayload` to validate `/api/watch/oembed` JSON fields in both the preview effect and `handleSaveCustomVideo`, and reset `setSavingMode(null)` in `handleSaveCustomVideo`'s `finally` block so early returns or errors cannot leave Save stuck.
  3. **Track 8 (`jp-vocab-enriched.ts`, `fr-vocab-enriched.ts`):** Restored the dropped `消したかどうか` clause in `mnn43-transform-tekuru` `sampleAnswer` and added `à l’étranger` to `defi31-transform-1` `placeholder`.
  4. **Tests:** Added `src/lib/__tests__/round55-audit-fixes.test.ts` (1 test).

### Per-Track Clean Streaks (entering Round 56 at `b1e6ba2`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 3 / 3 | **GRADUATED** (skipped) |
| Track 4 | Sync, Storage, Backups & DB | 2 / 3 | Active (graduation candidate!) |
| Track 5 | API Routes & Security | 2 / 3 | Active (graduation candidate!) |
| Track 2 | Study Logic & FSRS | 1 / 3 | Active (clean in Round 55) |
| Track 3 | Provider, Shell & PWA | 1 / 3 | Active (clean in Round 55) |
| Track 6 | AI Layer, Ask Nook & Audio | 0 / 3 | Active (fixed in `b1e6ba2`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `b1e6ba2`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `b1e6ba2`) |

---

## Round 56 — Base `b1e6ba2` → `e8e3740`
- **Graduated (skipped in Round 57+):**
  - **Track 1 (Study UI):** `3 / 3` **GRADUATED** (skipped; untouched in `e8e3740`)
  - **Track 4 (Sync, Storage, Backups & DB):** `NO_BUGS_FOUND` → **`3 / 3` GRADUATED** (clean in Rounds 54, 55, 56; untouched in `e8e3740`)
  - **Track 5 (API Routes & Security):** `NO_BUGS_FOUND` → **`3 / 3` GRADUATED** (clean in Rounds 54, 55, 56; untouched in `e8e3740`)
- **Clean active tracks (untouched in `e8e3740`):**
  - **Track 2 (Study Logic & FSRS):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 57)
  - **Track 6 (AI Layer, Ask Nook & Audio):** `NO_BUGS_FOUND` → **`1 / 3`**
- **Commit:** `e8e3740` (`fix(audit): resolve Round 56 bugs across Tracks 3, 7, and 8`, 3 files changed, +28/-13), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0; `pnpm lint` exit 0 (0 errors); `pnpm test` exit 0 (**111/111 test files, 789/789 tests**).
- **Fixes applied (3 verified bugs across Tracks 3, 7, and 8):**
  1. **Track 3 (`NookProvider.tsx`):** Compared `prevPlant.plantedAt` and `nextPlant.plantedAt` via parsed epoch ms (`Date.parse`) instead of raw string equality in `syncDownForUser` so Postgres `timestamptz` `+00:00` formatting does not falsely wipe `dailyPlantGrowthRecord` on foreground sync.
  2. **Track 7 (`ReadShelfPanel.tsx`):** Added non-empty fallback title (`"翻訳記事"` / `"Article traduit"`) in `handleTranslateExtracted` and validated translated articles via `sanitizeCustomReadingItem` in `handleSavePasted`.
  3. **Track 8 (`src/app/settings/page.tsx`):** Localized `"histórico completo do Ask na nuvem"` to `"histórico completo do Perguntar ao nook na nuvem"` in the PT manual backup warning notice.

### Per-Track Clean Streaks (entering Round 57 at `e8e3740`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 3 / 3 | **GRADUATED** (skipped) |
| Track 4 | Sync, Storage, Backups & DB | 3 / 3 | **GRADUATED** (skipped) |
| Track 5 | API Routes & Security | 3 / 3 | **GRADUATED** (skipped) |
| Track 2 | Study Logic & FSRS | 2 / 3 | Active (graduation candidate!) |
| Track 6 | AI Layer, Ask Nook & Audio | 1 / 3 | Active (clean in Round 56) |
| Track 3 | Provider, Shell & PWA | 0 / 3 | Active (fixed in `e8e3740`) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 0 / 3 | Active (fixed in `e8e3740`) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `e8e3740`) |

---

## Round 57 — Base `e8e3740` → `452b20e`
- **Graduated (4 of 8 — skipped in Round 58+):**
  - **Track 1 (Study UI):** `3 / 3` **GRADUATED** (skipped; untouched in `452b20e`)
  - **Track 2 (Study Logic & FSRS):** `NO_BUGS_FOUND` → **`3 / 3` GRADUATED** (clean in Rounds 55, 56, 57; untouched in `452b20e`)
  - **Track 4 (Sync, Storage, Backups & DB):** `3 / 3` **GRADUATED** (skipped; untouched in `452b20e`)
  - **Track 5 (API Routes & Security):** `3 / 3` **GRADUATED** (skipped; untouched in `452b20e`)
- **Clean active tracks (untouched in `452b20e`):**
  - **Track 6 (AI Layer, Ask Nook & Audio):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 58)
  - **Track 3 (Provider, Shell & PWA):** `NO_BUGS_FOUND` → **`1 / 3`**
  - **Track 7 (Desk, Readers, Watch, Chat & Essays):** `NO_BUGS_FOUND` → **`1 / 3`**
- **Commit:** `452b20e` (`fix(audit): resolve Round 57 Track 8 bugs in Settings and fr-vocab-enriched`, 2 files changed, +8/-3), pushed directly to `origin/main`.
- **Verification:** `pnpm typecheck` exit 0; `pnpm build` exit 0; `pnpm lint` exit 0 (0 errors); `pnpm test` exit 0 (**111/111 test files, 789/789 tests**).
- **Fixes applied (2 verified bugs in Track 8):**
  1. **Track 8 (`src/data/variants/fr-vocab-enriched.ts`):** Updated `defi24-transform-1` cue from `“Voici la séance que…”` to `“Voici la séance de sport que…”` to match `sourceSentence`, `placeholder`, and `sampleAnswer`.
  2. **Track 8 (`src/app/settings/page.tsx`):** Guarded unparseable `tripModeStartedAt` and switched Trip Mode elapsed-days calculation to local calendar dates (`todayIsoDate` + `isoDateStartMs`) so yesterday's start date never displays as `"(today)"` / `"(hoje)"` within the first 24 hours across midnight.

### Per-Track Clean Streaks (entering Round 58 at `452b20e`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 3 / 3 | **GRADUATED** (skipped) |
| Track 2 | Study Logic & FSRS | 3 / 3 | **GRADUATED** (skipped) |
| Track 4 | Sync, Storage, Backups & DB | 3 / 3 | **GRADUATED** (skipped) |
| Track 5 | API Routes & Security | 3 / 3 | **GRADUATED** (skipped) |
| Track 6 | AI Layer, Ask Nook & Audio | 2 / 3 | Active (graduation candidate!) |
| Track 3 | Provider, Shell & PWA | 1 / 3 | Active (clean in Round 57) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 1 / 3 | Active (clean in Round 57) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 0 / 3 | Active (fixed in `452b20e`) |

---

## Round 58 — Base `452b20e` (Zero Bugs Found — 4/4 Clean Sweep)
- **Result:** All 4 remaining active tracks returned **`NO_BUGS_FOUND`** at HEAD `452b20e`. No code changes or commits needed.
- **Graduated (5 of 8 — skipped in Round 59+):**
  - **Track 1 (Study UI):** `3 / 3` **GRADUATED**
  - **Track 2 (Study Logic & FSRS):** `3 / 3` **GRADUATED**
  - **Track 4 (Sync, Storage, Backups & DB):** `3 / 3` **GRADUATED**
  - **Track 5 (API Routes & Security):** `3 / 3` **GRADUATED**
  - **Track 6 (AI Layer, Ask Nook & Audio):** `NO_BUGS_FOUND` → **`3 / 3` GRADUATED** (clean in Rounds 56, 57, 58)
- **Clean active tracks:**
  - **Track 3 (Provider, Shell & PWA):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 59)
  - **Track 7 (Desk, Readers, Watch, Chat & Essays):** `NO_BUGS_FOUND` → **`2 / 3`** (graduation candidate in Round 59)
  - **Track 8 (Garden, Orchard, Calendar, Lessons, Settings & Data):** `NO_BUGS_FOUND` → **`1 / 3`**

### Per-Track Clean Streaks (entering Round 59 at `452b20e`)

| Track | Area | Streak | Status |
| --- | --- | --- | --- |
| Track 1 | Study UI | 3 / 3 | **GRADUATED** (skipped) |
| Track 2 | Study Logic & FSRS | 3 / 3 | **GRADUATED** (skipped) |
| Track 4 | Sync, Storage, Backups & DB | 3 / 3 | **GRADUATED** (skipped) |
| Track 5 | API Routes & Security | 3 / 3 | **GRADUATED** (skipped) |
| Track 6 | AI Layer, Ask Nook & Audio | 3 / 3 | **GRADUATED** (skipped) |
| Track 3 | Provider, Shell & PWA | 2 / 3 | Active (graduation candidate!) |
| Track 7 | Desk, Readers, Watch, Chat & Essays | 2 / 3 | Active (graduation candidate!) |
| Track 8 | Garden, Orchard, Calendar, Lessons, Settings & Data | 1 / 3 | Active (clean in Round 58) |


## Round 59 (Claude Opus high, HEAD `452b20e` -> `52d9a3a`)
- First attempt hit Gemini "Individual quota reached" on all 3 auditors; relaunched on Claude Opus after user switched models. Track 1 got the opt-in Opus re-check in the spare slot.
- **Track 1 (2 bugs, Low):** `SpeakCard.tsx` retry after a failed attempt let Continue submit Right (now `gradedPassed` locks the first grade like KanjiCanvas); `StudyStream.tsx` admin Edit card dialog never took focus (`autoFocus` on Word input). Streak `3/3 -> 0/3`.
- **Track 3 (1 bug, Medium):** `NookProvider.tsx` title and theme-color reverted to static English/dark after every client navigation because Next remounts its head. Fixed with a MutationObserver on `document.head` (a `usePathname` dep broke prerender of `/lessons/[unitId]` outside Suspense, so it was dropped). Streak `2/3 -> 0/3`.
- **Track 7 (1 bug, Medium):** `chat-word-segments.ts` used raw ICU parts so JP chat showed tappable くだ / さい / べ fragments. Now reuses `segmentJpPlainTappableWords` for JP spans with raw boundaries for gaps. Streak `2/3 -> 0/3`.
- **Track 8 (6 bugs, Low):** `tadoku-books.ts` pt N4 label "Fluente (N4)" -> "Intermediário (N4)" (reported by Track 7, file in Track 8); enriched variants `defi33-produce-1` (n'y doubling), `defi36-produce-2` (sample matches passive frame), `mnn44-produce-1` (し sample), `mnn36-produce-1` and `mnn42-produce-1` placeholders. Streak `1/3 -> 0/3`.
- Regression tests: `src/lib/__tests__/round59-audit-fixes.test.ts`. Verified: typecheck, lint (0 errors), build, tests 112 files / 792 tests. Pushed `52d9a3a`.

## Round 60 (Claude Opus high, HEAD `52d9a3a` -> `47b9c58`)
- **Track 1 (1 bug, Low):** `SpeakCard.tsx` a practice retry ending without a result hid Continue and re-showed Can't speak now after a locked grade. Footer now shows when `result || gradedPassed !== null` (and not listening/checking); Can't speak now requires `gradedPassed === null`.
- **Track 3 (1 bug, Low):** `layout.tsx` `appleWebApp.statusBarStyle` `black-translucent` -> `default` (user chose this) so iOS standalone status icons are readable in light theme. Round 59 MutationObserver fix verified correct.
- **Track 7 (3 bugs):** `custom-videos.ts` Portuguese titles inferred FR (added PT keywords, ignore diacritics when ã/õ present) [Medium]; `chat-word-segments.ts` FR hyphenated words split (new `mergeFrHyphenatedWords`) [Low]; `custom-readings.ts` pasted JP citation brackets parsed as furigana (strip non-kana brackets) [Low]. Round 59 JP chat fix verified.
- **Track 8 (13 bugs):** data fixes in `seed-mnn-grammar.ts` (mnn45-produce-noni placeholder, mnn18-speak-hobby cue, mnn44-transform-sugimasu cue + pt overlay), `seed-defi-full.ts` (defi24-cloze-plusqueparfait déjà, defi39-produce-necessite, defi38-produce-revendication, defi36-speak-slownews), `seed-defi-conjugation.ts` + `variants/fr-1.ts` (defi34-conj-partir-pqp déjà), `variants/jp-4.ts` (mnn38 去年に, mnn37 cue), `seed-mnn-exercises-3.ts` (mnn36-speak-1), `curriculum-seed.ts` (defi36-transform-passive), `GardenCardStats.tsx` pt "Pontos de atenção".
- Regression tests: `round60-audit-fixes.test.ts`. Verified typecheck, lint (0 errors), build, 113 files / 796 tests. Pushed `47b9c58`.

## Round 61 (Claude Opus high, wave A only: Opus re-check of graduated Tracks 2, 4, 5, 6; HEAD `47b9c58` -> `f0d45d3`)
- **Track 2 (2 Low):** `minor-slips.ts` trimmed slip ("vais a la" -> "a") also struck the correct "a" in "Il a dit" (keep context when trimmed word appears more than once, `minor-slips.test.ts` expectation updated to match its own comment); `formation-drill.ts` JP cloze rejected full-width digits (３本). `3/3 -> 0/3`.
- **Track 4 (1 Medium, 1 Low):** `doc-sync-runner.ts` `flattenGoogleDocText` dropped table text and \u000b soft breaks (recursive flatten, rows as "cell - cell"); `sync.ts` daily backup prune kept 31 dates (`.lte`). `3/3 -> 0/3`.
- **Track 5 (1 Medium):** `article-extract.ts` `stripNonContentTags` O(N^2) on unclosed `<title>` and nested raw-text tags inside nav/aside (remember misses). `3/3 -> 0/3`.
- **Track 6 (1 Low):** `AskDrawer.tsx` rendered markdown tables/rules/blockquotes raw (renderer handles them, Ask prompt forbids them). `3/3 -> 0/3`.
- Upstream `a6fe39d` (user: Kanji Write 3 garden pts) rebased under our commit; it added an `&` in a `garden.ts` comment that failed the typography guard, fixed in `f0d45d3`.
- Tests: `round61-audit-fixes.test.ts`. Verified typecheck, lint (0 errors), build, 114 files / 800 tests. Pushed `3f5dd14`, `f0d45d3`.

## Round 62 wave A (HEAD `f0d45d3` -> `bf507a6`)
- Track 1 `NO_BUGS_FOUND` (`0/3 -> 1/3`). Track 3 `NO_BUGS_FOUND` (`0/3 -> 1/3`).
- Track 7: `reading-helpers.ts` renyou stems before に/ながら and ichidan volitional よう split (fixed). Stays `0/3`.
- Track 8: `defi28-cloze-y-en` stray comma, 5 keigo answerDisplays repeating `after`, `mnn45-cloze-1` sentence, `mnn42-produce-purpose` placeholder (fixed). Stays `0/3`.
- Upstream `4bc8de2` (user: FR cloze cue hints, Track 8 data only) rebased. Added `bugfix.md` handoff at repo root per user request. 115 files / 802 tests green. Pushed `bf507a6`.

## Round 62 wave B (Claude Opus high, HEAD `bf507a6` -> `12f704f`)
- Track 5 `NO_BUGS_FOUND` (`1 / 3`), Track 6 `NO_BUGS_FOUND` (`1 / 3`).
- Track 2: `minor-slips.ts` reverted context slip dropped when answer had double spaces (key now whitespace-collapsed). Stays `0 / 3`.
- Track 4: `koreader-enrich.ts` `parsePtWiktionaryExtract` heading levels made relative to live `= Português =` / `== Substantivo ==` format. Stays `0 / 3`.
- Verified: typecheck, lint (0 errors), build, 116 files / 804 tests. Pushed `12f704f`.

## Round 63 (Claude Opus high, HEAD `12f704f` -> `b31abaa` -> `11b41bf`)
- Wave A (`b31abaa`): Track 1 (`minor-slips.ts` skip ambiguous non-CJK slips occurring >1x), Track 3 (`garden.ts` dedupe weekly calendar activities by id), Track 7 (`reading-helpers.ts` no noun+に merge, split が|い, join i-row ichidan volitional), Track 8 (3 PT cue spoilers, PT negative subjonctif passé cue, 2 partir cues, `defi39-produce-2` sample). All 4 reset to `0 / 3`. 117 files / 808 tests.
- Wave B (`11b41bf`): Track 6 `NO_BUGS_FOUND` (`2 / 3`). Track 2 (`minor-slips.ts` skip repeated single-kana JP slips, match `\s+`), Track 4 (`koreader-enrich.ts` Jisho User-Agent, drop pt.wiktionary headword/examples, en.wiktionary punctuation spacing; `kaiwa-storage.ts` zero-pad MNN L1-9), Track 5 (`article-extract.ts` inline tag join, more named entities, site-name title stripping). 118 files / 814 tests.

## Round 64 (Claude Opus high, HEAD `11b41bf` -> `35c98e3` -> `89eb9f6`)
- Wave A (`35c98e3`): Track 1 (`ProductionFeedbackCard.tsx` + `minor-slips.ts` `listSlipPlacementVariants` so unplaced ambiguous slips don't trigger bogus Another way box), Track 3 (`NookProvider.tsx` `countWeeklyAwardSlotsUsed` for read/watch/chat weekly caps), Track 7 (`reading-helpers.ts` i-adjective/少し + 1-kanji noun + が no longer merged), Track 8 (4 curriculum data fixes). 119 files / 817 tests.
- Wave B (`89eb9f6`): Track 6 `NO_BUGS_FOUND` -> **`3 / 3` GRADUATED**. Track 4 `NO_BUGS_FOUND` (`1 / 3`). Track 2 (`saved-for-later.ts` trim skip map by newest `studyDate`, `vocab-filter.ts` keep leading `d'`), Track 5 (`article-extract.ts` greedy site-name tail, per-label host match, `<wbr>`, spaced `&mdash;`). 120 files / 820 tests.

## Round 65 (switched to Gemini Pro at HEAD `e73b934`, `bugfix.md` deleted)
- Previous Opus wave A launch hit quota on all 4 auditors; user asked to continue on Gemini Pro and delete `bugfix.md` (`e73b934`). Relaunched wave A (Tracks 1, 3, 7, 8).
- **Wave A results (HEAD `e73b934` -> rebased on `f238ea8` -> `e312092`, `ef9849f`):**
  - **Track 1 (2 Medium):** `ProductionFeedbackCard.tsx` mixed kanji+kana matching via `annotateJapaneseText`, katakana long-vowel mark `ー` matching with `convertLongVowelMark` true/false, `userWroteKanaOnly` based on `userAnswer`.
  - **Track 3 (1 High, 1 Medium, 1 Low):** `NookProvider.tsx` userId-scoped weekly awarded storage + promote/clear on cloud sign-in, sanitized hydrated `localStorage` fields (`gardenActive`, `gardenBlooms`, `compositions`, `extraItems`, `deletedItemIds`, `studyLanguages`, `gardenWaitingQueue`, undo snapshot), cross-device weekly chat cap union.
  - **Track 7 (2 Medium, 1 Low):** `reading-helpers.ts` prevented `少し`/`同じ`/split i-adjective merges and fixed `聞こえた`/`閉じた`/`過ごしました`/`寒くなった`; `GradedReaderView.tsx` carried pre-play & pre-metadata audio scrubbing into MP3 playback.
  - **Track 8 (6 verified bugs; 1 reverted tested contract):** `formation-drills.ts` 3 MNN full/kana drill fixes (note: elided FR drills rejecting `j'aurais`/`j'étais` is an explicitly tested contract in `lesson-recaps.test.ts:152-166` — added to intentional contracts!), `watch-videos.ts` 42 EN comprehension explanations, `curriculum-seed.ts` + `seed-bkb-vocab.json` + `pt-vocab-bkb-1.json` deduplicated BKB L10 `毎月` + canonicalized slash readings + fixed `遅れる`/`荷物`, broadened 14 PT MNN meanings, removed `(salmon trout)` from `tadoku-books.ts:466`.
  - **Upstream commits `6a5b5ff..f238ea8`:** rebased cleanly; reset Track 6 (`openrouter.ts`, `grammar-concept-links.ts`) from `3 / 3` to `0 / 3`; fixed 5 em dashes + 2 semicolons from upstream commits in `ef9849f` so `typography-style.test.ts` passes.
  - Verified: `tsc --noEmit`, `pnpm lint` (0 errors), `pnpm test` (121 files / 830 tests), `pnpm build`. Pushed `e312092` and `ef9849f`.
  - Launched **Round 65 wave B** (Tracks 2, 4, 5, 6) at `ef9849f`.
- **Wave B results (HEAD `ef9849f` -> rebased on upstream `a245b1f` -> `d3b2335`):**
  - **Track 4:** `NO_BUGS_FOUND` -> **`2 / 3`** (graduation candidate in Round 66!).
  - **Track 2 (2 bugs):** `minor-slips.ts` normalized curly/ASCII apostrophes across sanitize/diff/count/segment/placement via `normalizeApostrophes` + `buildSlipRegex` + `sameDiffChar`; `listSlipPlacementVariants` enumerates all non-empty subsets for `<= 6` occurrences and prioritizes applied variants ahead of unapplied fallbacks.
  - **Track 5 (3 bugs):** `article-extract.ts` single-pass `O(N)` `decodeHtmlEntities` (eliminates ReDoS on long whitespace, absorbs space entities around `&mdash;`, avoids leading comma) and hardened `cleanArticleTitle` host/TLD/generic-subdomain/CJK/short-domain matching; `youtube-captions.ts` + `src/app/api/watch/oembed/route.ts` infer `effectiveLang` from oEmbed before resolving tracks and return `languageCode: null` when both `ja*` and `fr*` tracks exist with no known language.
  - **Track 6 (5 bugs):** `openrouter.ts` `parseAiJson` handles embedded fenced blocks and string-aware balanced `{...}` object scanning around stray prose braces, and `gradeWeeklyComposition` uses `deterministicKanji` directly for JP `kanjiUsed`; `grammar-concept-links.ts` added PT aliases (`pronome(s) relativo(s) composto(s)`, `voz passiva`, `passiva`, `causativo`, `condicional em ば`) + `infinitif passé`/`infinitivo passado`/`past infinitive` -> `/lessons/defi-3-4?lesson=3` (`Défi 3 U4 L79`); `AskDrawer.tsx` fixed bold closing delimiter `\*\*(?!\*)` for bold ending in italics and exported `createAskInlineMdRe`.
  - **Upstream `a245b1f`:** user added kana reading fallback for kanji-only JP Cloze answers in `formation-drill.ts` + Docs sync JP cloze kana instruction in `openrouter.ts` (rebased cleanly; Track 4 untouched).
  - Regression tests: `src/lib/__tests__/round65b-audit-fixes.test.ts` (9 tests). Verified: `tsc --noEmit`, `pnpm lint` (0 errors), `pnpm test` (122 files / 839 tests), `pnpm build` (39/39 static pages) + post-rebase check. Pushed `d3b2335`.

## Round 66 (Gemini Pro `inherit`, starting HEAD `d3b2335`)
- **Wave A results (HEAD `d3b2335` -> `1894855`):**
  - **Track 4:** `NO_BUGS_FOUND` -> **`3 / 3` GRADUATED!** (1/8 tracks graduated).
  - **Track 2 (5 bugs, all in `formation-drill.ts` from upstream `a245b1f`; 17/18 files clean):** checked both `convertLongVowelMark = true/false` (`ー`) for kanji readings; preserved punctuation during furigana annotation + blocked user `[...]` inline ruby injection; extracted context-aware blank readings from `before + ans + after`; enabled symmetric kanji input against kana-only `acceptedAnswers`; checked `candReading` in `JP_PARTICLE_TYPING_TRAPS`.
  - **Track 5 (4 bugs, all in `article-extract.ts`; 29/30 files clean):** replaced quadratic `TRAILING_HTML_SPACE_RE` with $O(k)$ backward loop; deferred `&mdash;` comma emission to prevent `,, ` and trailing commas; forwarded `preserveMdash = true` for `<title>`/`og:title`/`<h1>` before `cleanArticleTitle`; preserved second-level ccTLD in `tldToken` for short-domain tails (`O2.co.uk`, `G1.com.br`).
  - **Track 6 (6 bugs; 12/16 files clean):** stopped `parseAiJson` from descending into nested child objects inside truncated/malformed root JSON + added root shape guards in `gradeWeeklyComposition` & `extractDocItemsFromBlocks`; fixed `AskDrawer.tsx` `createAskInlineMdRe()` so adjacent bold+italic (`**parl***ais*`, `**食べ***られる*`) and bold ending in italics both work in linear time; added NFC normalization, Latin hyphen boundaries (`non-volitional`), tightened PT `passiva` phrases, and `ば-conditional`/`condicional ば` aliases in `grammar-concept-links.ts`; consumed trailing inline furigana brackets in `tts.ts` `resolveVocabExampleSpeechText`.
  - Regression tests: `src/lib/__tests__/round66a-audit-fixes.test.ts` (10 tests) + fixed `sk-or-` stub in `round65b-audit-fixes.test.ts`. Verified: `tsc --noEmit`, `pnpm lint` (0 errors), `pnpm test` (123 files / 849 tests), `pnpm build` (39/39 static pages). Pushed `1894855`.
- **Wave B results (HEAD `1894855` -> rebased on upstream `ed79a34` -> `6ffc030`):**
  - **Track 1 (4 bugs):** `ProductionFeedbackCard.tsx` expanded hiragana `ー` long vowels in `sameHiraganaIgnoringLongVowel`, added NFC + full-width folding + `allowInlineRuby` in `toJapaneseReading`, prevented kanji minor-slip leakage for kana-only writers (`diffUserAnswer`), and rendered furigana on highlighted JP Alternatives (rebased cleanly onto user's identical `0d5fc7b` `AlternativeHighlightedText`); `src/app/extra-cards/page.tsx` folded katakana/hiragana on direct kana search queries.
  - **Track 3 (1 High, 1 Low):** `NookProvider.tsx` removed `secondarySpeciesId &&` gate in `sanitizeHydratedGardenActive` so `secondaryStage: 0` is preserved on reload; `TopNav.tsx` validates remembered `lastLessonPath` against `studyLanguages` and clears incompatible session entries.
  - **Track 7 (5 Medium):** `GradedReaderView.tsx` synced `chunkIdxRef` for `fallbackToTts`, synchronously applied `pendingMp3SeekRef` on reused loaded audio elements, reset `chunkIdx` on `audio.onended`, and gated MP3 timeline UI on `mp3Duration > 0`; `reading-helpers.ts` fixed godan `-す` conjugations (`過ごした`/`動かして`/`起こした`), `聞こえてきた`/`聞こえてきました`, `小さくなった`/`冷たくなった`/`美味しくなった`, non-`い` cross-particle `が` merges (`再び`/`余り`/`休み`, preserving `-方`), and split standalone i-adjectives (`清い`/`酸い`/`貴い`); `chat-word-segments.ts` extended `segEnd` across overlapping word segments for multi-kanji inline ruby (`見上[みあ]げました`).
  - **Track 8 (5 bugs):** `StageGrowthModal.tsx` & `GardenModals.tsx` suppressed `StageGrowthModal` while `dayCompleteVisible === true` and restored signature-scoped `unfoldedSignature` without sync `setState` in `useEffect`; removed 10 shadowed inline Défi 1 drill blocks from `lesson-recaps-defi-1.ts` so `FORMATION_DRILLS` is the single source of truth (updated `answer-match.test.ts` to read via `getLessonRecap`); added full-clause JP accepted answers to `mnn-24:0`, `mnn-36:0`, `mnn-41:0`, `mnn-43:0` and feminine `"étions parties"` to `defi-3-9:0`.
  - **Upstream commits `1894855..ed79a34` (10 user commits):** did not touch Track 4 (stays **`3 / 3` GRADUATED**). Rebased cleanly (`6ffc030`).
  - Regression tests: `src/lib/__tests__/round66b-audit-fixes.test.ts` (5 tests). Verified: `tsc --noEmit`, `pnpm lint` (0 errors), `pnpm test` (124 files / 854 tests pre-rebase + 8 targeted suites post-rebase), `pnpm build` (39/39 static pages). Pushed `6ffc030`.

## Round 67 (Gemini Pro `inherit`, starting HEAD `6ffc030`; Track 4 graduated `3 / 3`)
- **Wave A results (HEAD `6ffc030` -> `2dacd97`):** Fixed 14 verified bugs across Tracks 1, 2, 5, 6 (Track 4 untouched, stays **`3 / 3` GRADUATED**):
  - **Track 6 (3 bugs in `openrouter.ts`, 15/16 files clean):** exempted clean-pass JP praise `"よくできました！"` from the prose rewrite guard + reconciled `feedbackLanguageRule`; stripped quoted spans & `MNN`/`BKB`/`JLPT` + switched to `/\p{Script=Latin}{3,}/u`; switched rewrite call to `getFlashModel()` with `timeoutMs: 10_000` and `maxTokens: 300`.
  - **Track 2 (5 bugs across `romaji.ts`, `formation-drill.ts`, `vocab-filter.ts`, `saved-words.ts`):** exported `expandHiraganaLongVowels(text, "u" | "o")` in `romaji.ts`; fixed `safeKatakanaToHiragana` for hiragana `ー` and both `"u"`/`"o"` expansions; sub-aligned straddling `SENTENCE_FURIGANA_ENTRIES` segments via `segmentWordWithReading` in `extractContextBlankReading` + boundary kanji fallback; added contextual blank reading for kanji `userInput` against kana-only `acceptedAnswers`; finalized mixed kanji+romaji okurigana (`飲mimasu`, `読nda`) in `prepareForReading`; added `.normalize("NFC")` and choonpu expansion in `vocab-filter.ts`; exported `createSavedWordSearchMatcher` in `saved-words.ts`.
  - **Track 5 (2 Low bugs in `article-extract.ts`, 29/30 files clean):** routed numeric `&#8212;`/`&#x2014;` through the linear-time prose mdash accumulator with adjacent-punctuation rules (`Bonjour &mdash;, dit-il`, `「待って&mdash;&mdash;」`, `« Bonjour &mdash; »`, `彼は言った、&mdash;「本当に？」`); normalized kept inner em dashes in extracted titles and fell through empty em-dash-only `og:title` to `twitter:title`/`h1`/`<title>`/`sourceHost`.
  - **Track 1 (4 bugs across `ProductionFeedbackCard.tsx`, `extra-cards/page.tsx`, `weak-spots/page.tsx`):** reused `expandHiraganaLongVowels` (`"u"` + `"o"`) in `sameHiraganaIgnoringLongVowel`; wired `extra-cards/page.tsx` to `createSavedWordSearchMatcher` (curly apostrophes, ligatures, dashes, `meaning`, NFD kana, long-vowel/romaji); applied `review.customOverrides` (`front`/`meaning`, suppressing `reading` only when `front` changed) in `weak-spots/page.tsx`.
  - Regression tests: `src/lib/__tests__/round67a-audit-fixes.test.ts` (9 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**125 files / 864 tests**), `pnpm build` (39/39 pages). Pushed `2dacd97`.
- **Wave B results (HEAD `2dacd97` -> `b4a426d`):** Fixed 9 verified bugs across Tracks 3, 7, 8 (Track 4 untouched, stays **`3 / 3` GRADUATED**):
  - **Track 3 (1 Low):** `NookProvider.tsx` added `options?: { allowPreDevFlush?: boolean }` to `recordStudyTime`; `ActiveStudyTimeTracker.tsx` passes `{ allowPreDevFlush: true }` when tearing down an active non-Dev tracking effect so pre-Dev buffered study seconds (1–29s) are not dropped when toggling Dev mode or syncing `devTimerStartedAt`.
  - **Track 7 (5 bugs):** `reading-helpers.ts` introduced `JP_GODAN_SU_KA_EXCLUDED_RE` + `isGodanSuStem` + `JP_GARU_FOLLOW_RE` to block `誰か`/`何か`/`静か`/`何日か`/`彼と`/`彼ら` + `する` false merges (incl. `しま`/`して`/`した`/`さ`), moved `JP_COMMON_STANDALONE_I_ADJ` (`清い`/`酸い`/`貴い`) to top level so it works before punctuation/EOS, supported polite/conditional/tari godan `-す` forms and curated stems (`過ごします`/`起こします`/`過ごしたら`/`過ごしたり`/`落とさない`/`増やした`/`伸ばした`/`鳴らして`/`交わした`), added `這い` etc. to `JP_NON_ADJ_I_STEM_PREFIXES`, and tightened cross-particle `が` `-がる` lookahead (`白い猫がりんご`/`らしい`); `ReadShelfPanel.tsx` validates plain-paste output via `sanitizeCustomReadingItem` with localized EN/PT error on empty citation-only JP paste.
  - **Track 8 (3 Medium):** `StudyCalendarView.tsx` reconciles `selectedDateKey` whenever `cursorYear` clamps or `selectedParsed.year` leaves `[minCalendarYear, maxCalendarYear]`; `GardenCardStats.tsx` filters `totalCurriculum`/`masteredCount`/`unseenCount` by `studiedLanguages` to match simulation backlog; `src/app/settings/page.tsx` fetches raw non-deleted `/api/cards` in `buildFullManualBackupPayload` (including empty `[]`, removing unused filtered `koreaderCards` destructure, and localizing omission notice if fetch fails).
  - Regression tests: `src/lib/__tests__/round67b-audit-fixes.test.ts` (5 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**126 files / 869 tests**), `pnpm build` (39/39 pages). Pushed `b4a426d`.

## Round 68 (Gemini Pro `inherit`, starting HEAD `b4a426d`; Track 4 graduated `3 / 3`)
- **Wave A results (HEAD `b4a426d` -> `d993261`):** Fixed 10 verified bugs across Tracks 1, 2, 5, 6 (Track 4 untouched, stays **`3 / 3` GRADUATED**):
  - **Track 5 (1 Medium in `article-extract.ts`, 29/30 files clean):** tracked `straightDoubleQuoteOpen` and preceding char in `createProseMdashAccumulator` so straight `"` around `&mdash;` never fuses adjacent words (`"Wait", she said`, `She said, "Wait"`, `The 12", steel pipe`, `He said: "Wait"`).
  - **Track 6 (1 Low in `openrouter.ts`, 15/16 files clean):** expanded `stripQuotedAndCurriculumCodes` to strip curly double/single quotes (`“...”`, `‘...’`), standalone single quotes (`'...'` with Latin lookarounds preserving contractions), and compact curriculum codes (`MNN27`, `MNNL27`, `BKB12`, `JLPTN4`).
  - **Track 2 (3 Medium, 1 Low across `formation-drill.ts`, `saved-words.ts`, `romaji.ts`; 15/18 files clean):** finalized romaji before stripping JP separators in `normalizeJapanese` (preventing word-final `n` from fusing into following vowels/particles); stripped inline ruby from `before`/`after` frames in `extractContextBlankReading` (preserving explicit ruby on `ans`); checked unexpanded hiragana romaji (`ko-h`, `ra-m`) in `createSavedWordSearchMatcher`; normalized NFC in `expandHiraganaLongVowels`.
  - **Track 1 (2 Medium, 2 Low across `weak-spots/page.tsx`, `StudyStream.tsx`, `extra-cards/page.tsx`, `ProductionFeedbackCard.tsx`):** applied `review.customOverrides` to Weak Spots drill items (`liveWeakSpotItemById`); trimmed `customOverrides` and checked `frontChanged` in `StudyStream.tsx` auto-play + vocab/kanji_read rendering; suppressed stale base `reading` in Extra Cards search when `front` changed; folded fullwidth ASCII before `finalizeJapaneseRomaji` in `isSameJapaneseAnswerIgnoringScript`.
  - Regression tests: `src/lib/__tests__/round68a-audit-fixes.test.ts` (6 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**127 files / 875 tests**), `pnpm build` (39/39 pages). Pushed `d993261`.
- **Wave B results (HEAD `d993261` -> `bee5799`):** Fixed 9 verified bugs across Tracks 3, 7, 8 (Track 4 untouched, stays **`3 / 3` GRADUATED**):
  - **Track 3 (1 Low in `public/sw.js`; `NookProvider.tsx`, `ActiveStudyTimeTracker.tsx`, `TopNav.tsx`, `layout.tsx` all clean):** added `"/extra-cards"` to `CORE_ASSETS` and bumped `SHELL_CACHE`/`STATIC_CACHE` to `v6`.
  - **Track 7 (5 bugs, all in `reading-helpers.ts`; all other 25 files clean):** added `しま` continuation to `isGodanSuStem` block (`増やしました`/`増やしません`/`増やしましょう`/`燃やしました`/`生やしました`/`絶やしません`); expanded `-がる` continuation for `った(ら/り)`, `ろう`, and `ら` + `れ`/`せ` (`立ち上がろう`/`這い上がろう`/`立ち上がらせた`/`立ち上がられた`); guarded desiderative `した` with `!JP_GODAN_SU_KA_EXCLUDED_RE.test(curText)`; guarded counter `かかった` (`何日かかった`/`3日かかった`/`数年かかった`/`何回かかった`/`何度かかった`); attached desiderative `い` to godan `-す` stems (`過ごしたい`/`起こしたい`/`増やしたい`/`伸ばしたい`).
  - **Track 8 (3 bugs across `StudyCalendarView.tsx`, `lessons/[unitId]/page.tsx`, `weak-spots-grouping.ts`; all `src/data/**`, `src/i18n/**`, `GardenCardStats.tsx`, `settings/page.tsx` clean):** added `selectedParsed.monthIndex === cursorMonth` to `StudyCalendarView.tsx` reconciliation; applied `state.reviewStates[item.id]?.customOverrides` when building `unitItems` in `lessons/[unitId]/page.tsx`; applied `entry.review.customOverrides` in `groupWeakSpots` (and `summarizeWeakSpotLabels`).
  - Regression tests: `src/lib/__tests__/round68b-audit-fixes.test.ts` (5 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**128 files / 880 tests**), `pnpm build` (39/39 pages). Pushed `bee5799`.

## Round 69 (Gemini Pro `inherit`, starting HEAD `bee5799`; Track 4 graduated `3 / 3`)
- **Wave A results (HEAD `bee5799` -> `13ca63b`):** Fixed 7 verified bugs across Tracks 1, 2, 5, 6 (Track 4 untouched, stays **`3 / 3` GRADUATED**):
  - **Track 5 (1 Medium in `article-extract.ts`; 29/30 files clean):** added `isOpeningDoubleQuotePrefix` in `createProseMdashAccumulator` so measurement/inch quotes (`12"`) never open or invert `straightDoubleQuoteOpen` parity.
  - **Track 6 (1 Medium in `AskDrawer.tsx`; 15/16 files clean incl. `openrouter.ts`):** applied `reviewStates[baseItem.id]?.customOverrides` (`front`/`meaning`, suppressing `reading` only when `front` changed) and `item.koreaderMeta?.nativeDefinition` in `resolveHistoryOriginContext` (`vocab`/`kanji_read`).
  - **Track 2 (1 Medium in `formation-drill.ts`, 1 Low in `vocab-filter.ts`; 16/18 files clean):** stripped `INLINE_RUBY_RE` before `normalizeJapanese` in `pushCandidate` and composed `fullReading` from `before` + `blankReading` + `after` when `frameHasRuby`; finalized `[A-Za-z][A-Za-z'-]*` romaji spans before stripping punctuation/spaces/hyphens in `vocab-filter.ts` `normalizeJpKana` and passed raw `word` into `normalizeJpKana` in `addTermToCurriculumIndex`/`isWordInCurriculumIndex`.
  - **Track 1 (2 Medium + 1 Low in `StudyStream.tsx`; 10/11 files clean):** hoisted `currentOverrideFront`/`currentOverrideMeaning` and applied `customOverrides` + `koreaderMeta?.nativeDefinition` in `setPageContext`; set `exerciseType: "cloze"` with active Counter Cloze step fields (`before`/`after`/`num`/`cue`/`answerDisplay`/`acceptedAnswers`) in `setPageContext`; extracted primitive auto-play dependencies (`autoPlayItemId`, `autoPlayExerciseType`, `autoPlayLanguage`, `autoPlayRawWord`, `autoPlayRawReading`, `autoPlayKoreaderBcp47`) so KOReader object churn does not interrupt vocab TTS.
  - Regression tests: `src/lib/__tests__/round69a-audit-fixes.test.ts` (3 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**129 files / 883 tests**), `pnpm build` (39/39 pages). Pushed `13ca63b`.
- **Wave B results (HEAD `13ca63b` -> `463e65b`):** Fixed 13 verified bugs across Tracks 3, 7, 8 (Track 4 untouched, stays **`3 / 3` GRADUATED**):
  - **Track 3 (1 Low in `NookProvider.tsx`; all other Track 3 files clean incl. `public/sw.js`):** reset `rawLangFilter` to `"ALL"` in `resetAccountScopedState`, reconciled `rawLangFilter` with restored `studyLanguages`/`showAllLang` in `restoreBackupState`, and exposed `refreshKoreaderCards()` on `NookContextValue`.
  - **Track 7 (7 bugs: 6 in `reading-helpers.ts`, 1 in `custom-readings.ts`; 24/26 files clean):** fixed `-かります`/`-かりました`/`-かりません`/`-かりたい`/`-かりたかった` stems consuming both `か`+`り`; fixed compound `-がる` causative dictionary (`立ち上がらせる`), passive (`立ち上がられる`), and conditional (`立ち上がれば`/`起き上がれば`); expanded `JP_GODAN_SU_KA_EXCLUDED_RE` with time/money counters (`分`/`秒`/`時`/`円`/`万`/`千`/`百`/`億`) and guarded line 828 (`誰かかった`/`静かかった`); merged affirmative desiderative `した`+`い` (`勉強したい`/`話したい`) and curated `-わす` (`交わします`/`交わして`); merged split causative `さ`+`せ` / `せ` (`食べさせて`/`書かせて`/`待たせて`/`お待たせしました`) and causative-passive `せ`+`ら`+`れ` (`食べさせられました`); kept consecutive JP sentence-ending marks (`！？`/`？！`/`！！`/`？？`) together with `「...！？」と` attribution in `splitJapaneseSentences`; stripped inline furigana via `stripInlineRuby` before deriving title and read time in `custom-readings.ts` `buildPastedReadingItem`.
  - **Track 8 (5 bugs across `lessons/[unitId]/page.tsx`, `LessonPracticeDeck.tsx`, `KoreaderSettingsCard.tsx`, `settings/page.tsx`; all Garden/Orchard/Calendar/i18n/data files clean):** stored `roundIndices` instead of snapshotted `FormationDrillItem[]` in `FormationQuickDrill` for live locale/PT-overlay updates; extracted primitive auto-play dependencies and added `instructionNote` spoiler guard + `learnerEvaluation` + reveal-aware quickPrompts in `LessonPracticeDeck.tsx`; derived `availableLangs` from reactive `useNook().koreaderCards`, refetched `missingExamples` with `cache: "no-store"`, and called `refreshKoreaderCards()` on backfill `done > 0` in `KoreaderSettingsCard.tsx`; reset `snapshotTab` to `"cloud"` on sign-in as well as `"local"` on sign-out in `settings/page.tsx`.
  - Regression tests: `src/lib/__tests__/round69b-audit-fixes.test.ts` (7 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**130 files / 890 tests**), `pnpm build` (39/39 pages). Pushed `463e65b`.

## Round 70 (Gemini Pro `inherit`, starting HEAD `463e65b`; Track 4 graduated `3 / 3`)
- **Wave A results (HEAD `463e65b` -> `7485139`):** **Track 6 `NO_BUGS_FOUND` -> `1 / 3`!** Fixed 14 verified bugs across Tracks 1, 2, 5 (Track 4 untouched, stays **`3 / 3` GRADUATED**; Track 6 untouched, stays **`1 / 3`**):
  - **Track 6:** **`NO_BUGS_FOUND` (`1 / 3`)** across all 16 files.
  - **Track 5 (4 bugs across `article-extract.ts` & `youtube-captions.ts`; 28/30 files clean):** extended `MDASH_OPEN_DELIM_BEFORE_QUOTE_RE` with `'`, `’`, `-`, `\u2013`, `/`, `\x3b` so French elision/hyphen quotes (`l'"..."`, `d’"..."`, `anti-"..."`) preserve straight-quote parity; preserved ASCII comma spacing during double-comma em-dash dedup; skipped HTML comments without inserting spaces in `stripNonContentTags`, `stripTags`, and `<rt>`/`<rp>` (`RUBY_INLINE_STOP_RE`) so React/Next/Vue SSR `<!-- -->` comments never corrupt JP/FR text; kept non-timestamp `NN:NN` prefixes when `parseTimestampLineToSeconds` returns `null` in `cleanPastedTranscript`.
  - **Track 2 (7 bugs across `furigana.ts`, `formation-drill.ts`, `vocab-filter.ts`, `minor-slips.ts`, `typography.ts`; 13/18 files clean):** rewrote `annotateJapaneseText` inline-ruby path to run `annotatePlainJapaneseText` over full plain text first and overlay explicit ruby spans (sub-aligning overlapping segments via `segmentWordWithReading` & prefix/suffix reading subtraction) so cross-boundary context (`道[みち]が空いています`, `お腹[おなか]が空いています`, `気[き]に入っています`, `電[でん]車`) and compound-kanji guards (`洗[せん]車します`) stay intact; simplified `formation-drill.ts` to use context-preserving `annotateJapaneseText` over `${before}${ans}${after}`, folded fullwidth hyphen/apostrophes in `normalizeJapanese`/`prepareForReading`, and handled hyphenated French cloze joins in `joinFrenchCloze`; added `normalizeJpKanaVariants` (conditional `"o"` choonpu variant for `ー`) + fullwidth ASCII/digit & curly apostrophe/hyphen folding in `vocab-filter.ts`; split hyphenated tokens in `resolveClozeAccentTypedWord` (`minor-slips.ts`); eliminated dangling/doubled commas on leading/trailing/consecutive semicolons in `normalizeCardDefinition` (`typography.ts`).
  - **Track 1 (3 bugs across `StudyStream.tsx` & `ProductionFeedbackCard.tsx`; 9/11 files clean):** tracked & cancelled pending `romajiCaretRafRef` on every keystroke/reset/itemChange/accountSwitch/unmount and guarded `document.activeElement === target && target.value === clamped`; reset `lastVocabAutoPlayedRef.current = null` inside `if (itemChanged)` so switching `langFilter` and returning still auto-plays revealed Vocab/Kanji Read cards; annotated JP `WrongAnswerInlineDiff` corrected spans with context-aware furigana (`useMemo` ranges, React Compiler pure) and `leading-[2]`.
  - Regression tests: `src/lib/__tests__/round70a-audit-fixes.test.ts` (10 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**131 files / 900 tests**), `pnpm build` (39/39 pages). Pushed `7485139`.
- **Wave B results (HEAD `7485139` -> `70e11e0`):** **Track 6 returned `NO_BUGS_FOUND` (`2 / 3`!)**, however Track 8 Finding #3 required passing `allItems` in `AskProvider.tsx` (Track 6) and Track 3 Finding #2 required adding `removeGraduatedUnitId` in `offline-queue.ts` & `supabase/sync.ts` (Track 4). Per the strict per-track reset rule, both Track 4 and Track 6 reset to `0 / 3` on `70e11e0`. Fixed 14 verified bugs total across Tracks 3, 7, 8 (+ cross-track touches in Tracks 2, 4, 6):
  - **Track 6:** **`NO_BUGS_FOUND` (`2 / 3` prior to cross-track touch)**; 3-line `allItems` pass-through in `AskProvider.tsx` -> resets to `0 / 3`.
  - **Track 3 (+ cross-track Tracks 2/4/8, 2 Low):** `NookProvider.tsx` cleaned `savedForLater` & `pinnedStudyCards` for both bundled and user-added Reader vocab items in `removeCustomVocabItem` (emitting `upsert_settings` whenever `packedFields.length > 0`); added `addedGraduatedUnitId` (`undo.ts`), `removeGraduatedUnitId` (`offline-queue.ts`, `supabase/sync.ts`, `study-calendar.ts`), and stripped undone unit graduation + pruned empty calendar days on `undoLastRep`; exposed `koreaderCardsLoaded` (reset on account reset and OFF->ON toggle).
  - **Track 7 (7 bugs: 1 High, 4 Medium, 2 Low):** `reading-helpers.ts` split `JP_KA_KATTA_EXCLUDED_RE` from `JP_GODAN_SU_KA_EXCLUDED_RE` for `-かかった` i-adjectives (`暖かかった`/`温かかった`/`細かかった`/`柔かかった`) while keeping counter guards; added `JP_NON_SURU_STEM_RE` guarding `しま`/`した` (preserving `回しました`/`回したい`); added `なか`/`きた`+inflections to `-づく` (`気づかなかった`/`近づきたい`) and `見`+`つ`+`かり`/`から` (`見つかりました`); added godan causatives (`たせる|させる`, `がせ`, `わせ`, `せる`, `isGodanSuStem` `させる`/`させ`) + expanded `JP_VERB_TAIL_RE`/`isValidJpVerbStemTail` for local causative lookup; merged standard `-ば` conditionals + added `cond_e_stem` role in `extractJpKanjiConjugationStems`; updated `splitJapaneseSentences` with `hasClosingQuote` & `JP_NON_QUOTE_TO_PREFIX_RE` so unquoted `！`/`？` splits before standalone `と`-adverbs; disabled "Write story" button with `disabled={!aiAllowed || generating}` in `ReadShelfPanel.tsx`.
  - **Track 8 (+ cross-track Track 6, 5 bugs: 1 Medium, 4 Low):** added `romajiCaretRafRef` + `cancelRomajiCaretRaf` cleanup & activeElement/value guard across `LessonPracticeDeck.tsx`, `lessons/[unitId]/page.tsx` (+ `|| e.repeat` on `FormationQuickDrill` Enter), and `ExerciseExampleCard.tsx` (unwrapped cloze render IIFE for React Compiler `react-hooks/refs`); added optional `allItems` 4th parameter to `summarizeWeakSpotLabels` in `weak-spots-grouping.ts` and passed `allItems` from `AskProvider.tsx`; added `setSnapshotsOpen(false)` on account change in `settings/page.tsx`; cleared `backfillProgress`/`backfillErrorState` on disable & user switch, declared `backfillAbortRef` before effects (React Compiler `react-hooks/immutability`), and gated `showLoading` on `!koreaderCardsLoaded` in `KoreaderSettingsCard.tsx`.
  - Regression tests: `src/lib/__tests__/round70b-audit-fixes.test.ts` (8 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**132 files / 908 tests**), `pnpm build` (39/39 static pages). Pushed `70e11e0`.

## Round 71 (Gemini Pro `inherit`, starting HEAD `70e11e0`)
- **Wave A results (HEAD `70e11e0` -> `4d7183c`):** **Tracks 4, 5, and 6 ALL returned `NO_BUGS_FOUND` (`1 / 3` each)!** Fixed 2 verified bugs in Track 1 (`ProductionFeedbackCard.tsx`; zero cross-track edits):
  - **Track 4:** **`NO_BUGS_FOUND` (`1 / 3`)** across all files (incl. end-to-end verification of `removeGraduatedUnitId`).
  - **Track 5:** **`NO_BUGS_FOUND` (`1 / 3`)** across all 30 files (incl. `offline-replay` `removeGraduatedUnitId` passthrough).
  - **Track 6:** **`NO_BUGS_FOUND` (`1 / 3`)** across all 16 files (incl. `allItems` weak-spot summarization in `AskProvider.tsx`).
  - **Track 1 (1 High, 1 Low in `ProductionFeedbackCard.tsx`; 10/11 files clean):** exported `prepareJpInlineDiff` to snap JP diff ops (and interior `delete` ops) around indivisible kanji ruby spans while preserving mixed kana+kanji splits (`お手洗い`) and removed the out-of-context kun'yomi `annotateJapaneseText(clippedText)` fallback in `renderJpAnnotatedSlice`; folded fullwidth hyphen `\uFF0D` -> `-` and fullwidth/curly apostrophes `[＇’‘]` -> `'` in `foldJapaneseWidth`.
  - Regression tests: `src/lib/__tests__/round71a-audit-fixes.test.ts` (3 test blocks covering all 9 compound repros, interior delete, mixed kana+kanji prefix, and fullwidth punctuation). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**133 files / 911 tests**), `pnpm build` (39/39 static pages). Pushed `4d7183c`.
- **Wave B results (HEAD `4d7183c` -> `07c2b17`):** **Track 8 returned `NO_BUGS_FOUND` (`1 / 3`)!** Fixed 13 verified bugs across Tracks 2, 3, and 7 (zero cross-track edits -> Tracks 4, 5, 6, 8 all stay at `1 / 3`):
  - **Track 8:** **`NO_BUGS_FOUND` (`1 / 3`)** across all Garden/Orchard/Calendar/Lessons/Settings/About/i18n/data files.
  - **Track 3 (2 Medium in `NookProvider.tsx`; all other Track 3 files clean):** moved `restoreFailedRef.current` out of the silent early return into the settle-to-`true` branch alongside `isSyncOffline` so `koreaderCardsLoaded` never hangs `false`; reset `koreaderCardsLoadedForUserRef` + `koreaderCardsLoaded` in all three `isNewSessionUser` blocks, on remote `syncDownForUser` `false -> true` enable, and on `restoreBackupState` `false -> true` enable without snapshot cards (and marked `koreaderCardsLoaded` true when `reading.koreaderCards` is directly restored).
  - **Track 2 (3 Medium, 2 Low across `furigana.ts`, `formation-drill.ts`, `minor-slips.ts`, `saved-words.ts`; 14/18 files clean):** exported `annotateJapaneseParts` in `furigana.ts` and fixed uncovered `々` slices, `々` studied-kanji inheritance, and katakana explicit ruby prefix/suffix subtraction; switched `formation-drill.ts` (`extractContextBlankReading` & full-sentence JP candidates) to `annotateJapaneseParts` so inline ruby brackets never absorb bare kanji across Cloze boundaries; handled leading-hyphen blanks in `joinFrenchCloze` and boundary hyphens on `BLANK_SENTINEL`; isolated hyphen-bounded French `accentHint` values (`était-`, `-être`) in `minor-slips.ts`; folded fullwidth ASCII/digits/hyphens/apostrophes in `saved-words.ts` `createSavedWordSearchMatcher`.
  - **Track 7 (5 Medium, 1 Low in `reading-helpers.ts`; 25/26 files clean):** added `!JP_NON_SURU_STEM_RE.test(curText)` guards to `しま`, `して`, and single-kanji okurigana bridges (`少ししました`, `何します`, `500円します`, `30分している`, preserving `回します`/`回せば`); supported split `ら`+`れ` causative-passive in `がせ`/`わせ` (`泳がせられた`, `言わせられた`, `買わせられた`); expanded `JP_VERB_TAIL_RE` with missing causative/causative-passive tails and widened `followingText.slice(0, 12)` in `lookupJpKanjiDefinition`; merged `見つかって`/`見つかれば` and `気づけば`/`近づけば`/`近づけた`/`近づけて`; merged multi-kana i-adj `-ければ`, `柔かくて`, and negative `-なければ` conditionals (with `!JP_NON_SURU_STEM_RE` guard for `少しなければ`); merged multi-kana godan `-る` causatives (`分からせる`/`変わらせる`/`終わらせた`) and 2-kana stem `-ば` conditionals (`終われば`/`変われば`/`落とせば`/`楽しめば`/`見つければ`/`起こせば`/`増やせば`).
  - Regression tests: `src/lib/__tests__/round71b-audit-fixes.test.ts` (11 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**134 files / 922 tests**), `pnpm build` (39/39 static pages). Pushed `07c2b17`.

## Round 72 (Gemini Pro `inherit`, starting HEAD `07c2b17`)
- **Wave A results (HEAD `07c2b17` — ZERO bugs found across all 4 tracks!):**
  - **Track 4:** **`NO_BUGS_FOUND` (`2 / 3`)**
  - **Track 5:** **`NO_BUGS_FOUND` (`2 / 3`)**
  - **Track 6:** **`NO_BUGS_FOUND` (`2 / 3`)**
  - **Track 8:** **`NO_BUGS_FOUND` (`2 / 3`)**
- **Wave B results (HEAD `07c2b17` -> `79f7e0c`):** Fixed 12 verified bugs across Tracks 1, 2, 3, 7 (zero cross-track edits -> Tracks 4, 5, 6, 8 all stay at `2 / 3` graduation candidates):
  - **Track 1 (2 Medium, 1 Low across `ProductionFeedbackCard.tsx`, `KanjiCanvas.tsx`; 9/11 files clean; `prepareJpInlineDiff` fuzz-verified clean across 380 entries):** applied `finalizeJapaneseRomaji` symmetrically in `sameHiraganaIgnoringLongVowel` (`IMC`, `NHK`, `Aさん`); passed `folded` directly to `annotateJapaneseText` in `toJapaneseReading` when `allowInlineRuby` is true (preserving cross-boundary context, `々`, and compound guards); resolved close-miss Compare overlay labels through `layoutKanjiGuidedLabels([s], CANVAS_SIZE)` in `KanjiCanvas.tsx`.
  - **Track 2 (1 Medium, 1 Low across `formation-drill.ts`, `saved-words.ts`; 16/18 files clean):** expanded `KANJI_RE` to `/[\u4E00-\u9FFF々]/` in `checkClozeAnswer` so `々` blanks, `々` user inputs, and `々[ruby]` participate in reading comparison; reused folded fields across all search branches (`hasDirectKanaQuery`, `hasKanaQuery`, `isLatinQuery`) in `createSavedWordSearchMatcher`.
  - **Track 3 (1 Low in `NookProvider.tsx`; all other Track 3 files clean):** added `koreaderCardsEverLoadedForUserRef` to separate first-load state from background refresh, resetting `koreaderCardsLoaded` on admin recovery in `fetchAiStatus`, reconnect `/api/cards` first fetch, and retry `restoreBackupState` without snapshot cards.
  - **Track 7 (4 High, 2 Medium across `reading-helpers.ts` & `ChatPracticePanel.tsx`; 24/26 files clean):** expanded `JP_NON_SURU_STEM_RE` with multi-kanji time nouns (`時間`/`今週`/`来週`...) and guarded `してき`, `させる`/`させた`/`さ+せ`, `し+ながら`, and `しそう` (plus merged standalone kana `してき`+`た` in `!hasKanji`); widened trailing `ば` to `JP_E_COL_RE` (`引けば`/`焼けば`/`届けば`) and expanded 2-kana stem `-ば` (`始まれば`/`当たれば`/`捨てれば`/`落ちれば`/`浴びれば`); added reusable `hasNakerebaAt`/`hasKerebaAt`/`hasCausativeYouAt` helpers and wired missing `-なければ`/`-よう`/`-らせる` merges (`終わらなければ`/`見つからなければ`/`近づかなければ`/`始まらせる`/`泳がせよう`/`食べさせなければ`); fixed real built-in story leaks for ichidan passive `ら+れ` (`伝えられている`), multi-kanji suru passive `さ+れ` (`設置されている`/`指示されました`), split `て/で+く+れ` (`見守ってくれている`), and `なんだろう` (`店なんだろう`); added `させられなければ`/`せられなければ`/`させられなくて`/`せられなくて`/`させられます`/`せられます` to `JP_VERB_TAIL_RE` and `くなければ` to `JP_I_ADJ_TAIL_RE`; exported `expandJpKanjiVariantHeadwords` and registered split kanji-variant headwords (`暖かい・温かい`, `治る／直る`, `測る・量る`, `降ろす・下ろす`, `夫／主人`) in a deferred pass (keeping dedicated single-word cards at higher priority and deduplicating shared readings in `deferredKanjiReadingStems`) in both `buildReadingWordLookup` and `ChatPracticePanel.tsx`.
  - Regression tests: `src/lib/__tests__/round72b-audit-fixes.test.ts` (10 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**135 files / 932 tests**), `pnpm build` (39/39 static pages). Pushed `79f7e0c`.

## Round 73 (Gemini Pro `inherit`, starting HEAD `79f7e0c`)
- **Wave A results (HEAD `79f7e0c` -> `a3f7c62`):** **3 TRACKS GRADUATED `3 / 3` (Tracks 4, 6, 8)!** Fixed 1 verified production bug in Track 5 (zero cross-track edits):
  - **Track 4:** **`NO_BUGS_FOUND` (`3 / 3` -> GRADUATED!)**
  - **Track 6:** **`NO_BUGS_FOUND` (`3 / 3` -> GRADUATED!)**
  - **Track 8:** **`NO_BUGS_FOUND` (`3 / 3` -> GRADUATED!)**
  - **Track 5 (1 Medium in `src/app/api/read/lookup-word/route.ts`; 29/30 files clean):** added `"User-Agent": "nook-vocab-app/1.0"` to `lookupJisho()` so `jisho.org` no longer rejects Node's default `"node"` UA with HTTP 403; added header assertion in `src/lib/__tests__/round9-lookup-search-error-localization-fixes.test.ts`. Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**135 files / 932 tests**), `pnpm build` (39/39 static pages). Pushed `a3f7c62`.
- **Wave B results (HEAD `a3f7c62` -> `e3d8dec`):** **Tracks 1, 2, and 3 ALL returned `NO_BUGS_FOUND` (`1 / 3` each)!** Fixed 6 verified bugs strictly inside Track 7 (`src/lib/reading-helpers.ts`, `src/components/essays/ChatPracticePanel.tsx`; zero cross-track edits):
  - **Track 1:** **`NO_BUGS_FOUND` (`1 / 3`)**
  - **Track 2:** **`NO_BUGS_FOUND` (`1 / 3`)**
  - **Track 3:** **`NO_BUGS_FOUND` (`1 / 3`)**
  - **Track 7 (1 High, 4 Medium, 1 Low across `reading-helpers.ts` & `ChatPracticePanel.tsx`; 24/26 files clean):** expanded `[お]`/`[ご]` optional polite prefixes and `、` kanji-variant separators in `expandJpKanjiVariantHeadwords` (`[お]仕事`, `暑い、熱い`, `早く、速く`, leaving `じゃ、また` and `2、3日` untouched) and tracked `standaloneWordReadings` in `buildReadingWordLookup` so `降ろす・下ろす` no longer collides with standalone `下ろす` in `deferredKanjiReadingStems` (restoring kana `おろした`/`おろして`/`おろします`); merged `くれる`/`くれ+る` onto kanji te-form verbs (`見てくれる`, `読んでくれる`, `待ってくれる`) and merged/suppressed standalone kana auxiliary fragments (`ている`, `って/んで` progressive, `て/で/って/んで+くれる`, `しなければ`, `ていなかった`) while keeping existential `人がいる`/`部屋にいる` and `無料でくれる` tappable; added `なく` and `hasNakerebaAt` to godan passive (`言われなければ`, `読まれなくて`, `待たれなければ`), godan-su (`起こさなければ`, `落とさなければ`, `増やさなければ`, `伸ばさなければ`, `冷やさなければ`), and widened ichidan i/e-row `なければ` (`浴びなければ`, `滅びなければ`, `錆びなければ`) with `!JP_NON_SURU_STEM_RE` guard; added passive/potential negative & conditional tails (`れていませんでした`, `れていなかった`, `れなければ`, `れていない`, `れなくて`, `れれば`) to `JP_VERB_TAIL_RE`; guarded direct inflection and kanji/kana inflection blocks with `!JP_NON_SURU_STEM_RE.test(curText)` (`少したってから`, `少しない`, `少しなかった`, `少しすぎる`, `何って言った？`, `今ってどう？`, `誰って言った？`); stripped parenthetical annotations `[（(][^）)]*[）)]` from JP `normWord`/`normReading` in `ChatPracticePanel.tsx` `localVocabMap`.
  - Regression tests: `src/lib/__tests__/round73b-audit-fixes.test.ts` (7 tests) + updated `30分している。` expectation in `round71b-audit-fixes.test.ts`. Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**136 files / 939 tests**), `pnpm build` (39/39 static pages). Pushed `e3d8dec`.

## Round 74 (Gemini Pro `inherit`, starting HEAD `e3d8dec`)
- **Wave A results (HEAD `e3d8dec` -> `5b0eab0`):** **Track 1 returned `NO_BUGS_FOUND` (`2 / 3` — graduation candidate)!** Fixed 6 verified bugs across Tracks 2, 3, and 5 (zero cross-track edits; Tracks 4, 6, 8 remain graduated `3 / 3`):
  - **Track 1:** **`NO_BUGS_FOUND` (`2 / 3` -> graduation candidate!)**
  - **Track 2 (1 Medium, 2 Low across `formation-drill.ts`, `saved-words.ts`, `minor-slips.ts`; 15/18 files clean):** projected candidate inline ruby maps (`collectInlineRubyMap` + `projectInlineRubyOntoInput`) onto JP Cloze user inputs without corrupting unrelated multi-kanji compounds (`薔薇[ばら]`, `開[ひら]いた`, particle-trap hints); added ASCII/fullwidth digits `0-9０-９` (requiring at least one Latin letter) to `isLatinQuery` in `createSavedWordSearchMatcher` (`3dpurintaa`, `mp3pureeyaa`, `100paasento`, `1kagetsu`, `24jikan`, `50on`); supported optional leading apostrophe in `resolveClozeAccentTypedWord` (`tokenRe`, `startOffsets`, and `endOffsets` for `'été` hints and single-quoted spans).
  - **Track 3 (1 Medium in `NookProvider.tsx`; all other Track 3 files clean):** exported `reconcileDailyNewCardsAfterUndo` and wired it into both `undoLastRep` (after `revertedState` is finalized) and `revertDailyQueueComplete` so grace-window (`00:00-03:59`) Undo after a cloud sync restores `yesterday`'s `dailyNewCards` counts from `studyCalendar` instead of leaving them stuck on `calendarToday` and flooding unseen cards into the queue.
  - **Track 5 (1 Medium, 1 Low across `article-extract.ts`, `youtube-captions.ts`; 28/30 files clean):** removed shared Portuguese diacritics `ê`/`ô` from the French-only tie-breaker in `detectArticleLanguage` and accepted curly `’` apostrophes in French elisions (`/\b(?:l|d|qu|c|n|j)['’]/`); added XML 1.0 `&apos;` decoding to `decodeXmlEntities` in `youtube-captions.ts`.
  - Regression tests: `src/lib/__tests__/round74a-audit-fixes.test.ts` (6 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**137 files / 945 tests**), `pnpm build` (39/39 static pages). Pushed `5b0eab0`.
- **Wave B results (HEAD `5b0eab0` -> `2d81285`):** Fixed 15 verified bugs across Tracks 1, 3, 5, and 7 (zero cross-track edits -> graduated Tracks 4, 6, 8 remain `3 / 3`):
  - **Track 1 (2 Medium across `ProductionFeedbackCard.tsx`, `StudyStream.tsx`; 9/11 files clean):** stripped inline ruby brackets before `isSameProductionAnswer` and projected unambiguous inline ruby from `modelAnswer` onto fully-covered kanji runs in `userKana` inside `isSameJapaneseAnswerIgnoringScript` (`薔薇[ばら]`, `開[ひら]いた`, `私[わたくし]`, without corrupting `開始`); wired `match.particleTypingHint` early return and localized EN/PT typing-tip banner into Counter Cloze cards in `StudyStream.tsx` (and extended `justCompletedYesterdayInGrace` to cover rolled-over grace-window undo).
  - **Track 3 (2 High, 1 Low in `NookProvider.tsx`; all other Track 3 files clean):** exported `normalizeGraceRolloverForRepUndo`, `isHydratedGraceYesterdayUndo`, and `resolveRevertDailyQueueCompleteTarget` so no-op grace-window cloud rollovers preserve rep Undo across sync & reload and `revertDailyQueueComplete` restores rolled-over `yesterday` effort/calendar/new-card caps; called `setClientNow(now)` across `undoLastRep`, `revertDailyQueueComplete`, `markDailyQueueComplete`, and `startTomorrowEarly` so `todayKey` never lags across the 4:00 AM cutoff.
  - **Track 5 (2 Low across `article-extract.ts`, `youtube-captions.ts`; 28/30 files clean):** tightened `IPV4_OCTET_RE` to `/^(?:0|[1-9]\d{0,2})$/` (rejecting octal IPv4 octets in IPv4/IPv6-mapped/NAT64 addresses) and rejected leading/consecutive dots in `isSafePublicHttpUrl` (stripping at most one trailing FQDN dot); added a second `&amp;` decode pass at the end of `decodeXmlEntities` in `youtube-captions.ts` for double-encoded `&amp;amp;`.
  - **Track 7 (4 High, 3 Medium, 1 Low across `reading-helpers.ts`, `ChatPracticePanel.tsx`; 24/26 files clean):** merged `〜ていく`/`〜ていきます`/`〜ていかない`/`〜ていけば` on `てい`-fused kanji verbs (`歩いていきます`, `出ていきました`, `いていきます`); merged verb+`すぎる`/`すぎた`/`すぎました`/`やすい`/`にくい` and `けたい`; merged `〜まる` negatives (`始まらない`, `止まらない`, `決まらない`, `集まらない`) and `-なくて`/`-なければ` across `JP_GA_VERB_FOLLOW_RE`, `が+ら`, `見+つ+から`, `[わま...]ら`/`から`, `endsWithTeDe+い`, and `しま+わ/わな`; added `suru_sa` + `godan_ru_base` stems for `〜する`/`〜します` conjugation, removed invalid `しられ`/`しさせ` from `case "suru"`, and added the full `られ-` passive/potential paradigm to `JP_VERB_TAIL_RE`; merged/suppressed `〜てくださった` auxiliaries (`くだ+さった/さって/さい/さら`) fixing `jp-orig-komorebi-inn`; merged adverbial `小さく`/`冷たく` unconditionally and kanji `気持ちよさそう`/`気持ちよかった` fixing 6 built-in stories; skipped godan `-ぐ` `いで` okurigana in `tokenizeTextWithGlossary` and added `わなくて`/`わなければ`/`くれなくて`/`くれなければ` to `JP_TE_AUX_SPAN_RE`; indexed deferred bare stems (with stripped `する`/`します` readings) for JP `〜する`/`〜します` curriculum verbs in `ChatPracticePanel.tsx` `localVocabMap`.
  - Regression tests: `src/lib/__tests__/round74b-audit-fixes.test.ts` (13 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**138 files / 958 tests**), `pnpm build` (39/39 static pages). Pushed `2d81285`.

## Round 75 (starting HEAD `2d81285`)
- **Wave A results (HEAD `2d81285` -> `bdf289d`):** Fixed 12 verified bugs across Tracks 1, 2, 3, and 5 (zero cross-track edits -> graduated Tracks 4, 6, 8 remain `3 / 3`):
  - **Track 1 (1 High, 1 Low across `StudyStream.tsx`, `ProductionFeedbackCard.tsx`; 9/11 files clean):** stamped `studyDate: liveToday` on `lastSkippedUndo`/`lastDeletedUndo`, exported `isYesterdayCompletedInGraceWindow` requiring the active undo's `studyDate` to equal `yesterdayIso` (preventing today's skip/delete from being suppressed when yesterday finished earlier in grace), and gated `revertDailyQueueComplete()` strictly on `dayCompleteUndoTokenRef.current === lastDeletedUndo`/`lastSkippedUndo`; replaced flat inline-ruby map in `ProductionFeedbackCard.tsx` with context- and compound-aware projection (`collectModelInlineRubyIndex`/`projectModelInlineRubyOntoUser`) so contiguous per-kanji compounds (`一[いっ]冊[さつ]`, `生[なま]魚[ざかな]`) and repeated polyphonic kanji match cleanly without corrupting unrelated compounds (`開始`).
  - **Track 2 (4 Medium, 2 Low across `formation-drill.ts`, `vocab-filter.ts`, `furigana.ts`, `minor-slips.ts`; 14/18 files clean):** replaced flat inline-ruby projection in `formation-drill.ts` with context- and compound-aware projection (preserving bare/differently-read repeated polyphonic kanji like `空[そら]の下で、おなかが空いた。` and particle-typing hints); expanded `addTermToCurriculumIndex` in `vocab-filter.ts` for JP parenthetical alternatives (`トイレ（お手洗い）`), optional bracket forms (`[お]仕事`, `[お]土産`), and paired headwords (`治る／直る`, `暑い、熱い`, `暖かい・温かい`, `測る・量る`, `降ろす・下ろす`, `夫／主人`) while keeping non-pair phrases (`わあ、すごい人ですね`, `キャプテン・クック`, `2、3日`) intact; added unique anchor-based gap alignment (`resolveAnchoredGapFurigana`) in `furigana.ts` `annotateJapaneseParts` for interior explicit ruby spans (`["図", "書[しょ]", "館"]`, `["日", "本[ほん]", "語"]`); folded French ligatures `œ`/`æ` and punctuation in `normalizeAccentComparison` and removed the brittle punctuation-sensitive `indexOf` gate in `resolveClozeAccentTypedWord`; expanded `segmentWordWithReading` pair alignment to handle slash-separated multi-reading pairs (`夫 / 主人`) and shared-reading kanji homophone pairs (`暑い、熱い`, `治る／直る`, `速い・早い`, `暖かい・温かい`) while preserving numeric/irregular pairs (`1日／2日`, `2、3日`); normalized katakana readings in `stemReadings` registration/lookups and registered multi-kanji-run compound verb stems (`間に合う`, `引っ越す`, `召し上がる`, `気に入る`).
  - **Track 3 (2 High in `NookProvider.tsx`; all other Track 3 files clean):** tracked `lastQueueCompletedDateRef` on `markDailyQueueComplete` (cleared on revert/rep/undo/startTomorrowEarly/dismiss/reset/restore/clock-rollover) and required `lastQueueCompletedDate === yesterday`/`today` in `resolveRevertDailyQueueCompleteTarget` so `revertDailyQueueComplete` never reverts yesterday unless this session completed yesterday (or strips rep-earned goals); exported `isRepUndoSnapshotValidForNow` and wired it into `refreshClock`, `syncDownForUser`, and the top of `undoLastRep` to clear expired overnight snapshots past the 4:00 AM BRT cutoff; exposed `studyDate` on `lastRepUndo`.
  - **Track 5 (2 Low across `youtube-captions.ts`, `src/app/api/read/extract/route.ts`; 28/30 files clean):** updated `parseTimedTextXml` to skip self-closing `<text .../>` tags without swallowing subsequent cues and to parse single-quoted `start='...'` attributes; stripped FQDN trailing dot (`sniHost = rawHost.replace(/\.$/, "")`) before setting TLS SNI `servername` in `requestWithPinnedIp`.
  - Regression tests: `src/lib/__tests__/round75a-audit-fixes.test.ts` (12 tests) + updated `round74b-audit-fixes.test.ts` for `lastQueueCompletedDate`. Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**139 files / 971 tests**), `pnpm build` (39/39 static pages). Pushed `bdf289d`.
- **Wave B results (HEAD `bdf289d` -> `eaec4e7`):** Fixed 13 verified bugs across Tracks 1, 3, 5, and 7 (zero cross-track edits -> graduated Tracks 4, 6, 8 remain `3 / 3`; Track 7 Bug 11 was already covered by `expandJpKanjiVariantHeadwords` in `ChatPracticePanel.tsx:584-611`):
  - **Track 1 (1 Medium in `StudyStream.tsx`; 10/11 files clean):** updated `isYesterdayCompletedInGraceWindow` so skipping/deleting today's last card (`activeUndoStudyDate === todayKey && todayKey !== yesterdayIso`) allows today's `markDailyQueueComplete()` even before `dailyEffort` rolls over from yesterday.
  - **Track 3 (1 Medium in `NookProvider.tsx`; all other Track 3 files clean):** generalized `normalizeGraceRolloverForRepUndo` to mask any clean stale-date zero-progress rollover matching `resolveEffectiveStudyDate(prev.dailyEffort, now)` while rejecting remote prior-day edits and remote early-tomorrow starts, preventing daytime/skipped-day Wrong or non-core KOReader reps from losing local Rep Undo on cloud sync-down.
  - **Track 5 (1 Low in `article-extract.ts`; 29/30 files clean):** replaced ASCII `\b` in `detectArticleLanguage`'s French elision tie-breaker with Unicode-aware `/(?:^|[^\p{L}])(?:l|d|qu|c|n|j)['’]\p{L}/u` so accented possessives (`Martín's`) and quoted single letters (`Section 'C'`, `rock 'n' roll`, `Vitamina 'D'`) no longer flip EN/PT articles to FR.
  - **Track 7 (3 High, 6 Medium, 1 Low across `reading-helpers.ts`, `ChatPracticePanel.tsx`, `essay-annotations.ts`; 23/26 files clean):** included 2-char curriculum verbs (`行く`/`置く`/`折る`) via `allowShortGlossary = true` + `stemAmbiguityGroup` in `ambiguousDeferredStemKeys` and expanded `JP_TE_AUX_SPAN_RE` so `いきます`/`おきます`/`おります` no longer resolve to `生きる`/`起きる`/`降りる`; classified godan `-る` verbs (`JP_GODAN_IE_RU_KANA`/`JP_GODAN_IE_RU_KANJI` + single-kanji `-る` non-ichidan check) as `godan_ru_base` preventing bogus `はしない`->`走る` / `はいない`->`入る` / `まいてください`->`参る` / `切ない`->`切る` matches; added word-boundary guards on non-glossary short pure-hiragana `inlineMatchers` (`きょう`/`しかし`/`それで`/`すると`); restricted `〜します` suru classification and bare exact registration to real suru-noun stems (`isJpSuruNounStem`), emitting godan `-す` stems (`godan_su_base`, `a_stem_su`, `masu_su`, `potential_e_stem`, `volitional_o_stem`) for godan `-す` `〜します` entries (`話します`, preventing bogus `"失礼いた"` and `"はなする"`); excluded non-i-adjectives (`きれい`/`嫌い`/`におい`/`〜くらい`/`〜なさい`) and non-verb `つ` nouns/counters (`一つ`–`九つ`/`いくつ`/`あいさつ`) from kana stemmers; generalized ichidan volitional `〜よう` (guarding `〜ない`/`でした`) and `〜てみよう` merges; added general pure-hiragana polite `〜ました`/`〜ます` merges plus shipped-story hiragana & kanji compound reassembly rules (`やわらか`/`わめきました`/`ひびきました`/`くつろいでいた`/`つぶやいた`/`くっついて`/`ねむっていました`/`さげた`/`とまりました`/`かしげました`/`曲がりくねった`/`まがり`/`またがり`/`わからず`/`ハンドルにつけた`/`駆けつけた`/`抱きしめて`/`握りしめました`/`めいちゃん`); added `〜にくい`/`〜やすい`/`〜すぎる`, `volitional_o_stem`, contracted causative-passive (`され-`), and `potential_e_stem` (with ichidan `base` priority and Step 4 single-kanji noun guard); exported `isFrenchEtePastParticiple` in `ChatPracticePanel.tsx` supporting arbitrary intervening adverbs while preserving nominal summer contexts; dropped no-op (`original === suggestion`) and duplicate edits in `sanitizeEssayCorrections` and split Japanese notes on `。` without requiring whitespace in `splitEssayCorrectionNote`.
  - Regression tests: `src/lib/__tests__/round75b-audit-fixes.test.ts` (13 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**140 files / 984 tests**), `pnpm build` (39/39 static pages). Pushed `eaec4e7`.

## Round 76 (starting HEAD `eaec4e7`)
- **Wave A results (HEAD `eaec4e7` -> `0eaab1a`):**
  - **Track 3 (Provider, Shell & PWA): `NO_BUGS_FOUND` -> streak advances to `1 / 3`!** (Untouched by `0eaab1a`.)
  - **Track 1 (1 Medium, 1 Low across `ProductionFeedbackCard.tsx`, `StudyStream.tsx`; 9/11 files clean):** replaced cross-run `unambiguousTokens` tiling in `ProductionFeedbackCard.tsx` with intra-run contiguous sub-runs (excluding bare kanji substrings) and context-checked occurrence resolution (`resolveInlineRubyOccurrences` / `isContextSideConflict`, including Japanese particle-pair tolerance) so separate runs (`今[いま]、日[ひ]`, `上[うえ]・手[て]`) never stitch across clause boundaries (`今日`, `上手`) and `allSame` never corrupts extra or out-of-context kanji (`空の下で、おなかが空きました`, `大人料理`); clamped `dailyPhraseEffort` in `StudyStream.tsx` to at least `1` whenever `dailyRatio > 0` so large queues show `Just started` / `Começando` instead of `Quiet today` / `Tranquilo hoje` after reviewing cards.
  - **Track 2 (2 High, 1 Medium, 1 Low across `vocab-filter.ts`, `furigana.ts`, `formation-drill.ts`; 15/18 files clean):** shared `splitPairedJpTerm` across indexing and lookup in `vocab-filter.ts`, retained combined kanji forms in `jpKanjiWords` without concatenating readings into `jpAllReadings`, and matched paired queries when the combined form or every split sub-term matches (so all paired `SEED_STUDY_ITEMS` self-match, reversed pairs deduplicate, and half-new pairs like `治る／綻びる` are preserved); stripped parenthetical notes into `readingCore`, split `readingParts` on `[/／・、]`, and added `/(\s*、\s*)/` to paired word splitters in `furigana.ts` `segmentWordWithReading` while preserving numeric/irregular pairs (`1日／2日`, `2、3日`); replaced cross-run token stitching in `formation-drill.ts` with intra-run contiguous sub-runs and strict context-checked occurrence resolution (with Japanese particle-pair tolerance preserving `particleTypingHint`); added enclosing mastered `exactWords` and multi-kanji-run `stemReadings` checking (with kanji-boundary and reading-pattern guards) to `annotateJapaneseParts` in `furigana.ts` so mastered words like `お金[かね]`, `お母[かあ]さん`, `["図", "書[しょ]", "館"]`, `引[ひ]っ越[こ]しました`, and `組[く]み立[た]てました` suppress furigana without leaking onto unmastered compounds (`大[だい]学[がく]生[せい]`, `お金[かね]持[も]ち`).
  - **Track 5 (1 Medium, 1 Low across `article-extract.ts`, `youtube-captions.ts`; 28/30 files clean):** normalized `sample` with `.normalize("NFC")` before lowercasing and tightened French elision left boundary to `(?:^|[^\p{L}\p{M}\p{N}'’])` in `detectArticleLanguage` (fixing NFD text and English contractions like `rock'n'roll` / `I'd've`); tightened `parseTimedTextXml` `<text>` tag match (`<text(?=[\s/>])` and `</text\s*>`) and `start` attribute match (`(?:^|\s)start\s*=\s*`) to ignore `<text-style>`, `<text:span>`, and `data-start`.
  - Regression tests: `src/lib/__tests__/round76a-audit-fixes.test.ts` (8 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**141 files / 992 tests**), `pnpm build` (39/39 static pages). Zero cross-track edits -> Tracks 4, 6, 8 remain **GRADUATED (`3 / 3`)** and Track 3 remains **`1 / 3`**. Pushed `0eaab1a`.
- **Wave B results (HEAD `0eaab1a` -> `59098c7`):** Fixed 21 verified bugs across Tracks 1, 3, 5, and 7 (plus proactively mirrored Track 1's kana-expanded inline ruby fixes and ellipsis normalization in Track 2 `formation-drill.ts`; zero edits to graduated Tracks 4, 6, 8 which remain `3 / 3`):
  - **Track 1 (1 High, 3 Medium, 1 Low across `ProductionFeedbackCard.tsx`, `StudyStream.tsx`; 9/11 files clean):** upgraded `ProductionFeedbackCard.tsx` inline-ruby context matching to use bracket-safe kana-expanded context (`extractJpKanaContext`), broadened `JP_CONTEXT_PUNCT_RE` to include `…〜～“”"'‘’`´«»`, removed the overly broad `bare.includes(subPlain)` drop filter, unified `runsByPlain` + `subRunsByPlain` scoring with full-run tie-breaking, and required `bestScore > 0` (fixing zero-score interior sub-run false positives/negatives); extracted `currentReviewState` with `Object.hasOwn` above `handleGrade` in `StudyStream.tsx` and added it to the `useCallback` dependency array (clearing ESLint warning).
  - **Track 2 (proactive mirror in `formation-drill.ts`):** applied the same kana-expanded context, broadened punctuation, unified full/sub-run scoring, and `bestScore > 0` rules to `checkClozeAnswer`, and added `…（）()“”"` stripping to `normalizeJapanese`.
  - **Track 3 (1 Medium, 3 Low across `TopNav.tsx`, `src/app/layout.tsx`, `NookProvider.tsx`; streak reset `1 / 3 -> 0 / 3`):** moved desktop/mobile nav breakpoint from `sm:` to `md:` in `TopNav.tsx` and `layout.tsx`, tightened mobile/desktop control sizing and hid Ask text below `sm:` (fixing Chromium-verified horizontal overflow on 360px–768px PT/admin/trip layouts); added `aria-pressed`, desktop nav `aria-label`, `aria-current="page"`, and decorative SVG `aria-hidden="true"` in `TopNav.tsx`; added `Object.hasOwn` guards in `NookProvider.tsx` (`normalizeGraceRolloverForRepUndo`, `undoLastRep`, `setPinnedStudyCard`, `setUnitMode`, `toggleDefiLessonStudied`, `setDefiLessonMode`, `saveReadingChapter`), moved `clearRepUndo()` after the locked-unit early return in `setDefiLessonMode`, and added `enqueueCloudWork` to the auth/sync `useEffect` dependency array (clearing ESLint warning).
  - **Track 5 (1 Low in `article-extract.ts`; 29/30 files clean):** restricted the post-apostrophe character in `detectArticleLanguage`'s French elision regex to French vowels + mute `h` (`[aeiouyhàâæéèêëîïôœùûüÿ]`), fixing EN (`R&D's`, `A's, B's, and C's`, `C'mon`) and PT (`caixa d'água`) misclassifications.
  - **Track 7 (3 High, 5 Medium, 3 Low across `reading-helpers.ts`, `GradedReaderView.tsx`, `ChatPracticePanel.tsx`, `essay-annotations.ts`; 22/26 files clean):** added `JP_GODAN_POTENTIAL_ICHIDAN_COLLISIONS` so colliding godan verbs register `cond_e_stem` instead of hijacking unseeded ichidan partners (`込める`, `立てる`, `着ける`, `進める`, `休める`, `痛める`, `脱げる`, `知れる`); enforced preceding word/particle boundaries on 3+ char non-glossary kana stems (blocking `きをつけ` mid-word and `でかけ` swallowing location particle `で`); deferred pure-hiragana curriculum verbs/i-adjectives and 3+ char pure-hiragana inline matchers into the cross-headword ambiguity check (`かける`/`掛ける`, `つける`/`付ける`, `いれる`/`入れる`, `あげる`/`上げる`, `とる`/`取る`/`撮る`); exported hardened `isFrenchEtePastParticiple` (supporting `en effet`/`en fait`/`en réalité`, rejecting `d'un`/`l'autre`, scanning all `été` occurrences when `precedingText` is omitted) and `getFrenchHomographCacheScope` from `reading-helpers.ts`, re-exported in `ChatPracticePanel.tsx`, and wired `cacheScope` into `GradedReaderView.tsx` so FR homographs (`été`, `est`, `livre`, `porte`, etc.) do not poison `localStorage` lookup cache; prevented `splitEssayCorrectionNote` from splitting inside quoted Japanese `「...。」`; guarded `JP_TE_AUX_SPAN_RE` against `そして` and continuing non-auxiliary words (`いくら`, `いくつ`, `おくりました`, `おくれました`); permitted 3-char pure-hiragana inline matchers after multi-char particles (`から`/`て`/`より`/`けど`) and matched tokens (`plainBuf === ""`); excluded 2-kanji compound godan `-す` stems in `isJpSuruNounStem` and stopped irregular `くる`/`する`/ichidan `いる`/`居る` from generating godan `-る` stems; merged `聞きつけ`, `苔むし(+た/て)`, `そうめん`, and ICU-split pure-hiragana polite verb prefixes (`はじまり`, `おわり`, `こまり`, `みつけ`, `わすれ`, `おぼえ`); skipped `痛い` (`いた`) after location particle `に`.
  - Regression tests: `src/lib/__tests__/round76b-audit-fixes.test.ts` (14 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**142 files / 1,006 tests**), `pnpm build` (39/39 static pages). Pushed `59098c7`.

## Round 77 (starting HEAD `59098c7`)
- **Wave A results (HEAD `59098c7` -> `c9d89a2`):**
  - **Track 5 (API Routes & Security): `NO_BUGS_FOUND` (30/30 files clean) -> streak advances to `1 / 3`!** (Untouched in `c9d89a2`.)
  - **Track 1 & Track 2 (unified JP inline-ruby projection across `formation-drill.ts` and `ProductionFeedbackCard.tsx`):** extracted shared `collectJapaneseInlineRubyIndex` and `projectJapaneseInlineRuby` into `src/lib/formation-drill.ts` and delegated `ProductionFeedbackCard.tsx` to them (removing ~330 lines of duplicated code). Replaced 32-char substring slicing with a single full-sentence reading offset map (`buildJpFullReadingMap`, splitting non-kanji prefix/suffix segments via `segmentWordWithReading` and expanding leftover `〆[しめ]`/`Extension-A` inline ruby) so partially annotated compounds (`電[でん]車`, `上[じょう]手な`, `毎[まい]日`, `自[じ]動[どう]車`) keep true compound readings and long ruby strings (`>32` chars) never orphan brackets; stored both plain-surface and raw/choonpu-expanded kana context (`JpContextSide`) so adjacent custom-ruby kanji (`今日[こんにち]、明日[みょうにち]`, `市場[しじょう]、店[てん]`), unlisted kanji chains (`檸檬、薔薇、葡萄`), and choonpu contexts (`かれえ店わひろい` particle hint) match cleanly; added document-order grouped winner-set tiebreaking (`plainStart` ordering) so unrelated sub-runs or full-runs never break 2-to-2 ties; added optional `allowReuse` fallback pass after 1-to-1 greedy resolution for repeated kanji matching kanji+kana models (`薔薇[ばら]...ばら`, `開[ひら]いた...ひらいた`) while preserving mixed-reading and conflicting-context guards.
  - **Track 2 (`furigana.ts`, `kanjivg.ts`, `unit-limits.ts`):** guarded `isSpanMasteredInContext`'s direct `isRubyTokenMastered` fast path with `isInsideLargerDictCompound` (backed by cached `getSentenceDictByMatch`) so mastered sub-words/stems never leak into unmastered compounds (`本[ほん]屋[や]`, `日[に]本[ほん]語[ご]`, `大[だい]学生[がくせい]`, `花[はな]見[み]する`, `お金[かね]持[も]ち`) while adjacent distinct words (`毎月[まいつき]貯金`, `毎年[まいねん]市場[しじょう]`) still suppress; kept leading-digit numeric separator expressions (`2、3日` / `に、さんにち`) intact in `registerMasteredWord`, `isWordMasteredForDisplay`, and `segmentWordWithReading` (never registering bogus `3日` = `さんにち`); populated Portuguese `reasonPt` on all three early-return error paths in `validateKanjiFreestyle`; added `Object.hasOwn` guards in `summarizeUnlockedCurriculum` (`TRACK_LABELS`) and `retireCompetingActiveUnits` (`nextUnitStates`, `cleanVocabPrepInit.map`, `cleanSprintInit.map`, `nextDefiSprintLessons`, `nextDefiVocabPrepLessons`).
  - **Track 3 (`NookProvider.tsx`, `ActiveStudyTimeTracker.tsx`, `TopNav.tsx`):** moved `clearRepUndo()` strictly after no-op/rejection early returns in `deleteItem`, `restoreDeletedItem`, `setUnitMode`, and `saveComposition`; synchronized `ActiveStudyTimeTracker`'s render clock with `nowMs` from `useNook()` and re-evaluated `extra_study` -> `study` inside the 5s interval upon midnight rollover; added `aria-current="page"` on the active About and Settings header links in `TopNav.tsx`.
  - Regression tests: `src/lib/__tests__/round77a-audit-fixes.test.ts` (8 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**143 files / 1,014 tests**), `pnpm build` (39/39 static pages). Zero edits to graduated Tracks 4, 6, 8 (`3 / 3`) or clean Track 5 (`1 / 3`). Pushed `c9d89a2`.
- **Wave B results (HEAD `c9d89a2` -> `0be39ba`, Claude Opus high):**
  - **Track 1 (Study UI): `NO_BUGS_FOUND` -> `1 / 3`!** (Old vs new `isSameJapaneseAnswerIgnoringScript` compared on 54 hand-written + 984 fuzzed seed pairs with zero diffs.)
  - **Track 3 (1 Low):** added `extra_study -> study` as a seamless transition in `ActiveStudyTimeTracker.tsx` so midnight rollover or undoing the goal rep no longer pauses time counting until the next interaction.
  - **Track 5 (3 Low):** `parseTimedTextXml` now strips entity-escaped caption formatting tags (`<i>`, `<font ...>`) after decoding (without inserting spaces); added exported `decodeNumericCharRef` (HTML spec windows-1252 C1 remap, U+FFFD for NUL/surrogates/out-of-range) used by `decodeHtmlEntities` and `decodeXmlEntities` (`&#151;` routes through prose em-dash rewrite); applied `replaceProseEmDashes` to literal em dashes in HTML and plain-text article paragraphs for consistency with `&mdash;` and titles.
  - **Track 7 (3 Low):** closing-quote negative lookahead on the Latin branch of `splitEssayCorrectionNote` (French `« ... . »`); `getFrenchHomographCacheScope` now appends the preceding function word to `nom:`/`verb:` scopes (separating `le tour`/`la tour`, `le son`/`dans son`, `la suite`/`de suite`) and adds `poste`; `ChatPracticePanel` scopes FR homograph cache keys and skips the article-stripped offline noun catalog for verb uses (`te montre`, `elle poste`).
  - Regression tests: `src/lib/__tests__/round77b-audit-fixes.test.ts` (5 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**144 files / 1,019 tests**), `pnpm build`. Pushed `0be39ba`.

## Round 78 (starting HEAD `0be39ba`)
- **Wave A results (HEAD `0be39ba` -> `07a48e6`):**
  - **Track 1 (Study UI): `NO_BUGS_FOUND` -> `2 / 3`!**
  - **Track 2 (1 Medium, 1 Low-Medium in `furigana.ts`):** `isInsideLargerDictCompound` now skips dictionary windows that partially overlap another explicit ruby span (fixing `明日[あした]本[ほん]` / `毎日[まいにち]本[ほん]` regression where mastered `本` showed furigana); widened `INLINE_RUBY_TOKEN_RE` and in-function kanji tests (`INLINE_KANJI_CHAR_RE`) in `annotateJapaneseParts` to CJK Ext-A, compatibility ideographs, and `〆` (fixing `〆切[しめきり]` misparse and literal bracket leaks; Cloze `しめきり` now passes).
  - **Track 3 (1 Low in `ActiveStudyTimeTracker.tsx`):** shared `accrueElapsed` helper now credits the partial slice since the last 5s tick before every flush (category change cleanup, visibility hidden, pagehide), and drives the interval tick.
  - **Track 5 (2 Low in `youtube-captions.ts`):** escaped `<br>` becomes a space (`CAPTION_LINE_BREAK_RE`) and escaped ruby `rt`/`rp` are removed with their content (`CAPTION_RUBY_READING_RE`) before formatting-tag stripping.
  - Regression tests: `src/lib/__tests__/round78a-audit-fixes.test.ts` (4 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**145 files / 1,023 tests**), `pnpm build` (39/39). Pushed `07a48e6`.
- Launched **Wave B** (Tracks 1, 2, 3, 7) at `07a48e6`. Track 5 queued for Round 79 wave A.
- **Wave B results (at `07a48e6`):** Track 1: 1 Low (missing `aria-pressed` on toggle buttons, streak `2/3 -> 0/3`). Track 2: 1 Low perf (straddle guard ran before dictionary lookup). Track 3: 2 Low (watch-playback slices and pagehide not using `accrueElapsed`). Track 7: 4 bugs (clitic `le/la/les` and elided `l'` homograph scopes, chat elided cache keys and catalog gender mismatch, note splitter breaking inside quoted examples).
  - Fixes: `aria-pressed` in weak-spots, extra-cards, `DayCompleteCard`, `StudyStream`; straddle guard moved after dictionary lookup in `isInsideLargerDictCompound`; `accrueElapsedRef` + `creditSlice()` for watch play/pause and pagehide; `FR_CLITIC_HOST_RE` in `getFrenchHomographCacheScope`; elided-stem scoping and determiner gender check in `ChatPracticePanel`; quote-depth scanner `splitNoteSentencesOutsideQuotes` in `essay-annotations.ts`.
  - Regression tests: `src/lib/__tests__/round78b-audit-fixes.test.ts` (10 tests). Verified: typecheck, lint (0 errors), `pnpm test` (**146 files / 1,033 tests**), build (39/39). Pushed `c8d3fb4`.

## Round 79
- Launched **Wave A** (Tracks 5, 1, 2, 3) at `c8d3fb4`. Track 7 queued for wave B.
- **Wave A results (at `c8d3fb4`):** Track 5 `NO_BUGS_FOUND` (`1/3`). Track 3 `NO_BUGS_FOUND` (`1/3`; unverified TopNav popstate stale-pathname lead noted). Track 1: 1 Low (KanjiCanvas Guided toggle missing `aria-pressed`). Track 2: 5 bugs (ヶ/ヵ counters rejected, kanji-numeral counter answers rejected, nuance diff pulling shared kanji noun into highlight before particles, missing readings for 一昨日/下さい/八百屋, Hepburn `tch` romaji not converted).
  - Fixes: `aria-pressed` on Guided; `normalizeJapanese` folds ヶヵ to か; `foldJapaneseKanjiNumerals` comparison for digit-written candidates; `JP_CASE_PARTICLE_RE` skips JP prefix pullback; curated furigana entries; `HEPBURN_TCH_RE` in `safeToKana`.
  - Tests: `round79a-audit-fixes.test.ts` (7). Verified: typecheck, lint (0 errors), **147 files / 1,040 tests**, build 39/39. Pushed `78da9d3`.
- Launched **Wave B** (Track 7) at `c8d3fb4`-equivalent Track 7 files (launched during verification; Track 7 files untouched by `78da9d3`).

## Round 80
- Audited Track 7 (at `c8d3fb4` Track 7 files) and Tracks 2, 3, 5 (at `78da9d3`).
  - Track 3 `NO_BUGS_FOUND` (`2/3`). TopNav popstate lead disproved for realistic paths. Noted PT leak of English `askHint` prefix on Ask fallback path; fixed on the Track 1 side (StudyStream localizes the prefix), resetting nothing extra (Track 1 already `0/3`).
  - Track 7: 3 Low (note splitter at "p. ex."; French sentence splitter breaking after etc./p. ex./av. J.-C.; merged dialogue sentences losing offsets with double spaces).
  - Track 5: 1 Medium (page-wide `<form>` stripping every paragraph, 422 on ASP.NET pages).
  - Track 2: 2 bugs + 1 accepted finding (i-adjective stems for たい/〜しい/〜かい okurigana; reading alignment without backtracking, 国に帰る; 今何/今何時 readings).
- Fixes: `NOTE_P_ABBREV_END_RE` + fallback lookbehind; `FR_CONTINUING_ABBREV_END_RE` merges and raw-gap merging in `splitFrenchSentences`; `collectArticleParagraphs` + `NON_CONTENT_TAGS_KEEP_FORM` retry; broadened i-adjective suffixes; backtracking `tryAlign` scored by `scoreKnownKanjiReadings`; curated 今何時/今何を/今何が; StudyStream `Salvo da leitura:` hint.
- Tests: `round80-audit-fixes.test.ts` (10). Verified: typecheck, lint (0 errors), **148 files / 1,050 tests**, build 39/39. Pushed `8bf9f86`.

## Round 81
- Launched Tracks 3, 2, 5, 7 at `8bf9f86`. Track 1 queued.
- **Results (at `8bf9f86`):** Track 3 `NO_BUGS_FOUND` -> **GRADUATED `3/3`**. Track 5 `NO_BUGS_FOUND` (`1/3`). Track 7: 3 bugs in `segmentJpPlainTappableWords` (Vたい of 会/読-type verbs split; adverbial く dropped before kanji/punctuation; compound verbs 手伝/間違/申し込/気付 split). Track 2: 2 bugs (kanji-numeral fold not kana-folded so 六カ月 rejected; 毎月 read まいげつ due to last-wins harvest).
- Fixes: `JP_GODAN_U_TAI_KANJI_RE`/`JP_GODAN_MU_TAI_KANJI_RE`, adverbial く merge (incl. 明|る|く), 付+い+て merge, `JP_COMPOUND_VERB_HEADS` fold; numeral fold compares `kanaInputKeepChoon`/`candKanaKeepChoon`; curated 毎月 まいつき.
- Tests: `round81-audit-fixes.test.ts` (5). Verified: typecheck, lint (0 errors), **149 files / 1,055 tests**, build 39/39. Pushed `6b9b56b`.

## Round 82
- Launched Tracks 1 and 5 during Round 81 verification (their files untouched by `6b9b56b`). Tracks 2, 7 next at `6b9b56b`.
- **Results:** Track 1 `NO_BUGS_FOUND` at `8bf9f86` (`1/3`). Track 5: 2 Low at `8bf9f86` (short French detected as PT; missing named entities). Track 7: 4 bugs at `6b9b56b` (にしています/ようにします fragment, あれば cut to あれ, 頑張って split, kanji+し+そう losing し). Track 2 audit at `6b9b56b` still running.
- Fixes: elision stripping + neutral "que" + extended stopwords in `detectArticleLanguage`; 31 named entities; にし split before ま; あれ+ば merge; 頑+張 compound head; し+そう pre-pass fuse.
- Tests: `round82-audit-fixes.test.ts` (6). Verified: typecheck, lint (0 errors), **150 files / 1,061 tests**, build 39/39. Pushed `785e754`.

## Round 83
- Launched Tracks 1, 5, 7 at `785e754` (Track 2 from Round 82 still running at `6b9b56b`; its files are unchanged since).
- Track 2 (Round 82 audit at `6b9b56b`) `NO_BUGS_FOUND` -> `1/3`. Not counted: homophone kanji passing by reading (design), nuance-diff kana suffix splits (cosmetic), story-only misreadings overridden by authored ruby, drawDrillRound variety after wrap.
- **Results (at `785e754`):** Track 2 `NO_BUGS_FOUND` (`2/3`). Track 5 `NO_BUGS_FOUND` (`1/3`). Track 1: 1 Low (admin Edit card modal closes on drag-select release over backdrop). Track 7: 1 cluster (single-hiragana ICU fragments dropped in graded stories: ねこ, あたたかさ, かかって, さっくり, らせん, はらい, そまり, おそく).
- Fixes: `editBackdropPressRef` mousedown guard; kana-run rejoin pre-pass (`JP_KANA_RUN_START_RE`, particle-shaped ね/か/は only after punctuation/を/が, chain absorption, ねこ|の split, nominalizer さ, `JP_INFLECTION_TAIL_RE` exclusion so verb stems like 上|が|ら|ない stay with inflection rules). First attempt broke 9 existing segmentation tests; narrowed and re-verified.
- Tests: `round83-audit-fixes.test.ts` (3). Verified: typecheck, lint (0 errors), **151 files / 1,064 tests**, build 39/39. Pushed `37a7e8a`.

## Round 84
- Launched Tracks 2, 5 during Round 83 verification (files untouched by `37a7e8a`). Tracks 1, 7 at `37a7e8a`.
- **Results:** Track 5 `NO_BUGS_FOUND` (`2/3`). Track 1 `NO_BUGS_FOUND` (`1/3`). Track 2: 1 Medium (validateKanjiFreestyle accepted swapped close parallel strokes, 463 adjacent swaps across 423 geometries). Track 7: 2 regressions from Round 83 pre-pass (は glued after closing quotes; さしま truncation) + 4 older story splits (あめちゃんと, からだ, みなさい, ちりん).
- Fixes: adjacent-pair swap check (swapped + 0.08 < identity) routing into existing swap diagnosis (jitter false-rejection set unchanged vs baseline); `JP_CLOSING_PUNCT_END_RE` exclusion; masu tail after ま; ちゃんと / からだ pre-pass splits; みな+さい after て/で and ちり+ん merges.
- Verified: typecheck, lint (0 errors), **151 files / 1,068 tests**, build 39/39. Pushed `4bdfa0e`.

## Round 85
- Launching Tracks 5, 1, 2, 7 at `4bdfa0e`.
- **21:05 PST:** Round 85 auditors failed to start: Claude Opus individual quota reached (resource_exhausted). All subagents killed. Paused awaiting user decision on model. Nothing uncommitted; HEAD `4bdfa0e` = origin/main.
- **03:34 PST (2026-12-20):** Resumed Round 85 (Tracks 5, 1, 2, 7) at `4bdfa0e` using current inherited model Gemini Pro (per user request).
- **Round 85 partial results (at `4bdfa0e`, Gemini Pro):** Track 5 `NO_BUGS_FOUND` -> **GRADUATED `3 / 3`**! Track 1 `NO_BUGS_FOUND` -> **`2 / 3`**! Waiting on Tracks 2 and 7.
- **Round 85 final results (at `4bdfa0e`, Gemini Pro):**
  - Track 5: `NO_BUGS_FOUND` -> **GRADUATED `3 / 3`**.
  - Track 1: `NO_BUGS_FOUND` -> **`2 / 3`**.
  - Track 2: 5 verified bugs (non-adjacent kanji stroke swaps accepted; `stripHaneHook` `0.14` bend-check cliff rejecting hookless strokes & 0.3% jitter; digit-counter verb furigana dropped in `annotatePlainJapaneseText`; `prepareForReading` missing `ヶ/ヵ -> か`; kana-frame + kanji-numeral Counter Cloze answers rejected).
  - Track 7: 5 verified bugs (Round 84 `ちゃんと` adverb regression; Round 83/84 particle fusion after digits/symbols & `おこのみ -> おこ`; `ChatPracticePanel` FR offline lookup reflexive/nominal & `ma/ta/sa/quelle` gender & cache collisions; `…付|い|てい` progressive drop; 15 residual built-in story splits).
  - User-requested UI updates bundled into `ae46937`: removed TopNav language switcher, restored mobile Ask/Perguntar label, derived `langFilter` from `studyLanguages` in `NookProvider`, removed `showAllLang` toggle in Settings (keeping Interface language + Study languages), added Both-language support in Desk Chat (2 JP + 2 FR topics + custom topic `JP | FR` pill + multi-lang draft hydration) and Desk Essays (`JP | FR` + `Another prompt` inside card + `ml-auto` on submit button), and hid Garden Roots `masteryHorizon` outside `"ALL"` for multilingual learners. Tracks 3 & 8 reset to `0 / 3`.
  - Regression tests: `round85-audit-fixes.test.ts` (13 tests) + updated `round76b-audit-fixes.test.ts`. Verified: typecheck, lint (0 errors, 2 pre-existing warnings), `pnpm test` (**152 files / 1,081 tests**), `pnpm build` (39/39). Pushed `ae46937`.

## Round 86
- Launched **Wave A** (Tracks 1, 2, 3, 7) at `ae46937` using Gemini Pro (`inherit`). Track 8 queued for Wave B.
- Tracks 1 & 3 stopped early when user requested immediate updates across `KanjiCanvas.tsx`, `TopNav.tsx`, `ActiveStudyTimeTracker.tsx`, `NookProvider.tsx`, `StudyStream.tsx`, `LessonPracticeDeck.tsx`, `StageGrowthModal.tsx`, `ActiveBloomModal.tsx`, `GardenCardStats.tsx`, `bundled-reader-vocab.ts`, `localize.ts`, `saved-words.ts`, `seed-mnn-vocab.json`, and `pt-vocab-mnn-3.json`.
- **Completed Round 86 Wave A results (at `ae46937`, Gemini Pro):**
  - **Track 2 (4 verified bugs in `formation-drill.ts` and `furigana.ts`; all other 16 files including `kanjivg.ts` clean across all 423 geometries):**
    - Folded full-width katakana `カ` -> `か` before `月` after numerals/`何` in `formation-drill.ts` `prepareForReading` (`7カ月`, `一カ月`, `何カ月`).
    - Added curated `SENTENCE_FURIGANA_ENTRIES` in `furigana.ts` for `一カ月`, `カ月`, `何か月`, `何ヶ月`, `何カ月`, `何杯`, `何冊`, `何匹`, `何足`, `何着`.
    - Hoisted `prevIsDigitCounter` above `isSingleKanjiInsideCompound` in `furigana.ts` so standalone single-kanji nouns directly after digit counters (`日に10回薬を飲みます。` -> `薬[くすり]`) receive furigana while preserving compound suffixes (`間`/`生`/`分`/`半`/`目`/`前`/`後`/`中`).
  - **Track 7 (5 verified bugs in `ChatPracticePanel.tsx` and `reading-helpers.ts`; all other 24 files clean):**
    - Processed all newer cleared cloud chat tombstones (`clearedTargets`) independently from the newest active draft (`winningDraft`) in `ChatPracticePanel.tsx` Both-mode cloud adoption.
    - Added French object-clitic guard (`isFrObjectCliticCtx`), general determiner gender extraction (`frDetMatch` -> `frDeterminer`/`frDetGender`), and `:nom:${frDeterminer}` cache keys in `ChatPracticePanel.tsx` so object clitics (`je le goûterai`, `je vais le goûter`) and masculine/feminine homographs (`un manche`/`une manche`) do not collide.
    - Guarded `ちゃんと` split in `reading-helpers.ts` against multi-char particles (`JP_MULTI_PARTICLE_RE`, `から|より|だけ|ほど|など`), `JP_NON_SURU_STEM_RE`, and pronouns/time nouns (`毎朝`/`毎晩`/`私`/`わたし`/`僕`/`ぼく`/`俺`/`おれ`/`自分`/`あなた`).
    - Added `わ|す|れ` + inflection tail merges (`た`/`て`/`たら`/`たり`/`てい` + polite/plain progressive tails) after pure-kana stem merges (`はじまっ`/`おわっ`/`こまっ`/`みつけ`/`わすれ`/`おぼえ`).
    - Added built-in story merges (`ついて`, `つめて`, `わいて`, `もれてい` + tails, `なんども`, `あめちゃん`, `ぼうや` before non-contiguous punct/end, `すみっこ`, and `ひとり|ぼ|っ|ち`/`ちの` pre-pass).
- **User-requested updates bundled into Round 86 commit (graduated Tracks 4, 5, 6 untouched — stay `3 / 3`):**
  - Added external JP nuance card contrasting `レポート` vs `報告書` (`read-vocab-jp-1797769440000-houkokusho-repoto`, primary + university variant) in `bundled-reader-vocab.ts` + PT-BR overlay in `localize.ts`, and updated `buildUnifiedSavedWords` (`saved-words.ts`) to use `extractItemFrontAndMeaning`.
  - Removed MNN L34 grammar/expression vocab card `いかがですか。` (`ikagadesuka-2ed`) from `seed-mnn-vocab.json` and `pt-vocab-mnn-3.json`.
  - Removed `JP`/`FR` pills from Desk Chat topic cards and custom-topic input row (`ChatPracticePanel.tsx`), adding `detectCustomChatLanguage` auto-detection for custom topics in Both mode.
  - Removed backdrop tap-to-dismiss on `KanjiCanvas.tsx` compare feedback overlay so only Retry or Continue act.
  - Updated `TopNav.tsx` Ask button label to `"Ask nook"` in EN (`"Perguntar"` in PT) and added Dev auto-paused visual indicator (`opacity-65`, localized tooltip, `data-dev-timer-toggle="1"`).
  - Implemented smart auto-pausing Dev timer (`study-calendar.ts` `DEV_AWAY_TIMEOUT_SECONDS = 3600`, `NookProvider.tsx`, `ActiveStudyTimeTracker.tsx`): Study time always takes priority (Dev auto-pauses when Study starts and auto-resumes when Study pauses); unconfirmed away stretches `> 60 min` are discarded (`0`s logged) and Dev auto-turns off.
  - Slowed down plant growing animations (`StageGrowthModal.tsx`, `ActiveBloomModal.tsx`, `globals.css`): `950ms` initial before-stage hold, `1.1s`–`1.5s` unfold transitions, and `1.5s` delayed breeze sway.
  - Updated unrevealed-card Ask Nook instruction (`StudyStream.tsx`, `LessonPracticeDeck.tsx`) to answer only what was asked without volunteering unsolicited hints or spoiling answers.
  - Restricted Garden Roots All-tab language dropdown (`GardenCardStats.tsx`) to core study languages (`JP`/`FR`), keeping non-core external languages (`EN`, `PT`, etc.) on the External tab only.
  - Updated `StudyStream.tsx` reader-vocab card badge from `Stories` / `Histórias` to `External` / `Externo`, and made the Saved-for-later remaining count pill (`"1 left"` / `"1 restante"`) clickable to also return to the main stream.
  - Copied & committed `bug_audit_log.md` to GitHub repository root (kept synced with private artifact every round).
  - Regression tests: `round86-audit-fixes.test.ts` (16 tests) + updated `round76b-audit-fixes.test.ts` & `round85-audit-fixes.test.ts`. Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 2 pre-existing warnings), `pnpm test` (**153 files / 1,097 tests**), `pnpm build` (39/39).

## Round 87
- Audited all 5 ungraduated tracks (Tracks 1, 2, 3, 7, 8) at `752e6d9` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 87 results (at `752e6d9`, Gemini Pro):**
  - **Track 1 (Study UI):** `NO_BUGS_FOUND` (subsequently reset to `0 / 3` for user-requested Guided Kanji feedback, Cloze `mistakeHint` rendering, and desktop-only `Enter` shortcuts).
  - **Track 8 (Garden/Lessons/Settings/Data):** `NO_BUGS_FOUND` (subsequently reset to `0 / 3` for user-requested Cloze `mistakeHint` and desktop-only `Enter` in `LessonPracticeDeck.tsx`).
  - **Track 3 (3 verified bugs):**
    - `NookProvider.tsx`: `recordStudyTime` refreshes `devTimerStartedAt` + `"koreader_sync_settings"` while Dev is auto-paused during active study, preventing mid-study reload/second-device false 60-min expiry or double-counting; `expireDevTimerIfStale` accepts `{ force?: boolean }`.
    - `ActiveStudyTimeTracker.tsx`: detects `> 60m` OS sleep/suspend gaps across playback, tick accrual, and activity handlers, expiring Dev via `expireDevRef.current(uid, { force: true })` instead of resurrecting it.
    - `globals.css`: `@keyframes nookBreezeSway` starts and ends at `rotate(0deg)` so bloom sway does not snap after the 1.5s unfold delay.
  - **Track 2 (5 verified bugs):**
    - `furigana.ts`: added full month-counter (`ヶ月`/`ヵ月`/`カ月`/`か月` × `一/四/六/七/八/九/十` + `〜前`), interrogative counter (`何本`/`何枚`/`何台`/`何軒`/`何週間`/`何時間`), hour (`三〜十時間`), and hundred/thousand yen entries; extracted shared `allowDigitCounterBoundary` blocking compound suffixes (`号`/`円`/`軒` and `間`/`生`/`分`/`半`/`目`/`前`/`後`/`中`/`車`/`家`/`次`/`店`/`口`/`市`) across both single-kanji and single-kanji+particle entries (`3年次の`, `2号車`, `1軒家`, `100円店`, `1個口`, `5日市`) while preserving standalone nouns (`10回薬を飲みます`).
    - `formation-drill.ts`: folded `カ(?=月)` in `normalizeJapanese` and scoped kanji-numeral reading folding strictly to `targetDigitCounterChars` from `candidates` so `"一緒に七か月べんきょうしました。"` and `"一週間で二個食べました。"` pass without corrupting `一緒` or `一週間`.
  - **Track 7 (9 verified bugs):**
    - `ChatPracticePanel.tsx`: stopped classifying `mon`/`ton`/`son` as masculine before vowel/mute-`h` nouns (`mon épicerie`, `son usine`, `ton histoire`); handled `leur` and double clitic `le/la/les leur` in `isFrObjectCliticCtx`; suppressed `isFrReflexiveCtx` when `me`/`m'` or `te`/`t'` conflicts with the last clause subject pronoun (`Il va me tromper`, `Je vais t'ennuyer`, using regex clause split); tightened `detectCustomChatLanguage` to avoid EN/PT cognates (`son`, `ton`, `lecture`, `cuisine`, `voyage`, `jamais`, `la`, `ma`, `un`) and PT `d'água` false positives.
    - `reading-helpers.ts`: treated `leur` (including `le/la/les leur`) after clitic hosts as verb context in `getFrenchHomographCacheScope`; expanded pure-kana verb merges (`おぼえる`/`はじまる`/`おわる`/`こまる`/`みつける`/`わすれる` 3-token stems + negative/polite/progressive inflections); replaced open-ended `ちゃんと` denylist with curated diminutive name allowlist (`JP_CHANTO_NAME_RE`); fixed built-in story splits (`ぼうや` before particles, `つめ`/`わい`/`もれ` progressive/negative tails, rainy-cat `まえあし`/`ふいて`/`ぬれて`/`ちいさく`/`まるく`); broadened `たよ`/`たね`/`たらしい` split to all `JP_IE_COL_RE` stems and added `JP_SINGLE_KANJI_GODAN_SU_RE` inflection merges (`話した`, `消した`, `渡した`, etc.); removed stray `されていましたが|` from `JP_VERB_TAIL_RE`.
- **User-requested updates bundled into Round 87 commit (graduated Tracks 4 & 5 untouched — stay `3 / 3`; Track 6 reset to `0 / 3` for `openrouter.ts`):**
  - `KanjiCanvas.tsx`: drawing in Guided mode enables Check with stroke feedback (locking SRS grade as review on first Guided attempt); 0-stroke Guided Continue shows review feedback first before a second tap advances.
  - `formation-drill.ts`, `ProductionFeedbackCard.tsx`, `StudyStream.tsx`, `LessonPracticeDeck.tsx`: conservative deterministic local Cloze mistake hints (EN + PT-BR) for JP (`ます`-stem suffixes, dictionary form, ichidan/godan `-る`, voicing, small `っ`) and FR (infinitive, reflexive pronoun, `avoir`/`être` auxiliary, past participle agreement) rendered above static explanation and forwarded to Ask Nook `graderFeedback`.
  - `openrouter.ts`: tightened Class Notes Cloze extraction prompt so `explanation` stays to 1 concise sentence focused strictly on how to form the blanked-out answer.
  - `StudyStream.tsx`, `LessonPracticeDeck.tsx`: guarded Cloze/Counter Cloze input `Enter` and global `Enter`-to-continue shortcuts against `(pointer: coarse)` touch devices so pressing `Enter` on mobile never auto-grades or auto-advances cards.
- Regression tests: `round87-audit-fixes.test.ts` (17 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 2 pre-existing warnings), `pnpm test` (**154 files / 1,114 tests**), `pnpm build` (39/39).

## Round 88
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `ff6dfc4` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 88 results (at `ff6dfc4`, Gemini Pro):**
  - **Track 1 (Study UI):** `NO_BUGS_FOUND` -> **`1 / 3`** (untouched).
  - **Track 6 (AI Layer, Ask Nook & Audio):** `NO_BUGS_FOUND` -> **`1 / 3`** (untouched).
  - **Track 8 (Garden, Orchard, Calendar, Lessons, Settings & Data):** `NO_BUGS_FOUND` -> **`1 / 3`** (untouched).
  - **Track 3 (3 verified bugs):**
    - `ActiveStudyTimeTracker.tsx`: `accrueElapsed`, `handleWatchPlayback`, and `markActive` now detect `> 60m` OS sleep gaps during active Watch playback and Ask-over-Watch without logging 30 fake seconds or refreshing Dev, passing `awayStartedAtMs` to `expireDevTimerIfStale`; Dev monitor checks live study engagement before auto-pausing and skips expiry while hidden or before `cloudSyncReady` (re-checking when `syncStatus` settles).
    - `NookProvider.tsx`: `expireDevTimerIfStale` guards `startMs > options.awayStartedAtMs` (never kills a brand-new Dev timer started right after pre-Dev sleep), re-reads `localStorage` first so stale background tabs never clobber `localStorage` or kill another tab's live Dev timer, and defers to `syncDownForUser` before pushing `devTimerStartedAt: null` on cold-reopen / warm-resume multi-device paths.
  - **Track 2 (9 verified bugs):**
    - `formation-drill.ts`: fixed even-digit counter char capture (`/[0-9]+([^0-9])/g`) in `targetDigitCounterChars`; fixed `diagnoseJpMistake` inline ruby handling (`stripBrackets = false`), `+` splitting in `baseVerb`, polite/noun/na-adj/dict-preserving exclusions, Step 1/Step 3 ordering (`Drop ます` before dict check), exact `candidateMasuStems` (preventing hearsay `そうです` false positives), and verb-scoped `ん`/`い` voicing checks (preventing `また`/`まだ`, `なんて`/`なんで` false positives); fixed `diagnoseFrMistake` elided `before` frame stripping & word-boundary checks, reflexive pronoun gating on `baseVerb` (preventing subject `nous`/`vous` and object `m'` false positives), and irregular `-s`/adjective/idiom participle exclusions (`a mi`, `ai compri`, `est content`, `suis froid`).
    - `furigana.ts`: restored `!prevIsDigitCounter` for okurigana-anchored verbs/adjectives (`500円高い`, `3軒回りました`, `3回分けました`) while still blocking compound-suffix kanji + particle collisions (`3年次の`); expanded month (`一`–`十`/`何`/`数` × `か月`/`カ月`/`ヶ月`/`ヵ月` + `前`) and hour (`三`–`十`/`何` × `時間`/`時間前`/`時間半`) entries so `前`/`半` and `数ヶ月` are never shadowed or misread.
  - **Track 7 (6 verified bugs):**
    - `reading-helpers.ts`: guarded `たね`/`たよ`/`たらしい` pre-pass against particles (`に`/`で`) and multi-char `i`-adjectives (`小さいたね`); split ICU-fused counter `回し` after numerals/`何`/`数`/`毎` and broke out of inflection merges for counter `回` (keeping verb `回した` intact); fixed `ふ|い|(て|た|てい)` / `ぬ|れ|(て|た|てい)` progressive/past merges (`ぬれた`, `ぬれていた`, `ふいています`), `おわらい`, `おぼえたかった`/`あそびたかった`, and `おかあちゃんと`; added `ça`/`cela` and `le/la/les leur` to `isPrecededByFrenchNominalDeterminer` and `ça`/`cela`/`leur en` to `getFrenchHomographCacheScope`.
    - `ChatPracticePanel.tsx`: expanded `detectCustomChatLanguage` inflected language hints (`française`/`francesa`/`japonesa`), scoped PT diacritic veto to `d'` elision only (so French topics naming Brazilian places like `São Paulo`/`Brasília` detect `"FR"`), and removed English `pour`/`Mon-` false positives; added `ça`/`cela` and negated modals (`ne vais pas le goûter`) to `isFrObjectCliticCtx`; stripped prepositional pronouns (`chez elle`, `avec vous`) and demonstrative `ce <noun>` from `frBeforeMeTeCleaned` and required a matching subject or bare/negated clause for `me`/`te` reflexivity (`Le vendeur va te tromper` no longer reflexive).
- Regression tests: `round88-audit-fixes.test.ts` (10 tests) + updated `round87-audit-fixes.test.ts`. Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 2 pre-existing warnings), `pnpm test` (**155 files / 1,124 tests**), `pnpm build` (39/39).

## Round 89
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `0d02dec` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 89 results (at `0d02dec`, Gemini Pro):**
  - **Track 6 (AI Layer, Ask Nook & Audio):** `NO_BUGS_FOUND` -> **`2 / 3`** (untouched — graduation candidate in Round 90!).
  - **Track 8 (Garden, Orchard, Calendar, Lessons, Settings & Data):** `NO_BUGS_FOUND` -> **`2 / 3`** (untouched — graduation candidate in Round 90!).
  - **Track 1 (1 verified bug):**
    - `StudyStream.tsx`: called `stopAllAudio()` inside `resetLocalCard` so back, skip, undo, and reset transitions never leak audio from the outgoing card.
  - **Track 3 (4 verified bugs):**
    - `ActiveStudyTimeTracker.tsx`: made `isStudyCurrentlyEngaged` pure (no ref mutation side-effect), handled lapsed `devAutoPausedRef` cleanly in the Dev monitor microtask (expiring `> 60m` or auto-resuming `<= 60m` instead of stranding), and guarded `onDevActivity` on `cloudSyncReadyRef.current`.
    - `NookProvider.tsx`: added cross-tab `storage` listener (`STORAGE_KEY`), `skipNextLocalPersistRef`, `tabLocalStorageStaleRef`, `reconcileDevTimerFromLocalStorage` (treating both `null` and `undefined` as Dev OFF and adopting incoming `studyCalendar`), and `persistDevTimerPatchToLocalStorage` so stale background tabs never clobber another tab's `localStorage` state on sync or `pagehide`; enforced unconditional `if (rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS) return;` in `expireDevTimerIfStale` (`options.force` only bypasses `devAutoPausedRef`, fixing missed expiry for pre-sleep timers started seconds after `prevTick` while protecting brand-new post-sleep timers); unified `shouldDeferDevToCloudSync` across `pauseDevTimerForStudy`, `resumeDevTimerFromStudy`, `heartbeatDevTimer`, and both forced and non-forced `expireDevTimerIfStale`.
  - **Track 2 (8 verified bugs):**
    - `formation-drill.ts`: excluded non-verb `baseVerb` entries (`hier`, `boulanger`, `(féminin)`/`(nom)`/`(adjectif)` etc., `-ère` nouns/adjectives) and `infinitif passé` cards from FR bare-infinitive hints; hoisted `beforePrefix` so `beforeLastWord` preserves trailing elision apostrophes (`"m'"` / `"t'"` in `"Elle m'a parlé"`, `"Tu m'aides"`); restricted FR compound-tense diagnostics on `être`/`avoir` `baseVerb` to true compound forms (`été`/`eu(e)(s)` with `avoir`); tightened `ppMatchesUpToAgreement` for stem-`-s` participles (`mis`/`pris`/`assis`/`acquis`/`clos`/`inclus`) so dropped-`-s` typos (`a mie`, `a prie`) never trigger agreement hints while `a prise` still does; excluded `ましょう`/`でしょう`/`だろう` and `(N)`/`(な)` from JP dict-form `baseVerb` hints; added reverse-direction JP numeral folding so Arabic-digit answers match kanji-numeral cards cleanly (`5日間も休めます`, `5日間もやすめます`, `1週間に2回`, `2時にいきます`).
    - `furigana.ts`: blocked `分から` and `後ほど` after any digit counter (`3日分から`, `3日後ほど`); added `数`/`一`/`二` hour entries (`数時間`, `一時間半`, `二時間前`), standalone `時間前`/`時間半` (`3時間前`), 9 Counter Cloze words (`みそ汁`, `洗濯機`, `子犬`, `虫`, `長靴`, `運動靴`, `制服`, `水着`, `浴衣`), and 7 MNN words (`二枚`, `三枚`, `十五分`, `皿`, `今日中`, `営業部`, `一年中`).
  - **Track 7 (8 verified bugs):**
    - `reading-helpers.ts`: fixed `たよ`/`たらしい` and verb-stem `たね` (`てい`/`でい`/`着い` etc.) splits (`食べていたよ`, `見ていたね`, `駅に着いたよ`, `風がふいていたよ`) while keeping `小さいたね` intact; added multi-token family diminutive `ちゃんと` pre-pass (`おとうちゃんと`, `おかあちゃんと`, `おにいちゃんと`, `あかちゃんと`, `わんちゃんと`); widened counter `回` split to `/^回[しす]/` (`3回すれば`); added general pure-hiragana desiderative-past `たか|っ|た` merge (`いきたかった`, `のみたかった`, `よみたかった`, `はなしたかった`, `かいたかった`, `つくりたかった`, `あいたかった`, `おきたかった`, `やすみたかった`); added `ça`/`cela` to `getFrenchHomographCacheScope` `verbMatch`.
    - `ChatPracticePanel.tsx`: moved `une`/`ce` into `CUSTOM_TOPIC_FR_SOFT_WORD_RE` (vetoed on PT diacritics, uppercase `CE`, and `que une`) and excluded English `Mon,` / `Mon to Fri` weekday patterns from `detectCustomChatLanguage`; expanded `isFrObjectCliticCtx` modals (`devriez`/`pourriez`/`voudriez`, imperfect/future modals, `pu`/`dû`/`voulu`); split `frClausePrefix` on subordinating/coordinating conjunctions (`que`/`quand`/`lorsque`/`puisque`/`comme`/`mais`/`car`/`donc`/`sinon`/`pourtant`/`cependant`/`qu'`) and replaced `isFrBareOrNegClause` with `isFrPrepOrNegInfinitive` + `isFrTeImperative` (`Pour m'entraîner` reflexive, `Ne me trompe pas` non-reflexive).
- Regression tests: `round89-audit-fixes.test.ts` (9 tests) + updated `furigana.test.ts` & `round88-audit-fixes.test.ts`. Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 2 pre-existing warnings), `pnpm test` (**156 files / 1,133 tests**), `pnpm build` (39/39).

## Round 90
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `2ec1459` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 90 results (at `2ec1459`, Gemini Pro):**
  - **Track 1 (Study UI):** `NO_BUGS_FOUND` -> **`1 / 3`** (untouched).
  - **Track 2 (8 verified bugs):**
    - `formation-drill.ts`: restricted `isStemSParticiple` `-mis`/`-clus` to true stem-`-s` participles (fixing agreement/auxiliary hints for `endormis`/`dormis`/`conclus`/`exclus`); broadened FR `expectedUsesNonFiniteForm` and `beforeLastWord` to cover elided `infinitif passé`, `gérondif`, and `participe présent`; gated FR extra-reflexive hints on subject-person agreement (`Elle m'a parlé`, `Je te parle`, `Il me regarde`); folded katakana->hiragana in `inputDigitCounterChars`/`targetDigitCounterChars` and added `digitCounterLeadingKana` for reverse JP numeral folding (`500めーとる` vs `五百メートル`, `1じかんはん`, `30ぷん`, `15ふん`, `2じかんまえ`); excluded `humble|respectful` and required base-verb stem overlap before emitting the JP dictionary-form hint (fixing suppletive keigo cards like `mnn50-cloze-1`).
    - `furigana.ts`: moved `分から`/`後ほど` guards outside `!prevWasMatchedWord` (blocking `1週間分から`, `三日分から`, `1週間後ほど`, `三日後ほど` while keeping `半分分からない`); blocked non-counter multi-kanji words from hijacking digit counters (`3日本を読みます`, `3回答えました`, `5人間に合わない`, `1人気をつけて`, `3年上です`, `3年下です`); added `〜か月間`/`〜時間後`/`週間後` counter entries (`一か月間`, `五か月間`, `3か月間`, `三時間後`, `3時間後`, `1週間後`).
  - **Track 3 (6 verified bugs):**
    - `NookProvider.tsx`: imported `mergeStudyCalendarLogs` and merged cross-tab `studyCalendar` in `onStorage`, `reconcileDevTimerFromLocalStorage` (including when `tabLocalStorageStaleRef` is set with unchanged `devTimerStartedAt`), `recordStudyTime`, and `persistDevTimerPatchToLocalStorage`; hoisted Dev helpers above `recordStudyTime` so `recordStudyTime` reconciles `localStorage`, defers paused-Dev refresh during cloud sync, and patches stale-tab `localStorage` without clobbering other tabs; added 60-minute expiry check with cloud-sync deferral in `resumeDevTimerFromStudy`; cleared `devAutoPausedRef`/`devAutoPausedRaw` when forced `expireDevTimerIfStale` returns early on `rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS`; guarded `triggerForegroundSync` and `syncDownForUser` (before inserting `syncToken`) on `navigator.onLine`; keyed `skipNextLocalPersistRef` with `skipLocalPersistStateRef` so same-event batched `recordRep`/`undoLastRep` commits are never dropped from `localStorage`.
  - **Track 6 (3 verified bugs):**
    - `openrouter.ts`: used `asTrimmedString(parsed.userTranscript) || normalizedTyped.trim()` in `runConversationTurn` so empty model transcripts fall back to converted kana; gated `parsed.feedback` and `parsed.pronunciationTip` on `!overriddenSilentPass` in `evaluateSpokenAudio`; moved `.slice(0, 4)` after `sanitizeEssayCorrections(...)` in `summarizeConversationFeedback`.
  - **Track 7 (7 verified bugs):**
    - `reading-helpers.ts`: extended family & curated diminutive pre-pass to bare `ちゃん` (not just `ちゃんと`) and added 2-token `み|け` pre-pass (`おかあちゃんに`, `おにいちゃんが`, `あかちゃんが`, `タマちゃんが`, `みけちゃんと`/`みけちゃんが`); split `たよ`/`たね`/`たらしい` and `たかったよ`/`ね`/`ら`/`り`/`んです`/`らしい` inside the `JP_KANA_RUN_START_RE` pre-pass (`おぼえたよ`, `おどろいたね`, `おぼえたかったよ`/`ら`); broadened pure-hiragana `てい`/`でい` progressive merges (`雨がふっていた`/`ふっている`/`ふっていない`/`ふっていなかった`, `かいていたね`); extended general hiragana desiderative-past merge to `たら`/`たり`/`たん(です|だ)`/`ったらしい` (`いきたかったら`, `のみたかったり`, `いきたかったんです`, `いきたかったらしい`).
    - `ChatPracticePanel.tsx`: split case-sensitive `Ce`/`ce` determiner outside the PT diacritic veto (`Ce voyage à Brasília` -> `"FR"`, `Fortaleza, CE` -> `"JP"`), tightened `mon` lookahead (`Mon & Wed`, `Classes on Mon`, `Mon.`), and vetoed strictly PT-only words around `une` (`O esporte une as pessoas` -> `"JP"`, `Tu as une voiture` -> `"FR"`); completed `savoir` forms (`saurais`, etc.) and added `de/à le/les` + `avant/afin/au lieu/en train de` infinitive object-clitic context; added `si|dont|où|et|ou|ni` to `frClausePrefix` clause splitting.
  - **Track 8 (3 verified bugs):**
    - `GardenModals.tsx`, `ActiveBloomModal.tsx`, `StageGrowthModal.tsx`: keyed inner components by `cloudUser?.id ?? "local"` so SPA sign-out/account switches reset snooze/pick/unfold/seen state cleanly; re-read cleared `nook_stage_growth_seen_v1` in `StageGrowthModal` when `todayPlantGrowths` changes (same-day backup restores); gated `readyOrchardPlants` on `langFilter === "ALL"` in both `GardenModals` and `ActiveBloomModal`.
    - `src/app/lessons/[unitId]/page.tsx`: wired `cloudUser?.id` into the MNN Kaiwa audio `useEffect` and derived `kaiwaAudioUrl` so cold-load auth hydration loads private audio and sign-out/account switch clears it immediately.
- Regression tests: `round90-audit-fixes.test.ts` (8 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 2 pre-existing warnings), `pnpm test` (**157 files / 1,141 tests**), `pnpm build` (39/39).



## Round 91
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `9a5a169` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 91 results (at `9a5a169`, Gemini Pro):**
  - **Track 1 (1 verified bug):**
    - `StudyStream.tsx`: exported `isLocalStudyUndoValidForNow`, recorded `studyDate` on `lastSavedActionUndo`, derived `activeDeletedUndo`/`activeSkippedUndo`/`activeSavedActionUndo` for UI/keyboard/grace-window/DayComplete checks, and re-validated live `new Date()` in `handleUndoDelete`, `handleUndoSkip`, and `handleUndoSaveForLater` so stale day-rollover local undo entries never restore or unlock a prior day's state.
  - **Track 2 (7 verified bugs):**
    - `formation-drill.ts`: split `beforeRawClause` on punctuation before normalization and restricted empty-subject `me`/`m'`/`te`/`t'` reflexive matching to bare starts (`!beforePrefix`) so comma-separated clauses and noun subjects never emit false extra-reflexive hints; implemented bidirectional `foldKanjiNumeralsForTargetCounters` + `resolveDigitSingleCounterKana` across 24 counters with rendaku and compound-counter preservation (`三十分` <-> `30ぷん`, `三本` <-> `3ぼん`, `三階` <-> `3がい`, `一時間` <-> `1じかん`); tightened `sharesBaseVerbStem` with godan inflection-row validation, `ある` stem pattern, and `いる` rejecting `らっしゃ`; broadened FR non-finite/auxiliary guards (`ayant`/`étant`, negated participles, clitic `avoir`/`être`, adverb-separated `beforeEndsWithInfAux`); added `réémis`/`réappris` to `isStemSParticiple`.
    - `furigana.ts`: added `週間`/`週間前`/`〜か月後`/`年度`/`年間`/`号室`/`年生`/`割引き`/`二日` entries; extended `prevIsDigitCounter` to 2-kanji digit counters (`2年間住む`), excluded `度` from `allowDigitCounterBoundary`, added `割引|号室|年生` to the digit-counter multi-kanji allowlist, and added rendaku overrides (`階建` -> `だ`, `割引` -> `び`, `人掛` -> `が`).
  - **Track 3 (4 verified bugs):**
    - `ActiveStudyTimeTracker.tsx`: ordered `expireDevRef.current` before `flushPendingRef.current()` when `awayMs > DEV_AWAY_LIMIT_MS` (and flushed before `resumeDevRef.current` in the `<= 60m` branch).
    - `NookProvider.tsx`: guarded offline `syncDownForUser` status reset on `!restoringBackupRef.current && !restoreFailedRef.current`; expired stale `> 60m` auto-paused Dev timer inside `recordStudyTime` instead of refreshing `devTimerStartedAt`; synchronously persisted `syncDownForUser` and `restoreBackupState` snapshots to `localStorage`; added `lastLocalSyncStateRef` across hydration, persist effect, `onStorage`, `onPageHide`, `reconcileDevTimerFromLocalStorage`, and `persistDevTimerPatchToLocalStorage` so same-event batched non-Dev mutations are never dropped from `localStorage`.
  - **Track 6 (4 verified bugs):**
    - `openrouter.ts`: instructed empty `pronunciationNote` on non-audio turns and gated `pronunciationNote` output on `params.userAudioBase64` in `runConversationTurn`; threw `AiUpstreamError` when `typeof parsed.passed !== "boolean"` in `evaluateProductionAnswer` and `evaluateSpokenAudio`; threw `AiUpstreamError` when `rawScore === null && !parsedSummary` in `summarizeConversationFeedback`.
    - `useInputLimitWarning.ts`: added synchronous `reasonRef` checked in `notifyValueLength` and normalized pasted newlines in `handlePaste` (`INPUT` strips `[\r\n]+`, `TEXTAREA` normalizes `\r\n?` -> `\n`).
  - **Track 7 (7 verified bugs):**
    - `ChatPracticePanel.tsx`: switched `CUSTOM_TOPIC_PT_ONLY_WORD_RE` from ASCII `\b` to Unicode letter boundaries; removed `au lieu` from infinitive-only clitics and allowed optional `leur` after `(?:de|à) (?:le|les)`; gated bare-start `isFrPrepOrNegInfinitive`/`isFrTeImperative` on `!frBeforeMeTeSentenceTrimmed` and inherited coordinated subjects across `et|ou|ni|mais`.
    - `reading-helpers.ts`: added `ったらしい` pre-pass split (`帰ったらしい`); generalized 2-token curated diminutive + `ちゃん(と)` pre-pass (`ミケちゃん`, `ソラちゃん`, `リクちゃん`); merged explanatory `たん(です|だ)` across `JP_KANA_RUN_START_RE`, kanji progressive `て/で + い`, curated `て`, and pure-hiragana `てい`/`でい` paths while excluding `たいてい`; added `わからなか` to both negative-past `っ` merge blocks.
  - **Track 8 (2 verified bugs):**
    - `StageGrowthModal.tsx`: set `storageIsAuthoritative = storageReadable && Boolean(dismissedState?.persistedToStorage)` so external storage clears and cross-tab same-day backup restores are observed after persistence.
    - `src/app/lessons/[unitId]/page.tsx`: keyed `LessonPracticeDeck` and `GrammarPointCard` with `${cloudUser?.id ?? "local"}` so SPA account switches reset local deck/drill state.
- Regression tests: `round91-audit-fixes.test.ts` (13 tests) + updated `round89-audit-fixes.test.ts` & `round90-audit-fixes.test.ts`. Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 3 pre-existing warnings), `pnpm test` (**158 files / 1,154 tests**), `pnpm build` (39/39).

## Round 92
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `4dab319` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 92 results (at `4dab319`, Gemini Pro):**
  - **Track 1 (Study UI):** `NO_BUGS_FOUND` -> **`1 / 3`** (untouched).
  - **Track 2 (9 verified bugs):**
    - `formation-drill.ts`: replaced flat leading-char counter folding with counterpart-matched `foldCountersForCounterpart` + `resolveDigitCompoundCounterKana` checking exact `(digits, suffix)` tokens in the counterpart, guarding non-counter lexical homographs (`十分` = `じゅうぶん`, `毎月一日`/`N月一日` = `ついたち`), supporting compound counters (`階建て`, `分間`, `分後`, `分前`, `日間`, `円玉`, `割引`/`割引き`) and `割`, and matching Arabic-digit counter cards (`3本` <-> `3ぼん`, `10分` <-> `10ぷん`) bidirectionally; tightened `sharesBaseVerbStem` for bare `する`, `来る` (restricted to `rawBase`), godan `〜くる` (`作る`), and `-る` verbs (`いる`/`見る`/`知る`/`着る`); broadened FR non-finite/auxiliary guards (`en s'excusant`, `l'ayant vu`, `m'étant levé`, `après avoir fini`, `sans être parti`, `before: "Ayant "`) and embedded-clause subject splits (`pourquoi`, `comment`, `combien`, `quoique`, `lorsqu'`/`puisqu'`/`quoiqu'`).
    - `furigana.ts`: added `今年度`/`昨年度`/`前年度` and godan `割引く` stem entries (`割引く`/`割引い`/`割引か`/`割引け`/`割引こ`); blocked `割引` across non-numeral kanji boundaries (`役割引き受ける`, `分割引き受ける`) and before `っ` (`3割引っ越した`); restricted `階建` -> `だ`, `割引` -> `び`, and `人掛` -> `が` rendaku overrides to true numeric counter suffixes (preserving verb conjugations `二階建てます`, `2階建てる`, `3人掛かります`, `友人掛ける`); extended `prevIsDigitCounter` to 3-kanji (`週間前`/`時間半`), `〜か月[前後間]?`, and `度`/`生`/`室`/`玉` digit counters (`2週間前本を読む`, `3か月前本を読む`, `3年生本を読む`, `500円玉拾う`).
  - **Track 3 (3 verified bugs):**
    - `NookProvider.tsx`: removed redundant `useEffect(() => { stateRef.current = state; }, [state])` and added `if (state !== stateRef.current) return;` to the localStorage persist `useEffect` so parent effects never rewind `stateRef.current` or overwrite `localStorage` with superseded state after child effects mutate state; updated `onOnline` to restore `"error"` status when `restoreFailedRef.current` is set, guarded `onOffline` on `restoringBackupRef.current`, and updated `shouldDeferDevToCloudSync` to defer during active restore and skip `pullIfStale` after failed restore.
    - `ActiveStudyTimeTracker.tsx`: flushed pending Study seconds in the Dev-effect `queueMicrotask` whenever `studyEngagedRef.current` clears on idle (expiry-before-flush when `> 60m`, flush-before-resume when `<= 60m`).
  - **Track 6 (7 verified bugs):**
    - `useInputLimitWarning.ts`: added `pendingPasteChangeRef` + `pasteResetTimerRef` so same-paste `onChange` shrinkage from JP romaji-to-kana conversion does not immediately wipe `"paste"` warnings, and guarded `handlePaste` and `handleKeyDown` on `el.readOnly || el.disabled`.
    - `openrouter.ts`: required at least one recognized finite numeric aspect score in `gradeWeeklyComposition` `hasValidEssayRoot`; threw `AiUpstreamError` on missing/empty `assistantReply` in `runConversationTurn`, missing/empty `meaning` in `defineWordInContext`, and missing/empty `comprehension` in `generateWatchVideoQuiz`.
    - `AskDrawer.tsx`: bound `clearLimitWarning` and cleared it on drawer close (`handleClose` + `!askOpen` reset effect) and **New** chat button click.
  - **Track 7 (6 verified bugs):**
    - `ChatPracticePanel.tsx`: allowed `frSubjSourceRaw` to inherit coordinated subjects across `et|ou|ni|mais` past leading `ne`/infinitive prepositions and anchored `isFrPrepOrNegInfinitive` and `isFrTeImperative` against `frBeforeMeTeSentenceTrimmed`; cleared `replyLimitWarning` in `resetChat`.
    - `reading-helpers.ts`: split `ったらしい` and stopped swallowing `んで` before `しょう`/`した`/`す` inside `JP_KANA_RUN_START_RE` (`あったらしい`, `おわったらしい`, `おぼえたんでしょう`, `おぼえたんでした`); merged split `っ` + `た|たら|たり|て` onto curated `こま`/`はじ|ま`/`お|わ` (`はじまったらしい`, `こまったらしい`); added bare family diminutives (`かあちゃん`, `とうちゃん`, `にいちゃん`) to `JP_CHANTO_NAME_RE`; added explanatory `たん(です|だ)` across `JP_GA_TTE_STEM_RE`, kanji godan `っ`, curated hiragana verbs (+ `たら`/`たり`), and detached `し|まっ|たん` (plus `JP_PLAIN_NON_TAPPABLE_RE`).
    - `WatchVideoView.tsx`, `WatchShelfPanel.tsx`, `ReadShelfPanel.tsx`: cleared `transcriptLimitWarning` / `topicLimitWarning` on programmatic clears (Cancel, `resetComposer`, URL change, post-generation topic reset).
  - **Track 8 (3 verified bugs):**
    - `StageGrowthModal.tsx`: read live `localStorage` with `storageIsAuthoritative` fallback inside `handleClose` and routed Escape keydown through `handleCloseRef` synced in an effect.
    - `src/app/settings/page.tsx`: read `isRestoreBlocked`, aborted in-flight Google Docs sync and bumped sync/download/email/snapshot request IDs in `handleConfirmRestore`, guarded `handleDownloadBackup`/`handleEmailBackup`/`handleSyncDocs`, and disabled Docs Sync and Email Backup during `restoringBackup || isRestoreBlocked`.
    - `KoreaderSettingsCard.tsx`: read `isRestoreBlocked`, paused `/api/cards` fetch and aborted/disabled backfill during restore block, and skipped `refreshKoreaderCards()` in `finally` when aborted.
- Regression tests: `round92-audit-fixes.test.ts` (12 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 3 pre-existing warnings), `pnpm test` (**159 files / 1,166 tests**), `pnpm build` (39/39).

## Round 93
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `064a0ba` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 93 results (at `064a0ba`, Gemini Pro):**
  - **Track 1 (2 verified bugs):**
    - `StudyStream.tsx`: notified `answerLimitWarning` after `finalizeJapaneseRomaji`, called `clearAnswerLimitWarning()` before `setRevealed(true)` on all four `checkClozeOrProduction` reveal paths, and gated rendering of `answerLimitWarning.reason` on `!revealed`.
    - `src/app/extra-cards/page.tsx`: read `aiStatusLoaded`, `koreaderCardsLoaded`, and `isRestoreBlocked` from `useNook()` and kept the loading skeleton visible while `awaitingExtraSources` so KOReader/admin cards do not flash an empty state before loading.
  - **Track 2 (9 verified bugs):**
    - `furigana.ts`: extended `prevIsDigitCounter` for `時間分`/`週間分`/`か月分`; skipped `十分間` before `に合` (`十分間に合います` -> `十分[じゅうぶん]間に合[まにあ]います`); required `!prevWasMatchedWord` in the `割引` kanji boundary guard (`学生割引`, `今日割引があります`); overrode `一日` after `毎月`/`N月` to `ついたち` (`二月一日`–`十二月一日`); extended `建て`/`掛け` rendaku exclusions to multi-char verb suffixes (`させ`, `やす`, `にく`, `すぎ`, `はじ`, `おわ`, `つづ`, `方`, `直`, `替`).
    - `formation-drill.ts`: guarded `階建て`/`人掛け` compound counters against multi-char verb suffixes and added `人掛け` (`にんがけ`), fixed `割引` verb conjugations (`2割引く`, `2割引いた`) and skipped `っ` (`2割引っ張る`), skipped `10` + `分間に合`, replaced sentence-wide homograph `.includes(...)` with span-scoped `isGuardedLexicalHomograph` + counter-aware `foldSafeJapaneseKanjiNumerals` before line-1248 and bidirectional numeral folding, enhanced `extractContextBlankReading` to slice kanji outside prefixes/suffixes using kana readings (`毎月`/`一月` + `一日` -> `ついたち`), unified `isKuruBaseVerb` across `sharesBaseVerbStem` and `candidateMasuStems`, and broadened FR non-finite (`avant d'avoir`, trailing bare infinitives) and `quel`/`lequel` clause splits.
  - **Track 3 (3 verified bugs):**
    - `ActiveStudyTimeTracker.tsx`: cleared `watchPlayingRef.current = false` on `> 60m` away gaps in `accrueElapsed` and both branches of the Dev monitor `queueMicrotask`, and added `reengageWatch = true` on interval ticks to re-engage study and auto-pause Dev if visible video playback is still active.
    - `NookProvider.tsx`: marked `skipNextLocalPersistRef`/`skipLocalPersistStateRef`/`lastLocalSyncStateRef`/`tabLocalStorageStaleRef` in `resetAccountScopedState` so sign-out/account-switch never overwrites `localStorage` with blank default state, added `else if (res.bootstrappedNewAccount)` in `syncDownForUser` to persist bootstrapped new accounts, and unconditionally reset `devAutoPausedRef`/`devPendingSecRef`/`setDevAutoPausedRaw(false)` in `restoreBackupState`.
  - **Track 6 (3 verified bugs):**
    - `openrouter.ts`: threw `AiUpstreamError` when `askNookTutorWithAudio` returns an empty `answer` or when `generateKoreaderExamplesBatchWithAi` returns a non-array `examples` or zero valid entries.
    - `input-limits.ts` & `useInputLimitWarning.ts`: added `isTextarea` handling so `Enter` triggers overflow warnings only in textareas, and skipped `handleKeyDown` when `e.defaultPrevented` is true.
  - **Track 7 (9 verified bugs):**
    - `ChatPracticePanel.tsx`: switched `CUSTOM_TOPIC_JP_HINT_RE`/`CUSTOM_TOPIC_FR_HINT_RE` from ASCII `\b` to Unicode letter boundaries (fixing PT `frágil`/`frágeis`/`frívolo`); added `pourquoi|comment|combien|quoique` and `(?:qu|lorsqu|puisqu|quoiqu)['’]` to FR clause splitters, stripped trailing coordinators before splitting `frSubjSourceRaw`, and allowed sentence-initial coordinators on `isFrPrepOrNegInfinitive`/`isFrTeImperative`; bound and called `clearReplyLimitWarning()` in `resetTransientUi()`.
    - `EssaysPanel.tsx`: moved `activeLang` and `essayLimitWarning` before the cloud-adopt effect, cleared `essayLimitWarning` on `activeLang` switches via `queueMicrotask`, and synced length via `notifyEssayLimitLength` when cloud drafts update the active essay.
    - `reading-helpers.ts`: fixed kana-run single-kana `た`/`て`/`だ`/`で` tails and completed past/te stems before particles/conjunctions (excluding auxiliary `らせ`/`られ`/`させ`/`され` prefixes), allowed `っ` before `たよ`/`たね`/`たらしい`, stopped kana-run merge before detached `し|まっ`/`しま`, handled post-sokuon `た`/`たら`/`たり`/`て`/`てい`/`たよ`/`たね`/`たらしい`/`たん`+copula and generalized `ったらしい` splitting (`あつまったらしい`), merged bare `ねえちゃん` while keeping `ねえちゃんと` split, extended `[見気思受付傷]つけ` passive merges (`られる`/`られた`/`られない` + split `ら|れ`), and added curated `-しい` + `し` + `が`/`がり`/`がれ` (`嬉しがる`, `欲しがっている`, `寂しがる`).
  - **Track 8 (2 verified bugs):**
    - `src/app/settings/page.tsx`: guarded manual backup cloud fetches on `!isRestoreBlocked` and recorded omitted cloud parts (`cursors`, `askLogs`, and `koreaderCards` for admins) when `isRestoreBlocked` is true.
    - `KoreaderSettingsCard.tsx`: reset `missingExamples` to `0` and `loading` to `false` inside the `isRestoreBlocked` microtask.
- Regression tests: `round93-audit-fixes.test.ts` (14 tests) + updated `round92-audit-fixes.test.ts` slice width. Verified: `pnpm typecheck`, `pnpm lint` (0 errors, 3 pre-existing warnings), `pnpm test` (**160 files / 1,180 tests**), `pnpm build` (39/39).

## Round 94
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `5f7d51c` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 94 results (at `5f7d51c`, Gemini Pro):**
  - **Track 1 (2 verified bugs):**
    - `StudyStream.tsx`: destructured `koreaderCardsLoaded` and `isRestoreBlocked` from `useNook()`, computed `awaitingKoreaderCards`, and gated pin-sync (`useEffect`), stream-completion handlers (`handleGrade`, `handleSaveCurrentForLater`, `handleSkipCurrent`, `handleDeleteCurrent`), `queueGenuinelyEmpty`, and the loading skeleton on `!awaitingKoreaderCards` so KOReader cards load before locking or finishing the study stream.
  - **Track 2 (9 verified bugs):**
    - `formation-drill.ts`: added `BOUND_KANJI_OUTSIDE_READINGS` fallback in `extractContextBlankReading` (`十分`+`間` -> `じゅっぷん`, `一`+`日`+`中` -> `にち`); stored `rawCand` and split `isGuardedJuubunSpan` (blocking `十分` <-> `10分`/`10ぷん`) vs `isGuardedTsuitachiSpan` (blocking calendar `1日`/`一日` -> `1にち`/`いちにち` while preserving `1月1日` <-> `一月一日` and `毎月1日` <-> `毎月一日`); added kanji verb suffixes `始終続過易難` to `JP_COMPOUND_VERB_SUFFIX_RE`, propagated `suffixContext` into `resolveDigitCompoundCounterKana`, skipped trailing inline ruby brackets in `foldCountersForCounterpart`, and used `extractContextBlankReading` + `cand.rawCand` when re-reading counter-folded blanks; updated FR `diagnoseFrMistake` for stacked clitics before infinitive auxiliaries (`après s'en être souvenu`, `après me l'avoir dit`), `auquel`/`duquel` clause splits, and object-pronoun infinitive suppression (`Je te demande de m'aider`, `Tu m'as demandé de t'aider`, `Je lui ai dit de m'écouter`, `Je demande à Marie de m'aider`).
    - `furigana.ts`: extended `prevIsDigitCounter` to cover `時間半分`/`日間分`/`年間分`/`分間分`/`か月間分`, and added kanji verb suffixes `始終続過易難` to both `建て` and `掛け` rendaku exclusion checks.
    - `saved-words.ts`: gated Class Notes `customOverrides` on `extracted.canEdit` in `buildUnifiedSavedWords`.
  - **Track 3 (3 verified bugs):**
    - `ActiveStudyTimeTracker.tsx`: cleared `watchPlayingRef.current = false` and included `tickSleepExceeded` in `wasIdle` inside `markActive`; checked `prevTick > 0 && now - prevTick > DEV_AWAY_LIMIT_MS` to clear `watchPlayingRef.current = false` in `handleVisibility("visible")` before resetting `lastTickRef` or re-engaging watch playback.
    - `NookProvider.tsx`: handled `event.key === null` (`localStorage.clear()`) and marked `tabLocalStorageStaleRef.current = true` (plus cleared dev auto-pause refs when `devTimerStartedAt` was active) before early-returning on `!event.newValue` in `onStorage`.
  - **Track 6 (3 verified bugs):**
    - `openrouter.ts`: trimmed `obj.id`, skipped unknown/hallucinated IDs, and enforced `requested.needsExample !== false` and `Boolean(requested.needsNativeDefinition)` in `generateKoreaderExamplesBatchWithAi`.
    - `curriculum-context.ts`: applied Défi sub-lesson `vocabPrep` checks in `isUnitUnlocked` for all non-locked statuses (`sprint`/`maintenance`/`vocab_prep`) instead of short-circuiting on `sprint`/`maintenance`.
    - `useInputLimitWarning.ts`: passed `isComposing: e.nativeEvent.isComposing || e.keyCode === 229` to `wouldKeystrokeOverflow` in `handleKeyDown`.
  - **Track 7 (10 verified bugs):**
    - `ChatPracticePanel.tsx`: stopped splitting inner `frSubjSourceRaw` on `mais`/`et`/`ou`, added `ça`/`cela` to the prepositional pronoun stripper, and filtered non-initial `ça`/`cela` out of `effectiveFrSubjMatches`.
    - `custom-videos.ts`: switched all 4 keyword regexes to Unicode letter boundaries, separated `FR_ONLY_DIACRITIC_RE` (`[èëîïœùûüÿ]`) from `FR_SHARED_DIACRITIC_RE` (`[àâæçéêô]`), and expanded `PT_ONLY_MARKER_RE` to `[ãõáíóú]` plus unambiguously Portuguese words (`japonês`, `português`, `como`, `para`, `ônibus`, `pelo`/`pela`, etc.).
    - `reading-helpers.ts`: added `le|du|au|les|des` to `FR_SUMMER_DETERMINER_RE`; added `しまいません(?:でした)?|しまいましょう|しまいます(?:ね|よ|か)?|しまえば|しまおう` to `JP_PLAIN_NON_TAPPABLE_RE`; broadened kana-run merges (`isAuxInflectionPrefix`, `なか+っ+た`, post-tail `って+いる/いた/い+inflection/いなか`, `なか+っ+た`/`ない`/`なく`/`ず`, `ら+ない`/`なく`/`ず`/`なかっ`, `だ`/`で` excluding honorifics, `JP_IE_COL_RE` + `た`/`て`/`てい` + progressive `て/で` + `いる`/`いた`/`います`/`いなかった`); switched `が+る` and `がり+follow` to `JP_GA_TTE_STEM_RE` and removed unused `JP_SHII_GARU_STEM_RE`; merged `〜てしまえば`/`〜てしまおう` on kanji and detached `しま`; merged `[見気思受付傷]つけ` causative (`させる`/`させた`/`させない`/`さ+せ`) and detached `つけ` negative-past, progressive, passive, causative, conditional, and polite past negative inflections.
  - **Track 8 (1 verified bug):**
    - `LessonPracticeDeck.tsx`: updated `textInput` and notified `answerLimitWarning` after `finalizeJapaneseRomaji` before the blank early return, cleared `answerLimitWarning` before `setRevealed(true)` on all 3 reveal paths, and gated warning display on `!revealed`.
- Regression tests: `round94-audit-fixes.test.ts` (15 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**161 files / 1,195 tests**), `pnpm build` (39/39).

## Round 95
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `604945c` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 95 results (at `604945c`, Gemini Pro):**
  - **Track 8: `NO_BUGS_FOUND` -> `1 / 3` (untouched in Round 95 commit!)**
  - **Track 1 (2 verified bugs):**
    - `src/app/extra-cards/page.tsx`: extended `awaitingExtraSources` to wait on `!cloudSyncReady` and `(Boolean(cloudUser) && !aiStatusLoaded)` when `savedWords.length === 0`.
    - `src/app/weak-spots/page.tsx`: gated empty-state render on `!cloudSyncReady || (!aiStatusLoaded && !aiAllowed)` when `filteredWeakSpots.length === 0`.
  - **Track 2 (9 verified bugs):**
    - `formation-drill.ts`: expanded `BOUND_KANJI_OUTSIDE_READINGS` (numerals `二`–`九`/`何`, counters `時`/`階`/`本`/`匹`/`杯`/`足`/`軒`/`台`/`冊`/`着`, `人: "り"`) and rejected left trims leaving leading `っ`/`ん`; added `readLeadingRuby`/`advanceRawByPlainChars`/`isBunCounterSuffix`/`foldCandidateKanjiNumerals` and per-kanji & whole-compound ruby support across `isGuardedJuubunSpan`/`isGuardedTsuitachiSpan`/`foldSafeJapaneseKanjiNumerals`/`resolveDigitCompoundCounterKana`/`foldCountersForCounterpart` (inserting `" "` when stripping inline ruby before another kanji so `冊` and `買[か]` never fuse); added `〜分` (`ぶん`) compound counters and extended `十分間` guard to hiragana `にあ[ういえわ]`; refined FR `diagnoseFrMistake` for hyphenated frames, `d'(?:elle|eux|elles)`, clause-initial-only `ça`/`cela`, and negated/direct-object/clitic control & causative verbs.
    - `furigana.ts`: added `間にあう/あい/あわ/あえ` to `SENTENCE_FURIGANA_ENTRIES` and extended `十分間` guard to `/^(?:に合|にあ[ういえわ])/`; added fallback `annotatePlainJapaneseText` in `emitUncoveredSlice` for multi-char spans or trailing `様/語/枚/番/度`; extended `prevIsDigitCounter` for `半` duration boundaries and allowed kanji numerals `六`–`十` + `階建て`/`人掛け` via `isKanjiNumeralCounterVerb`.
  - **Track 3 (4 verified bugs):**
    - `ActiveStudyTimeTracker.tsx`: moved `if (requireVisible && document.visibilityState !== "visible") return;` above `lastTickRef.current = t` in `accrueElapsed` so hidden ticks preserve the away anchor.
    - `NookProvider.tsx`: committed `devTimerStartedAt: null` with skip-persist guards on `!event.newValue` in `onStorage` and `!raw && tabLocalStorageStaleRef.current` in `reconcileDevTimerFromLocalStorage`; added `skipReadingPersistStateRef`/`skipCustomReadingsPersistStateRef`/`skipCustomVideosPersistStateRef` set in `resetAccountScopedState()` with identity checks in the 3 persistence effects; removed passive `cloudUserRef`/`isAdminRef`/`adminBirthdayRef` effects and synced `isAdminRef`/`adminBirthdayRef` synchronously in `/api/ai/status` handlers.
  - **Track 6 (3 verified bugs):**
    - `curriculum-context.ts`: added Défi-aware `isUnitVocabPrepActive` helper and applied it in `primaryVocabPrep` and `anyVocabPrep` inside `getActiveUnitIdForLanguage`.
    - `AskDrawer.tsx`: gated `limitWarning.reason` render on `!recording` and cleared limit warning in `startRecording`, History toggles, and `openLogEntry`.
    - `openrouter.ts`: merged existing `result.get(id)` fields in `generateKoreaderExamplesBatchWithAi` when duplicate IDs appear.
  - **Track 7 (8 verified bugs):**
    - `ChatPracticePanel.tsx`: narrowed coordinated 3rd-person clitic clauses (`coordTailHasThirdPersonCliticClause`), preserved `ça`/`cela` after coordinating conjunctions in `effectiveFrSubjMatches`, added `d['’](?:elle|eux|elles)` to prepositional stripper, and excluded object-control infinitives (`isFrObjControlInfinitive`) from `isFrReflexiveCtx`.
    - `custom-videos.ts`: gated `mais` on `!isPtText` (`FR_MAIS_KEYWORD_RE`) and excluded English `comment`/`pour` usages via `countContextualFrKeyword`.
    - `reading-helpers.ts`: stripped French adverbial locutions (`du tout`, `au moins/...`, `un peu`, `des fois`, trailing `le plus/moins/mieux`) in `isFrenchEtePastParticiple`; added optional `(?:でした)?` to `JP_PLAIN_NON_TAPPABLE_RE` `いません` patterns; merged `まったり`/`まったら` on kanji `〜て/んで + し` and detached `し`; expanded detached `つけ`/`つけさせ`/ichidan continuations (`つけさせられる`, `つけよう`/`つけさせよう`, `つけず`, `つければ`/`つけさせれば`/`つけられれば`, `つけなくて`); unified kana-run negative-past handling via `tryConsumeNegPastAt`, gated `isAuxInflectionPrefix` on `!prevIsBoundary`, protected noun endings before `だ`/`で` (preserving `-ぐ` verbs), and stopped kana-run merger before copulas `だ`/`だった`/`です` (preserving `そだった`).
- Regression tests: `round95-audit-fixes.test.ts` (14 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**162 files / 1,209 tests**), `pnpm build` (39/39).

## Round 96
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `25da88d` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 96 results (at `25da88d`, Gemini Pro):**
  - **Track 8: `NO_BUGS_FOUND` -> `2 / 3` (graduation candidate in Round 97; untouched!)**
  - **Track 1: `NO_BUGS_FOUND` -> `1 / 3` (untouched!)**
  - **Track 6: `NO_BUGS_FOUND` -> `1 / 3` (untouched!)**
  - **Track 2 (6 verified bugs):**
    - `furigana.ts`: added `["間にあっ", "間", "ま"]` and `["間にあお", "間", "ま"]` to `SENTENCE_FURIGANA_ENTRIES` and broadened `十分間` guard to `/^(?:に合|にあ[ういえわっお])/`; added `["私達", "私達", "わたしたち"]` entry; added base-dictionary/numeral side stripping fallback (`resolveSideBaseReadings`) and leading `[っん]` guard in `emitUncoveredSlice` so explicit inline-ruby overrides (`日本[にっぽん]人`, `日本[にっぽん]語[ご]能力試験`, `七[なな]時`, `九[きゅう]時`, `四[よん]人`, `私[わたくし]達`) preserve uncovered compound furigana; gated uncovered `fallbackSegs` through `shouldShowDerived` so `masteredWords` never leaks furigana on mastered compounds; extended `prevIsDigitCounter` to `(?:日|年|分)間[前後分]|[時年分]半[前後分]`.
    - `formation-drill.ts`: broadened `十分間` guard to `にあ[ういえわっお]`; added `joinInlineRubyPartsSafely` in `collectJapaneseInlineRubyIndex` and `pushCandidate` (`rawCand`) so cross-part kanji never fuse into inline ruby brackets; added compound counter foldings (`時間半前/後`, `時半/前/後`, `週間半/分/前/後`, `人分`, `回分`, `分半/分/前/後`, `日間前/後`, `日前/後/分`, `年半/分/前/後`, `年間前/後`, `年前/後/分`, `か月半/分/前/後`); extended FR `expectedUsesNonFiniteForm` for multi-word gérondifs and `beforeGovernsObjInf` for `au`/`aux`, `vue?s?`, NP objects after causative/perception verbs, and negated infinitives (`ne pas`).
  - **Track 3 (2 verified bugs):**
    - `NookProvider.tsx`: added `storageClearedExternallyRef` (set on `!event.newValue` in `onStorage`, cleared on non-null storage/reset/sync/restore/normal persist) and guarded `persistDevTimerPatchToLocalStorage`, `recordStudyTime`, local persist effect, and `onPageHide` against resurrecting wiped `nook_v1_state` or persisting departed-account state/mutations after cross-tab sign-out or `localStorage.clear()` and pre-sync signed-in blank writes.
    - `ActiveStudyTimeTracker.tsx`: cleared expired `lastInteractionRef.current = 0` in `handleWatchPlayback` when playback stops without active interaction so post-sync recovery calls `resumeDevTimerFromStudy` instead of misclassifying as >60m away.
  - **Track 7 (12 verified bugs):**
    - `ChatPracticePanel.tsx`: restricted `coordTailHasThirdPersonCliticClause` to unambiguous clitics (`me|te|se|lui|m'|t'|s'`) and excluded leading `(?:ne|n')?clitic`; added `frBeforeMeTeForSubj` to strip pre-verbal object-clitic `vous`/`nous` immediately after `je`/`tu` before matching subjects; removed `pour|sans` from `isFrObjControlInfinitive`, anchored clitic branches to pre-verbal position after `je`/`tu`, required indirect-object control verbs before `à/au/aux <recipient> de/à`, and supported coordinated object-control infinitives (`rawCoordSource !== frBeforeMeTeRaw`).
    - `custom-videos.ts`: replaced bare `on` in `EN_AFTER_COMMENT_RE` with explicit English `on <object>` frames (restoring French `"Comment on ..."` titles), expanded `EN_BEFORE_COMMENT_RE`, and suppressed clause-final English `"comment"` without `?` unless preceded by French cue words.
    - `reading-helpers.ts`: required preceding negation before stripping `du tout`, added `premier` to `FR_SUMMER_DETERMINER_RE`, and matched `le plus souvent$` in `isFrenchEtePastParticiple`; added `ず|れば` and `hasCausativeYouAt(i + 2)` to kanji-headed `[見気思受付傷]つけ`; added `いなくて?` to `JP_PLAIN_NON_TAPPABLE_RE`, merged `〜なく + て` and `〜なければ` across kana-run and progressive `てい`/`でい` rules (`tryConsumeNakerebaAt`, `tryConsumeNakuTeAt`, `hasNakerebaAt`); guarded single-kanji `いま` merge with `!JP_NON_SURU_STEM_RE.test(curText)` and added `JP_SINGLE_KANJI_GODAN_U_RE` + `い` + `ます`/`やすい`/`にくい`/`すぎる`; added `ね` to `JP_OKURIGANA_BRIDGE_RE`; merged `ます + ます` (`ますます`); tagged FR `inlineMatchers` with `startsWithCliticArticle` and `strippedFromArticle` so clitic-preceded `"la porte"` and verb-slot `"porte"` defer to `frVerbStems` (`porter`) while preserving `"Donnez-nous la porte"` and `"une porte"`.
- Regression tests: `round96-audit-fixes.test.ts` (11 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**163 files / 1,220 tests**), `pnpm build` (39/39).

## Round 97
- Audited all 6 ungraduated tracks (Tracks 1, 2, 3, 6, 7, 8) at `de3b9ab` using Gemini Pro (`inherit`); graduated Tracks 4 & 5 untouched.
- **Completed Round 97 results (at `de3b9ab`, Gemini Pro):**
  - **Track 8: `NO_BUGS_FOUND` -> `3 / 3` GRADUATED!! (Clean in Rounds 95, 96, 97 — untouched & skipped from Round 98 onward!)**
  - **Track 6: `NO_BUGS_FOUND` -> `2 / 3` (graduation candidate in Round 98; untouched!)**
  - **Track 1 (1 verified bug):**
    - `StudyStream.tsx`: added `frozenVariantSlot` to `pendingAdvance`, computed `effectiveVariantSlot` and `currentPromptKey` (`itemId:variantSlot:counterStep`), keyed render-phase card resets (`trackedPromptKey`), abort/RAF `useLayoutEffect`, Ask `threadKey`, and `prevPromptRef` draft-clearing (`clearStudyInputDraft` on same-item variant changes).
  - **Track 2 (6 verified bugs):**
    - `furigana.ts`: replaced flat `NUMERAL_SIDE_READINGS` in `resolveSideBaseReadings` with phonologically compatible `NUMERAL_EQUIV_GROUPS` and bound-counter/rendaku validation in `emitUncoveredSlice` (rejecting `十[じゅっ]分 -> ぶん`, `十[じゅう]分間 -> ぷんかん`, `一[いち]人 -> り`, `三[さん]日 -> か`, `一[いち]杯 -> ぱい`, `六[ろく]百円 -> ぴゃくえん`, `手[しゅ]紙 -> がみ` while preserving `日本[にっぽん]人`, `十[じっ]分間 -> ぷんかん`, etc.); added `fPos > 0 && /^[っん]/.test(gapFuri)` guard in `resolveAnchoredGapFurigana` DFS (`学[が]校`, `切[き]符`, `結[け]婚`, `電[で]話`, `新[し]聞`, `漢[か]字`, `満[ま]員`, `新[し]入社員`).
    - `formation-drill.ts`: rewrote `collectJapaneseInlineRubyIndex` to merge adjacent cross-part kanji runs without inserting spaces into `plainText` while serializing unannotated->annotated boundaries safely inside `annotated` and indexing intra-run sub-runs (`斎藤`+`家[うち]`, `横浜`+`行[ゆ]`, `斎藤`+`三冊[さんさつ]買[か]った`); anchored FR `beforeHasCliticObj`, removed `pour|sans` and `avant/afin/au lieu/loin/près/faute de/d'` from `beforeEndsWithObjControlPrep`, excluded subject-control `promettre`, required indirect-object control verbs before `(?:à|au|aux) <NP> (?:de|d'|à)`, added `for[cç]`/`am[eè]n`/`d'`, stripped pre-verbal `vous`/`nous` after `je`/`j'`/`tu` (+ modals) before `beforeSubjMatches`, and broadened multi-word gérondif regex to `/^(?:tout\s+)?en\s+/`.
    - `vocab-filter.ts`: added `extractJpReadingVariants` splitting slash-separated JP readings (`毎月`, `毎年`, `市場`) in both `addSingleJpTermToIndex` and `isSingleJpWordInCurriculumIndex`.
  - **Track 3 (3 verified bugs):**
    - `NookProvider.tsx`: added cross-tab `onCloudUserStorage` listener (`LAST_CLOUD_USER_KEY`) and verified cached cloud user match before clearing `storageClearedExternallyRef` in `onStorage`; broadened `storageClearedExternallyRef` guards across local persist, `onPageHide`, `persistDevTimerPatchToLocalStorage`, `recordStudyTime`, and dev-timer reconciler/actions (catching Guest->Signed-In mismatches); added `isExternalSignOut` across `syncDownForUser`, `writeLocalPinnedStudyCards` abort/catch paths, and cache writes (`nook_ai_status_cache_v1`, reading/watch stores, `KOREADER_CARDS_CACHE_KEY`); guarded rolling 7-day IndexedDB `saveDailyBackupSnapshot` against external sign-out/account switch.
  - **Track 7 (10 verified bugs):**
    - `custom-videos.ts`: scored `title` and `authorName` independently (short-circuiting `JP_SCRIPT_RE` across both and capping summed `frDiacritics` at 3), added `\x26` to `EN_BEFORE_COMMENT_RE` and `EN_AFTER_COMMENT_RE` + English CTA/interrogative follow-ups, and broadened `ignoreNonFrenchFinal` delimiter lookahead.
    - `ChatPracticePanel.tsx`: updated `isFrObjectCliticCtx` to reject hyphen-attached hosts and prepositional tonic pronouns; expanded `frBeforeMeTeForSubj` for `j'` and modals; tightened `hasFrObjControlInfPrep` and `isFrObjControlInfinitive` (excluding `avant/afin/au lieu/loin/près/faute de/d'` and `promettre`, handling curly `’`, `for[cç]`/`am[eè]n`, bare coordinated infinitives, and causative/perception bare infinitives).
    - `reading-helpers.ts`: added `isFrCliticHostToken` and `hasFrCliticHost` rejecting hyphen-attached hosts and prepositional tonic pronouns in `isPrecededByFrenchNominalDeterminer`, `startsWithCliticArticle`, and `getFrenchHomographCacheScope`; namespaced FR `registerInline` dedupe keys by verb vs non-verb, marked FR glossary verb infinitives as `isVerbForm: true`, sorted `isVerbForm` ahead of noun homographs, passed infinitive suffixes through `isPrecededByFrenchNominalDeterminer` (handling prenominal adjectives, nominal prepositions, and `d'`/infinitive disambiguation); guarded all 4 single-kanji `い`/`いたく` branches with `!JP_NON_SURU_STEM_RE.test(curText)`; added `やすい`/`にくい`/`すぎる`/`すぎた` and inflected `やすか`/`やすくない`/`やすく`/`にくか`/`にくく` normalization & merge support across `分かり`/`見つけ`/`傷つけ`/`気をつけ`/kanji ren'youkei stems; expanded Vたい to full `JP_SINGLE_KANJI_GODAN_U_RE` and removed unused `JP_GODAN_U_TAI_KANJI_RE`; added progressive conditional `〜て/でいれば` across kanji, kana-run (`tryConsumeIrebaAt`), pure-hiragana `/(?:てい|でい)$/`, `きてい`/`てくれてい`, and detached `てい`; fixed `気にしなかった`/`しなくて`/`しなければ`, `勉強しなくて`, `来てくださらなければ`, `わからなければ`/`わからなくて`, and kana `わかっている`/`わかった`/`わかって`/`わかっていなくて`/`わかっていなければ`/`わかっていませんでした`/`わかっていれば`.
- Regression tests: `round97-audit-fixes.test.ts` (16 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**164 files / 1,236 tests**), `pnpm build` (39/39).

## Round 98
- Audited all 5 ungraduated tracks (Tracks 1, 2, 3, 6, 7) at `4a21a0c` using Gemini Pro (`inherit`); graduated Tracks 4, 5, and 8 untouched.
- **Completed Round 98 results (at `4a21a0c`, Gemini Pro):**
  - **Track 6: `NO_BUGS_FOUND` -> `3 / 3` GRADUATED!! (Clean in Rounds 96, 97, 98 — untouched & skipped from Round 99 onward! 4/8 tracks graduated; all 4 remaining tracks fit in a single 4-subagent wave.)**
  - **Track 1 (2 verified bugs):**
    - `StudyStream.tsx`: keyed study input drafts by `currentPromptKey` (`isStudyDraftKeyForItem`, `readStudyInputDraft(promptKey)`, `writeStudyInputDraft(itemId, value, promptKey)` clearing both bare and variant-keyed entries for the item); added `cardStep` to the `prevPromptRef` draft-restoration `useEffect` dependency array so same-card mode switches restore preserved drafts.
  - **Track 2 (6 verified bugs):**
    - `furigana.ts`: rejected invalid derived kana starts (`/^[っんゃゅょぁぃぅぇぉゎー]/` on `katakanaToHiragana(...)`) in `resolveAnchoredGapFurigana` and `emitUncoveredSlice`; broadened the dakuten/rendaku mismatch guard in `emitUncoveredSlice` to all `leftPlain` lengths while preserving inherently voiced readings (`人/じん`, `時/じ`, `台/だい`, `度/ど`, `番/ばん`); added compound kanji-numeral tail and `時` before `間` guards in `annotatePlainJapaneseText` (`十一人`, `十二人`, `二十一人`, `四十日`, `三十四日`, `百二十歳`, `十一時間`, `二十四時間`).
    - `formation-drill.ts`: matched invalid derived kana start check in `resolveOutsideTrim`; rewrote `joinInlineRubyPartsSafely` and `serializePieces` right-to-left so consecutive unannotated kanji pieces before inline ruby do not cascade; supported `n'`, negative passé composé (`n'ai pas pu` / `n'as pas voulu`), future/imperfect/conditional modals, and `par` prepositional tonic pronouns in FR subject/clitic matching; added `bareInfHeadRe` in `expectedUsesNonFiniteForm` for multi-word infinitive complements (`faire attention`, `me lever tôt`).
  - **Track 3 (3 verified bugs):**
    - `NookProvider.tsx`: declared `isExternalAccountMismatch` and guarded `flushOfflineQueue` and `persistCloudMutations` (entry, IDB enqueue loop, post-enqueue, restore-failed, and `isStalePostEnqueue`); guarded direct `localStorage` writers (`recordDailyPlantGrowths`, `clearRepUndo`, `recordWeeklyActivityAwarded`, `saveComposition`, `addCustomReading`, `deleteCustomReading`, `addCustomVideo`, `deleteCustomVideo`, `toggleDevTimer`, `saveEssayDraft`, `saveChatDraft`, `setPinnedStudyCard`); made `scheduleAccountIndexedDbCleanup`, `resetAccountScopedState` (`skipLocalStorageClear`, `preserveExternalStorageFlag`), `signOutCloud`, and all `getUser`/`onAuthStateChange` transitions preserve another active tab's shared `localStorage`, `LAST_CLOUD_USER_KEY`, offline mutations, and daily backup snapshots.
  - **Track 7 (7 verified bugs):**
    - `ChatPracticePanel.tsx`: supported `n['’]`, negative passé composé (`n'ai pas pu` / `n'as pas voulu`), and future/imperfect/conditional modals in `frBeforeMeTeForSubj` and `hasFrPreverbalObjClitic`; added `d['’]` and `par` to prepositional tonic-pronoun guards.
    - `reading-helpers.ts`: added `"par"` to `FR_PREPOSITIONS_BEFORE_TONIC` and `FR_PREP_BEFORE_TONIC_HOST_RE`; added `FR_INFINITIVE_CLITIC_PREPS`, `FR_INFINITIVE_CLITIC_HOST_VERBS`, and `isFrInfinitiveCliticHost` so infinitives after clitic hosts (`pour le savoir`, `je veux le devoir`) resolve as verbs rather than noun homographs; removed `"que"`/`"qu'"` from `FR_CONJ_BEFORE_CLITIC` and allowed `"en"`/`"de"`/nominal prepositions before `FR_PRENOMINAL_ADJECTIVES`; restricted single-kanji `いなか`/`い+たか`/`いたく`/`いま` merges to actual godan `-u` (expanded `JP_SINGLE_KANJI_GODAN_U_RE`) and ichidan `-いる` verbs so non-verb nouns (`猫いなかった`, `猫いました`, `頭いたくない`, `足いたかった`) stay split; normalized and merged `〜やすければ`/`〜にくければ`, `〜やすくなくて`/`〜にくくなくて`, standalone `やすかった`/`にくかった`/`すぎた`/`すぎなくて`/`すぎていた`, `にし` splits before `すぎ`/`やす`/`にく`, and pure-hiragana `わかる` continuations (`わかっていたんです`, `わかれば`, `わかりやすかった`, `わかりにくかった`, `わかりやすければ`, `わかりにくければ`, `わかりやすくなくて`, `わかりすぎた/なくて/ていた`), plus matching `JP_VERB_TAIL_RE` / `isAuxVerbAdj` entries.
- Regression tests: `round98-audit-fixes.test.ts` (12 tests). Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (**165 files / 1,248 tests**), `pnpm build` (39/39).
- Paused before launching Round 99 at user's request so user can make commits first.
