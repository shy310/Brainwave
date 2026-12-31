# BrainWave

An AI study partner for students from kindergarten to college, in **English, Hebrew, Arabic and Russian**
(right-to-left included). It runs on the web and as an Android app.

- **Lectures** — record a class, or bring a file, a YouTube link, a PDF, slides, photos, a web page or text. You get a
  transcript, notes in several styles, a quiz, flashcards, a concept map and a one-page cheat sheet. Notes can be edited,
  highlighted, printed, exported and shared by link. Folders, search across everything, and questions answered with sources.
- **Learn** — 42 courses and 180 topics in 6 subjects from K to college: short lessons, quizzes whose math is checked by
  code, and an AI tutor (*Tutor me*, *Explain* or *Custom*) that reads photos and PDFs.
- **Video lessons** and **podcasts** — any topic or lecture as an animated, narrated lesson or a talk between two hosts.
- **Practice** — games, spaced repetition, weak spots, mock exams and exam prediction, and feedback on written answers.
- **Plan** — exams, deadlines read from a syllabus, a calendar, a class schedule with reminders, a focus timer.
- **Study groups** — share notes and cards, and challenge each other.

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7 |
| Accounts & data | Supabase (Auth, Postgres with row-level security, Storage) |
| AI | OpenRouter (`google/gemini-3.8-flash`) behind a server-side gateway |
| Server | One Express app (`server/`), deployed as a single Vercel function (`api/index.ts`) |
| Font | Rubik, served by the app itself (`@fontsource`, SIL Open Font License) |
| Maps in video lessons and games | Coastlines from Natural Earth (public domain), prepared by `scripts/geo/make.mjs` |
| Cities in "Where is it?" | Coordinates from the IANA time zone database (public domain), names from Unicode CLDR (Unicode License v3), prepared by `scripts/geo/places.mjs` |
| Tests | Vitest (unit), Playwright (end-to-end, desktop + mobile), SQL access-rule tests |

## Security model

- The browser never sees the OpenRouter key or any server secret.
- Every AI request must carry a valid Supabase sign-in; the server verifies it.
- Each student has a daily AI budget and a per-minute rate limit, enforced in Postgres.
- Prompts live on the server. The browser can only call named operations with validated inputs.
- Database tables use row-level security: students can only read and write their own rows.

## Setup

### 1. Supabase (free)

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run each file in `supabase/migrations/` in order
   (`0001_foundation.sql` … `0037_length_limits.sql`). Files that say "Safe to re-run" are.
3. **Authentication → URL Configuration**: set the Site URL to your Vercel URL and add
   `http://localhost:5173` to the redirect URLs.
4. Optional — **Authentication → Providers → Google**: enable it and add your Google OAuth client.

### 2. Environment variables

Copy `.env.example` to `.env.local` for local development. On Vercel, add the same variables in
**Project → Settings → Environment Variables**:

| Variable | Where | What |
|---|---|---|
| `VITE_SUPABASE_URL` | browser | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | browser | Publishable key (`sb_publishable_…`) or legacy anon key |
| `SUPABASE_URL` | server | Same project URL |
| `SUPABASE_ANON_KEY` | server | Same publishable key (used to verify sign-ins) |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Secret key (`sb_secret_…`) or legacy service_role key (quota tracking) — **never** prefix with `VITE_` |
| `OPENROUTER_API_KEY` | server | Your OpenRouter key |
| `OPENROUTER_MODEL` | server | Optional, defaults to `google/gemini-3.8-flash`. It must accept audio and PDFs (lecture transcription). |
| `OPENROUTER_MEDIA_FALLBACK_MODEL` | server | Optional, defaults to `google/gemini-3.5-flash-lite`. Used for audio and PDFs when the main model fails or is retired. |
| `VITE_PUBLIC_URL` | browser | Optional public web address (e.g. `https://brainwave.app`), used for share links and emails made in the Android app (default there: `VITE_API_URL`). The web app uses its own address. |
| `VITE_SUPPORT_EMAIL` | browser | Optional support address shown in Settings and on the public `/delete-account` and `/privacy` pages. |
| `AGENTMAIL_API_KEY` | server | Sends the email that asks a parent of a child under 13 ([AgentMail](https://agentmail.to), a key that may only send). Without it children can't start, and the app says that the email couldn't be sent. |
| `AGENTMAIL_INBOX` | server | Optional. The address these emails come from (default: `VITE_SUPPORT_EMAIL`). |
| `TRANSCRIBE_MODE` | server | Optional. `llm` (default) transcribes lectures with the chat model. `stt` uses a dedicated speech-to-text model and falls back to `llm` if it fails. |
| `TRANSCRIBE_MODEL` | server | Optional speech-to-text model for `stt` mode (default `openai/gpt-4o-mini-transcribe`). Choose it with `scripts/eval-transcription.ts` (see `eval/transcription/README.md`). |
| `TRANSCRIBE_CLEANUP` | server | Optional. `true` runs the LLM cleanup (fillers, math as LaTeX) on the speech-to-text **text** afterwards. |
| `OPENROUTER_FALLBACK_MODEL` | server | Optional, defaults to `openai/gpt-4o-mini`. Used for text when the main model fails. |
| `OPENROUTER_REASONING` | server | Optional: `minimal`, `low` (default), `medium`, `high` or `off`. How long the model thinks before it answers. |
| `OPENROUTER_ZDR` | server | Optional, `on` by default: use only AI services that keep nothing and don't train on it. Set to `off` only if you pick a model without one ([list](https://openrouter.ai/docs/guides/features/zdr)). |
| `CORS_ORIGINS` | server | Optional, comma-separated. Other origins that may call the API (default: the Android app). |
| `PUSH_SUBJECT` | server | Optional link sent with web-push reminders (defaults to the production address). The push keys are created by the database. |
| `AI_DAILY_LIMIT`, `AI_PER_MINUTE_LIMIT` | server | Optional per-student limits (defaults 200 / 20) |
| `TTS_PROVIDER` | server | Optional. Natural voices for videos and podcasts come from OpenRouter (same `OPENROUTER_API_KEY`) unless Azure is set up. `off` uses the device's built-in voice; `openrouter` or `azure` forces one. |
| `TTS_MODEL`, `TTS_VOICES` | server | Optional OpenRouter voice model (default `elevenlabs/eleven-v4-turbo`; it must speak Hebrew) and its two voices, narrator first (default `sarah,brian`). |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | server | Optional: natural voices from Azure AI Speech instead (free F0 tier works). |
| `TTS_TONES` | server | Optional. `off`: podcast hosts say every line the same way. Use it if a voice model reads a direction such as "[laughing]" out loud. |
| `AI_APP_DAILY_LIMIT`, `TTS_APP_DAILY_CHARS` | server | Optional ceilings for all students together, a day (defaults 4000 units / 600000 characters; 0 turns one off) |
| `AI_BACKUP_HOURLY_LIMIT` | server | Optional limit per student and hour while the counting database can't be reached (default 30) |
| `TTS_DAILY_CHARS` | server | Optional per-student daily narration limit in characters (default 60000) |

Children under 13 (`0036_children.sql`) wait for a parent, and accounts nobody approved are deleted after 7 days. `supabase/tests/children_flow.ts` (part of `npm run test:db`) goes the whole way through the real server and a local database.
For the deleting, run this once in the SQL Editor after the migration, with your own address:

```sql
select public.schedule_children_tidy('https://YOUR-SITE/api/children/tidy');
```

If a parent writes to you instead of using their link: `select public.delete_account_soon('child@example.com');` deletes
that account, its recordings included, within the hour. The same goes for a child who signed up without approval.

Deleting an account (Settings → Account, required by Google Play) needs `SUPABASE_SERVICE_ROLE_KEY` on the server.
The public page `/delete-account` explains the steps; use its URL in the Play Console's data-deletion field.

**Database tests.** `npm run test:db` runs every migration on a fresh local PostgreSQL (with a small stand-in for
Supabase's `auth` schema) and checks the access rules: students can't see each other's data, share links return only
notes, study-group members and outsiders see only what they should, and deleting an account removes everything.
If your PostgreSQL isn't on the default socket, set `PSQL`, for example `PSQL="psql -h localhost -U postgres" npm run test:db`.

Without the Supabase variables the app runs in **demo mode** locally (progress saved in the
browser). Demo mode is disabled in production, so the AI can never be used anonymously on the live site.

### 3. Run locally

```bash
npm install
npm run dev:all        # web on :5173, API on :3000
```

## Android app

The Android app (`android/`, Capacitor, app id `com.brainwave.app`) wraps the same web build and uses the
same backend and Supabase accounts, so lectures recorded on the phone show up on the web and the other way round.
Lectures are recorded by a native **foreground service** (type `microphone`, with a "Recording lecture"
notification), so recording keeps going with the screen off. Pieces are written to app storage and moved
into the same recovery queue as the web recorder.

```bash
# Point the app at the deployed backend, then build a debug APK (needs the Android SDK; set sdk.dir in android/local.properties)
VITE_API_URL=https://your-deployment.vercel.app npm run android:apk
# → android/app/build/outputs/apk/debug/app-debug.apk
```

The server allows the app's WebView origin (`https://localhost`) by default. Change it with `CORS_ORIGINS`
(comma-separated). Email sign-in works in the app. Google sign-in
opens the phone's browser and comes back through `com.brainwave.app://signin`; add that address in Supabase →
Authentication → URL Configuration → Redirect URLs.

## How Learn works

- **Curriculum** — `shared/curriculumData.ts`: 6 subjects × 7 levels (K → college), titles in English and Hebrew; Arabic and Russian are in `shared/curriculumAr.ts` and `shared/curriculumRu.ts`.
- **AI operations** — `server/ai/ops/learn.ts` (`lesson`, `quiz`, `practice`, `steps`, `grade`) and `server/ai/ops/tutor.ts` (streaming chat with *Tutor me* / *Explain* / *Custom* modes and image/PDF attachments).
- **Correct answers are checked by code, not the AI** — `shared/math/check.ts` compares answers exactly (½ = 0.5 = 50%, 5 cm = 0.05 m), and `shared/math/validate.ts` verifies every generated question before a student sees it, fixing or dropping wrong ones. The AI grader is only used for worded answers.
- **Progress** — the `topic_progress` table (or the browser in demo mode). A topic is *mastered* at 80% on a quiz.
- Lessons are cached in the browser, so reopening a topic doesn't use AI budget.

## How Lectures work

- **Audio never leaves the browser as a file.** It is decoded (uploads) or captured (live recording,
  via an AudioWorklet) as 16 kHz mono, cut into one-minute WAV pieces (~2.6 MB as base64) and sent to
  the `transcribe` operation, three at a time with retries. Silent minutes are skipped.
- Live recordings are transcribed while you record; progress is saved after every minute.
- PDFs are read in the browser with pdf.js; only scanned pages go to the AI (`imageText`). Slides are stored as text with the lecture.
- `lectureNotes`, `lectureQuiz` and `flashcards` work from the transcript (+ slides); results are saved in
  the `lectures` table, so reopening a lecture costs no AI budget. The tutor's *Ask* tab is grounded in the lecture.
- YouTube: paste the link. `youtubeTranscript` reads the video; it keeps working in the background while you do something else.

## How Video lessons work

- `videoScript` writes 3–14 scenes. Each scene is one visual — title, bullets, equation, steps, graph,
  flow or summary — plus spoken narration. Graph functions are checked by `shared/math/plot.ts`
  (plain math in `x` only, its own small parser) and any scene that can't be drawn falls back to a simpler visual.
- The browser draws scenes with React, KaTeX and SVG, and narrates with natural voices when they are set up,
  otherwise with the device's own voices (free). Without any voice, the lesson plays with timed captions.
- Videos are saved in the `media` table (podcasts share it). "Ask about this moment" sends the
  paused scene and the script to the tutor.

## How Podcasts work

- `podcastScript` writes a two-host conversation (curious host + expert) in chapters, for speech:
  no Markdown or LaTeX (anything left over is stripped by `sanitizePodcast`).
- The player uses natural voices when they are set up, otherwise two of the device's voices (or one voice at two
  pitches). It highlights and follows the current line, and supports chapters, skipping, speed and headphone /
  lock-screen controls (Media Session API). Any line can be played from or asked about.
- Episodes are saved in the `media` table. The script can be downloaded as text, and as MP3 when
  natural voices are set up.

## Natural voices (optional)

Videos and podcasts are narrated by natural voices through `POST /api/tts`. By default these come
from OpenRouter's text-to-speech with the same `OPENROUTER_API_KEY` (ElevenLabs voices that speak
English and Hebrew; see `TTS_MODEL` / `TTS_VOICES`). With `AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION`
set, Azure neural voices are used instead (Ava/Andrew in English, Hila/Avri in Hebrew). Either way: signed-in only, a fixed
list of voices, at most 1,500 characters per request, and a per-student daily character allowance
(`consume_tts`, migration 0005). The browser prefetches the next sentences and keeps audio in Cache
Storage, so replays are free. If the service is missing or a sentence fails, that sentence is read by
the device's voice instead; with no credit or the daily allowance used, device voices are used for the visit.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev:all` | Frontend + API with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm start` | Serve the API and the built app on :3000 |
| `npm run check` | Types, unit tests and build: run it before every commit |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests |
| `npm run test:e2e` | End-to-end tests (run `npx playwright install chromium` once first) |
| `npm run test:db` | Every migration and the access rules, on a local PostgreSQL |
| `npm run android:sync` | Build and copy the web app into `android/` |

## Project layout

```
src/
  app/          router, shell, providers
  features/     one folder per feature (auth, home, settings, …)
  i18n/         en.ts (source of truth) + he.ts, ar.ts, ru.ts — each must match English key for key;
                only the student's language is downloaded
  ui/           shared components
  lib/          supabase client, API helper, utilities
shared/         types and schemas used by both browser and server
                (limits.ts has the constants without the validator, so the first download stays small)
server/         Express app, auth, quotas, AI gateway (named operations)
api/index.ts    Vercel entry
supabase/       SQL migrations
tests/          unit/ and e2e/
```
