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
* **Mascot & Tone**: "Playful Intelligence" featuring **Wave** the mascot, a blue drop (poses in `public/brand/mascot/`, used through `src/ui/Mascot.tsx`).
* **Design Spec**: Follow `DESIGN.md` for color tokens (`primary: #0064e6`, `navy-ink: #0b2559`, etc.; the blues, navy and yellow come from the logo in `public/brand/`) and typography (`Varela Round` for display, `Rubik` for text; both served by the app via `@fontsource`, never from Google Fonts).
* **Languages**: Full multilingual and RTL support (English, Hebrew, Arabic, Russian). Maintain right-to-left layout integrity for HE and AR.

---

## 4. Current Roadmap & Active Focus
* **Design & Engagement Upgrade**: Moving beyond flat AI notes to addictive, gamified microlearning:
  * **Turbo Learn AI patterns**: Bite-sized swipeable flashcards, micro-quizzes, XP feedback, and celebratory progress loops.
  * **ThetaWise patterns**: Socratic hint-based learning (progressive hints instead of dumping full solutions) and dual-pane workspace for STEM/Math tutoring.
* **Component Modularity**: Refactoring large views into scoped, testable feature directories in `src/`.

---

## 5. Development Guidelines
* Run `npm run check` (types, unit tests, build) before committing. `npm run build` alone does not check types.
* `npm run test:account` tests real accounts on bad connections with a stand-in for Supabase. A failed request must never look like "no data" (see `src/lib/connection.ts`), and answers go through `src/lib/outbox.ts`.
* The first download must stay small (`tests/e2e/first-load.spec.ts` fails above its limit). A page file (`*Page.tsx`) should export only the page: helpers other pages need go in their own file.
* Keep commit messages descriptive and include co-author trailers if applicable.