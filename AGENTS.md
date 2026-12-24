<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Working agreements (Nook)

- **Commit and push without asking.** After each finished change passes `npx tsc --noEmit` and the relevant vitest suites, make one atomic commit per feature or fix (conventional style, e.g. `fix(study,ai): ...`) and push straight to `origin/main`. Do not stop to ask "want me to commit?". Always verify `git var GIT_AUTHOR_IDENT` uses `80282316+nathaliaop@users.noreply.github.com` (not `/etc/gitconfig`'s `noreply@github.com`, which maps to `web-flow` and gets rejected by Vercel Hobby); set `git config user.name "Nathália Pereira"` and `git config user.email "80282316+nathaliaop@users.noreply.github.com"` first if needed.
- **Show or suggest visual mockups for features.** When a feature or UI change has a visual side, build an interactive HTML mockup (desktop and Android portrait at minimum) before or alongside implementing it, or offer one when it would help the user decide.
- **Put requested ad-hoc cards in the External bucket.** Whenever the user asks to add a card to Nook (unless explicitly editing a textbook lesson), first check it does not already exist in the curriculum, bundled external cards, or synced Class Notes, then add it to `BUNDLED_READER_VOCAB_ITEMS` in `src/data/bundled-reader-vocab.ts` (`unitId: READER_VOCAB_UNIT_ID`, `id: "read-vocab-<jp|fr>-<timestampMs>-<slug>"`, `sourceRef: "Stories"`) with a matching PT-BR entry in `BUNDLED_READER_VOCAB_PT_OVERLAYS` in `src/i18n/localize.ts`.
- **Offer to prewarm newly added Watch videos, but confirm first.** Whenever the user asks to add a curated video to Nook (`CURATED_WATCH_VIDEOS` in `src/data/watch-videos.ts`), do NOT spend Supadata/OpenRouter credits automatically. After adding and pushing the video (or once the YouTube ID, language, channel, and duration are known), check the current Supadata balance and estimated credit cost, then ask for explicit confirmation before prewarming its captions into production Supabase (`watch_captions_cache`) using the `nook-prewarm-watch-video` skill.
