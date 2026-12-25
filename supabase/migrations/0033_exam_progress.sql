-- BrainWave — what a student has already gone over for an exam.
-- Run after 0032_ai_reports.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
-- Lecture id → the day it was done ("YYYY-MM-DD"), or "" when the student said "not yet".
-- Without it the ticks in an exam's plan stay on the device where they were made.

alter table public.exams add column if not exists learned jsonb;
