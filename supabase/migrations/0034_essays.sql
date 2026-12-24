-- BrainWave — essays a student plans and writes, on every device.
-- Run after 0033_exam_progress.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
-- Without it an essay stays on the device where it was written (the app says so).

create table if not exists public.essays (
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  id         uuid not null,
  data       jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 400000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists essays_recent on public.essays (user_id, updated_at desc);

alter table public.essays enable row level security;

drop policy if exists "essays: own" on public.essays;
create policy "essays: own" on public.essays
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
