<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Working agreements (Nook)

- **Commit and push without asking.** After each finished change passes `npx tsc --noEmit` and the relevant vitest suites, make one atomic commit per feature or fix (conventional style, e.g. `fix(study,ai): ...`) and push straight to `origin/main`. Do not stop to ask "want me to commit?".
- **Show or suggest visual mockups for features.** When a feature or UI change has a visual side, build an interactive HTML mockup (desktop and Android portrait at minimum) before or alongside implementing it, or offer one when it would help the user decide.
