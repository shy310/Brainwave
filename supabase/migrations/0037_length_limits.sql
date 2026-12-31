-- BrainWave — the database refuses texts far longer than the app ever makes.
-- Run after 0036_children.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
--
-- The app cuts names, notes and transcripts itself. These limits are for somebody who goes around the app.
-- They are several times what the app can make, so no student meets them. Nothing that is stored is changed or
-- deleted: "not valid" means that rows from before are not looked at, only what is written from now on.
-- The app works the same with and without this file.

-- One list of limits: a table, a name for the rule, and what must be true.
do $$
declare r record;
begin
  for r in select * from (values
    ('profiles', 'profiles_name_length',    'char_length(display_name) <= 200'),
    ('profiles', 'profiles_style_length',   'char_length(tutor_style) <= 4000'),
    -- The size as stored, in bytes: quick to know also for a long lecture. The longest transcript (300,000 letters) stays under 1 MB.
    ('lectures', 'lectures_segments_size',  'pg_column_size(segments) <= 4000000'),
    ('lectures', 'lectures_notes_size',     'pg_column_size(notes) <= 3000000'),
    ('lectures', 'lectures_quiz_size',      'pg_column_size(quiz) <= 3000000'),
    ('lectures', 'lectures_cards_size',     'pg_column_size(flashcards) <= 3000000'),
    ('lectures', 'lectures_highlights_size','pg_column_size(highlights) <= 3000000'),
    ('lectures', 'lectures_map_size',       'pg_column_size(concept_map) <= 1000000'),
    ('lectures', 'lectures_sheet_size',     'pg_column_size(cheat_sheet) <= 1000000'),
    ('lectures', 'lectures_marks_count',    'cardinality(marks) <= 5000'),
    ('media',    'media_script_size',       'pg_column_size(script) <= 3000000'),
    ('media',    'media_origin_size',       'pg_column_size(origin) <= 1000000'),
    ('mistakes', 'mistakes_question_size',  'pg_column_size(question) <= 200000'),
    ('exams',    'exams_prediction_size',   'pg_column_size(prediction) <= 1000000'),
    ('exams',    'exams_learned_size',      'pg_column_size(learned) <= 1000000')
  ) as v(tab, rule, must) loop
    execute format('alter table public.%I drop constraint if exists %I', r.tab, r.rule);
    execute format('alter table public.%I add constraint %I check (%s) not valid', r.tab, r.rule, r.must);
  end loop;
end $$;

-- A very long name from Google or from a sign-up is cut, so that signing up always works. The rest is as in 0001.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), 60))
  on conflict (id) do nothing;
  return new;
end $$;
