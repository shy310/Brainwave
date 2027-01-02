# BrainWave Developer Guide & Project Context (CLAUDE.md)

This file is the single source of truth for all AI assistants (Claude, Gemini, Antigravity, OpenBot) working on BrainWave. Read this before making any changes.

---

## 1. Project Overview & Architecture
* **App Name**: BrainWave
* **Purpose**: An AI-powered study platform (K–College) transforming lecture recordings, YouTube links, audio, and documents into notes, quizzes, flashcards, mock exams, and podcasts.
* **Hosting / Deployment**: **Vercel** (`https://brainwave-kappa-livid.vercel.app`) linked directly to GitHub repo `shy310/Brainwave` on branch `main`.
* **Database & Auth**: **Supabase** (EU Frankfurt `vxzqjxfnvdvfjywnomry`) with Supabase Vault enabled for backend secrets.
* **Mobile Packaging**: Capacitor Android wrapper located in `/android`.

---

## 2. Critical Provider & Secret Rules (DO NOT BREAK)
1. **AI Provider**:
   * **USE ONLY OpenRouter** (`https://openrouter.ai/api/v1`).
   * Read key from `OPENROUTER_API_KEY` (configured in Vercel environment variables and Supabase Vault).
   * Primary model: `google/gemini-3.8-flash` with fallback to `openai/gpt-4o-mini`, and `google/gemini-3.5-flash-lite` for audio/PDF/video (`gemini-2.5-flash` was retired on OpenRouter) (see `server/env.ts`).
   * **NEVER add Groq SDK, direct DeepSeek SDK, or separate provider keys**.
2. **Backend & Serverless**:
   * Production server runs on Vercel Serverless Functions via `api/index.ts` pointing to `server/app.ts`.
   * **Do NOT introduce Railway configurations** (`railway.json`, `Procfile`). Railway is decommissioned.
3. **Secrets Handling**:
   * Never commit `.env*` files to GitHub.
   * Public client-side vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) belong in Vite environment.
   * Server-only secrets (`OPENROUTER_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) belong in Vercel project environment variables.

---

## 3. Design System & Product Identity
* **What it is**: a real study app. My material goes in; notes, quizzes, flashcards and podcasts come out. Tidy and quick, warmer because of Wave. Games are a break and never lead.
* **Design Spec**: follow `DESIGN.md` (design 6). One white sheet on a pale ground, five places in the menu (Home, Library, Practice, Ask Wave, Explore; `src/app/nav.tsx`). Wave's colours carry the app (blue `#0064e6`, navy `#0b2559`, white, pale blue; yellow `#febf46` only for finished or important); each tool's small square sign has its own colour, the same everywhere (`src/ui/tools.ts`). One font, `Rubik`, served by the app via `@fontsource`, never from Google Fonts. Quizzes and flashcards take the whole screen (`useStudying`), and the main button keeps its place.
* **Wave** is the only character: water, a blue drop with a curl, two white eyes and a yellow spark. No mouth, pupils, arms or hands, never human. He lives in `src/wave/`: pages tell him what happened with `tellWave(...)`, he decides. One on a screen, never over words, never takes a click. No other mascots or faces.
* **Languages**: Full multilingual and RTL support (English, Hebrew, Arabic, Russian). Maintain right-to-left layout integrity for HE and AR.

### Looks made by a person: 18 rules for every screen
Details and the classes to use are in `DESIGN.md`; `tests/e2e/by-hand.spec.ts` checks most of them.
1. Text starts at the start side. Centre only empty states and success screens, two lines at most.
2. Icons: Phosphor only, from `src/ui/icons.tsx`. Bold; filled only for what is chosen or on. 16, 20 or 24 px. No emojis as icons.
3. Real content. Never invent names, reviews or numbers; write `[NEED: what to add]`.
4. It must be clear in black and white first. Behind a tool only pale blue; its colour is on the small square sign.
5. Page and section titles fit one line at 375 px, in all four languages. Too long: rewrite it, don't shrink it.
6. Buttons, tabs and chips: one or two words.
7. 32 px above a section heading, 12 px below. Spacing only 4, 8, 12, 16, 24, 32.
8. No line where space already separates. Lines only inside lists of five or more, starting where the text starts (`lines`, `rows`).
9. Names wrap to two lines, then "…". Test with 40 letters.
10. No gradients behind text.
11. Cards only with the shared `card` class: 20 px corners, 16 px padding (24 px from 640 px wide), no shadow.
12. Pictures in one list have one shape, filled, never stretched.
13. The bar with the clock has the colour of the page, light and dark (`src/app/statusBar.ts`).
14. With the keyboard open, the main button (`data-main`) stays above it and the field stays in sight (`src/app/keyboard.ts`).
15. Settings in groups of a few rows. Sign out and Delete alone at the bottom.
16. Dates through `src/lib/day.ts`: Today, Tomorrow, Tuesday, 23 Dec.
17. Everything you can press reacts at once; every button has a disabled and a loading state.
18. The app icon stays as it is. The owner chose to keep it.

Two more that the owner asked for (`DESIGN.md`, "Placement" and "Movement"):
* **Nothing looks as if it was just put there.** Straight edges on both sides, what stands together is equal (`even`), nothing alone in a last row, names of tiles at one height. `tests/e2e/placement.spec.ts` measures it.
* **Every icon answers a click with its own small movement** (`src/app/signs.ts`). Once, never under the pointer, nothing with "less movement".
* **Other movement says something** (moved, done, how far, sent): `GlideList` for lists, `useSlide` for what is before or after, `grows` for bars, `DrawCheck` and `strike` for done. The table is in `DESIGN.md`.

---

## 4. Current Roadmap & Active Focus
* **Studying first**: home shows the one next thing, adding, today and my material; the lecture page is notes first with the tools one tap away.
* **Kind, active learning**: one question at a time, hints before answers, wrong ones come back. No streak pressure, no guilt.
* **Component Modularity**: Refactoring large views into scoped, testable feature directories in `src/`.

---

## 5. Development Guidelines
* Run `npm run check` (types, unit tests, build) before committing. `npm run build` alone does not check types.
* `npm run test:account` tests real accounts on bad connections with a stand-in for Supabase. A failed request must never look like "no data" (see `src/lib/connection.ts`), and answers go through `src/lib/outbox.ts`.
* The first download must stay small (`tests/e2e/first-load.spec.ts` fails above its limit). A page file (`*Page.tsx`) should export only the page: helpers other pages need go in their own file.
* Keep commit messages descriptive and include co-author trailers if applicable.