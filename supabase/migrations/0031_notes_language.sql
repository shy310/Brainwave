-- BrainWave — the language the AI writes notes in, separate from the app's language.
-- Run after 0030_refund_quota.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
-- Null means the same language as the app.

alter table public.profiles
  add column if not exists notes_language text
  check (notes_language is null or notes_language in ('en', 'he', 'ar', 'ru'));
