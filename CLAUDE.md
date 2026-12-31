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
* **Design Spec**: follow `DESIGN.md` (design 6). One white sheet on a pale ground, five places in the menu (Home, Library, Practice, Ask Wave, Explore; `src/app/nav.tsx`). Wave's colours carry the app (blue `#0064e6`, navy `#0b2559`, white, pale blue; yellow `#febf46` only for finished or important); each tool has its own colour, the same everywhere (`src/ui/tools.ts`). One font, `Rubik`, served by the app via `@fontsource`, never from Google Fonts. Quizzes and flashcards take the whole screen (`useStudying`), and the main button keeps its place.
* **Wave** is the only character: water, a blue drop with a curl, two white eyes and a yellow spark. No mouth, pupils, arms or hands, never human. He lives in `src/wave/`: pages tell him what happened with `tellWave(...)`, he decides. One on a screen, never over words, never takes a click. No other mascots or faces.
* **Languages**: Full multilingual and RTL support (English, Hebrew, Arabic, Russian). Maintain right-to-left layout integrity for HE and AR.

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