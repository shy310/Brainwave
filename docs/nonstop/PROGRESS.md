# Progress (nonstop upgrade)

Branch: `nonstop-upgrade` (made from `main` at 1b1a849). Never push to `main`.
A new session continues from here: read this file, then RESEARCH.md, then carry on with "Now".

## How to run it here (no keys, no credits)

- App in demo mode: `npm run build && PORT=4173 ALLOW_DEMO_MODE=true npx tsx server/dev.ts`, then open http://localhost:4173.
- Browser tests use that same port: `npx playwright test --workers=4 --trace off` (AI answers are mocked in the tests).
- Everything quick: `npm run check` (types, unit tests, build).
- Database tests: `npm run test:db` (needs a local PostgreSQL).

## Now

Cycle 1: check everything and fix the known problems.

## Done

### Cycle 1
- Baseline on `main`: types clean, 324 unit tests pass, build works. Browser tests: see below.
- First download: the main file went from 1,424 kB to 206 kB (430 → 65 kB compressed).
  - `mathjs` came along just to draw graphs; replaced by a small parser (`shared/math/plot.ts`) that a test compares with mathjs.
  - Only the student's language is downloaded, and it starts early (`vite.config.ts`, `earlyLanguage`).
  - Validation schemas (zod) stay out of the first download: constants live in `shared/limits.ts`.
  - React and Supabase are their own files, so an app update doesn't download them again.
- A start-up screen with Wave, and a clear message (4 languages) when the app can't be downloaded, instead of a blank page.
- `npm run check` exists now.

## Next

- pdfjs-dist to version 6 (security), other vulnerable packages, README and CLAUDE.md.
- Go through every page in the browser as different students.
- Cycles 2–3: video lessons and podcasts.

## Decisions

- Graphs: our own parser instead of loading mathjs later, so drawing stays instant and works on the server too. It also draws `x(x-2)`, which mathjs refused (those graphs were silently dropped before).

## Problems

- (none open)
