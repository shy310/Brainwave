-- BrainWave — reports from students about something the AI made (wrong, harmful, unclear).
-- Run after 0031_notes_language.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
-- Only the server writes here, and only you can read it: Supabase → Table Editor → ai_reports.
-- Without this table, reports go to the server log on Vercel instead (search for "AI report").

create table if not exists public.ai_reports (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('tutor', 'notes', 'question', 'lesson', 'video', 'podcast', 'group')),
  reason     text not null check (reason in ('wrong', 'harmful', 'unclear', 'other')),
  note       text not null default '' check (char_length(note) <= 1000),
  text       text not null check (char_length(text) between 1 and 4000),
  locale     text not null default 'en' check (char_length(locale) <= 5),
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists ai_reports_open on public.ai_reports (handled, created_at desc);
create index if not exists ai_reports_by_user on public.ai_reports (user_id);

-- No policies on purpose: students can't read or write this table directly.
alter table public.ai_reports enable row level security;
revoke all on public.ai_reports from anon, authenticated;
