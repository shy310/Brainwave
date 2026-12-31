-- Access checks for the migrations, run by supabase/tests/run.sh as a superuser
-- that switches between three students (A, B, C) and a signed-out visitor.
\set ON_ERROR_STOP 1
set client_min_messages = warning;

create function pg_temp.ok(cond boolean, what text) returns void language plpgsql as $$
begin if not coalesce(cond, false) then raise exception 'CHECK FAILED: %', what; end if; end $$;
-- Run a statement that must be refused.
create function pg_temp.refused(stmt text, what text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then return; end;
  raise exception 'CHECK FAILED (was allowed): %', what;
end $$;
-- The same, and for the right reason.
create function pg_temp.refused_as(stmt text, reason text, what text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then
    if sqlerrm not like reason then raise exception 'CHECK FAILED (refused for another reason: %): %', sqlerrm, what; end if;
    return;
  end;
  raise exception 'CHECK FAILED (was allowed): %', what;
end $$;
create function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', coalesce(id::text, ''), false); end $$;

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'a@test'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'b@test'),
  ('cccccccc-0000-0000-0000-000000000003', 'c@test');
select pg_temp.ok((select count(*) from public.profiles) = 3, 'a profile is created for each new user');

-- ── Lectures and folders ──────────────────────────────────────────────────
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
insert into public.lecture_folders (id, name) values ('f0000000-0000-0000-0000-00000000000a', 'A folder');
insert into public.lectures (id, title, source, segments, notes, folder_id) values
  ('10000000-0000-0000-0000-00000000000a', 'A lecture', 'record', '[{"start":0,"text":"secret transcript"}]',
   '{"title":"t","summary":"s","sections":[],"keyTerms":[],"reminders":[]}', 'f0000000-0000-0000-0000-00000000000a');
insert into public.lectures (title, source) values ('A pdf', 'pdf'), ('A photos', 'image');
insert into public.lectures (title, source, source_url) values ('A video', 'youtube', 'https://www.youtube.com/watch?v=WUvTyaaNkzM'), ('A doc', 'document', null);
select pg_temp.refused($$insert into public.lectures (title, source, source_url) values ('x', 'youtube', 'javascript:alert(1)')$$, 'a link that isn''t https');
select pg_temp.refused($$insert into public.lectures (title, source) values ('x', 'video')$$, 'unknown lecture sources');
select pg_temp.refused($$insert into public.lectures (title, source, user_id) values ('x', 'text', 'bbbbbbbb-0000-0000-0000-000000000002')$$, 'creating a lecture for someone else');

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select pg_temp.ok((select count(*) from public.lectures) = 0, 'B cannot see A''s lectures');
update public.lectures set title = 'hacked';
delete from public.lectures;
insert into public.lectures (id, title, source) values ('20000000-0000-0000-0000-00000000000b', 'B lecture', 'text');
select pg_temp.refused($$update public.lectures set folder_id = 'f0000000-0000-0000-0000-00000000000a' where id = '20000000-0000-0000-0000-00000000000b'$$,
  'B putting a lecture in A''s folder');
select pg_temp.ok((select count(*) from public.lecture_folders) = 0, 'B cannot see A''s folders');
update public.lectures set favorite = true where id = '20000000-0000-0000-0000-00000000000b';
select pg_temp.ok((select favorite from public.lectures where id = '20000000-0000-0000-0000-00000000000b'), 'a student can star their own lecture');
update public.lectures set highlights = '[{"id":"h1","block":"summary","quote":"x","offset":0,"color":"yellow","createdAt":0}]' where id = '20000000-0000-0000-0000-00000000000b';
select pg_temp.ok((select jsonb_array_length(highlights) from public.lectures where id = '20000000-0000-0000-0000-00000000000b') = 1, 'highlights are saved with the lecture');
select pg_temp.refused($$update public.lectures set highlights = '{}' where id = '20000000-0000-0000-0000-00000000000b'$$, 'highlights that are not a list');
update public.lectures set marks = '{12.5, 340}' where id = '20000000-0000-0000-0000-00000000000b';
select pg_temp.ok((select marks from public.lectures where id = '20000000-0000-0000-0000-00000000000b') = '{12.5, 340}'::real[], 'important moments are saved with the lecture');
update public.lectures set favorite = true where id = '10000000-0000-0000-0000-00000000000a';


-- ── Share links ───────────────────────────────────────────────────────────
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select pg_temp.ok((select title from public.lectures where id = '10000000-0000-0000-0000-00000000000a') = 'A lecture', 'B''s update did not touch A''s lecture');
select pg_temp.ok(not (select favorite from public.lectures where id = '10000000-0000-0000-0000-00000000000a'), 'B cannot star A''s lecture');
update public.lectures set share_token = 'Abc_def-ghijklmnopqrstu' where id = '10000000-0000-0000-0000-00000000000a';
select pg_temp.refused($$update public.lectures set share_token = 'short' where id = '10000000-0000-0000-0000-00000000000a'$$, 'short share tokens');
set role anon;
select pg_temp.as_user(null);
select pg_temp.ok((select count(*) from public.shared_lecture('Abc_def-ghijklmnopqrstu')) = 1, 'anyone with the link reads the notes');
select pg_temp.ok((select title from public.shared_lecture('Abc_def-ghijklmnopqrstu')) = 'A lecture', 'the shared title');
select pg_temp.ok((select count(*) from public.shared_lecture('Abc_def-ghijklmnopqrstu-wrong')) = 0, 'a wrong token reads nothing');
select pg_temp.ok((select count(*) from public.shared_lecture('Abc')) = 0, 'a short token reads nothing');
select pg_temp.ok((select count(*) from public.lectures) = 0, 'signed-out visitors cannot read lectures');
select pg_temp.ok(not exists (select 1 from information_schema.routines r join information_schema.parameters p using (specific_name)
  where r.routine_name = 'shared_lecture' and p.parameter_mode = 'OUT' and p.parameter_name in ('segments', 'slides_text', 'user_id')), 'share links never return the transcript, slides or owner');
select pg_temp.refused($$select public.bump_study_day(current_date, 1, 0, 0, 0)$$, 'signed-out visitors recording study time');

-- ── Reviews, study days, schedule ─────────────────────────────────────────
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
insert into public.card_reviews (card_key, lecture_id, due_at, last_at, first_at) values ('10000000:x', '10000000-0000-0000-0000-00000000000a', now(), now(), now());
select public.bump_study_day(current_date, 999, 2, 1, 0);
select public.bump_study_day(current_date, 1, 1, 0, 1);
select pg_temp.ok((select minutes from public.study_days) = 6, 'study minutes add up, and each step is capped');
select pg_temp.ok((select cards from public.study_days) = 3, 'cards add up');
select pg_temp.refused($$insert into public.study_days (user_id, day) values ('aaaaaaaa-0000-0000-0000-000000000001', current_date - 1)$$, 'writing study days directly');
insert into public.class_slots (name, weekday, starts, ends) values ('Calculus', 5, '10:00', '11:30');
select pg_temp.refused($$insert into public.class_slots (name, weekday, starts, ends) values ('x', 7, '10:00', '11:00')$$, 'weekday out of range');
select pg_temp.refused($$insert into public.class_slots (name, weekday, starts, ends) values ('x', 1, '25:00', '11:00')$$, 'invalid time');
insert into public.deadlines (title, due_date, kind, course) values ('Problem set 3', '2026-12-01', 'assignment', 'Calculus');
select pg_temp.refused($$insert into public.deadlines (title, due_date, kind) values ('x', '2026-12-01', 'party')$$, 'unknown deadline kind');
select pg_temp.refused($$insert into public.deadlines (title, due_date) values ('', '2026-12-01')$$, 'deadline needs a title');
update public.profiles set summary_mode = 'exam', study_goal = 'exams', lecture_language = 'he';
select pg_temp.refused($$update public.profiles set study_goal = 'party'$$, 'unknown study goal');
insert into public.grader_tasks (task_id, question, attempts) values ('abc', 'Why is the sky blue?', '[{"at": 1, "answer": "Rayleigh"}]');
select pg_temp.refused($$insert into public.grader_tasks (task_id, question, attempts) values ('x', 'q', '{"not": "a list"}')$$, 'grader attempts must be a list');

insert into public.essays (id, data) values ('e5500000-0000-0000-0000-000000000001', '{"question": "Was it fair?"}');
select pg_temp.refused($$insert into public.essays (id, data) values ('e5500000-0000-0000-0000-000000000002', '["not an essay"]')$$, 'an essay must be an object');

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select pg_temp.ok((select count(*) from public.card_reviews) = 0, 'B cannot see A''s card reviews');
select pg_temp.ok((select count(*) from public.study_days) = 0, 'B cannot see A''s study days');
select pg_temp.ok((select count(*) from public.class_slots) = 0, 'B cannot see A''s schedule');
select pg_temp.ok((select count(*) from public.deadlines) = 0, 'B cannot see A''s deadlines');
select pg_temp.refused($$insert into public.deadlines (title, due_date, user_id) values ('x', '2026-12-01', 'aaaaaaaa-0000-0000-0000-000000000001')$$, 'writing A''s deadlines');
select pg_temp.ok((select count(*) from public.grader_tasks) = 0, 'B cannot see A''s graded answers');
select pg_temp.ok((select count(*) from public.essays) = 0, 'B cannot see A''s essays');
select pg_temp.refused($$insert into public.essays (id, data, user_id) values ('e5500000-0000-0000-0000-000000000003', '{}', 'aaaaaaaa-0000-0000-0000-000000000001')$$, 'writing A''s essays');
insert into public.essays (id, data) values ('e5500000-0000-0000-0000-000000000001', '{"question": "The same id, another student"}');
delete from public.essays;
select pg_temp.refused($$insert into public.grader_tasks (task_id, question, user_id) values ('y', 'q', 'aaaaaaaa-0000-0000-0000-000000000001')$$, 'writing A''s graded answers');
select pg_temp.refused($$insert into public.card_reviews (card_key, lecture_id, due_at, last_at, first_at, user_id) values ('x', '10000000-0000-0000-0000-00000000000a', now(), now(), now(), 'aaaaaaaa-0000-0000-0000-000000000001')$$, 'writing A''s reviews');

-- ── Study groups ──────────────────────────────────────────────────────────
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
create temp table ids as select public.create_study_group('Calculus group', 'Ann') as gid;
grant select on ids to authenticated;
select pg_temp.ok((select count(*) from public.study_groups) = 1, 'the owner sees their group');
select pg_temp.ok((select role from public.group_members) = 'owner', 'the owner is a member');
select pg_temp.ok((select invite_code ~ '^[a-f0-9]{24}$' from public.study_groups), 'invite codes are 24 random hex characters');
create temp table code as select invite_code from public.study_groups;
grant select on code to authenticated;
select pg_temp.refused($$insert into public.study_groups (name, owner_id, invite_code) values ('x', 'aaaaaaaa-0000-0000-0000-000000000001', 'abcdefghij12')$$, 'creating groups without the function');

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select pg_temp.ok((select count(*) from public.study_groups) = 0, 'non-members cannot see a group');
select pg_temp.ok((select name from public.preview_study_group((select invite_code from code))) = 'Calculus group', 'an invite shows the group name');
select pg_temp.ok((select count(*) from public.preview_study_group('000000000000000000000000')) = 0, 'a wrong invite shows nothing');
select pg_temp.refused($$insert into public.group_members (group_id, user_id) select gid, 'bbbbbbbb-0000-0000-0000-000000000002' from ids$$, 'joining without an invite');
select public.join_study_group((select invite_code from code), 'Ben');
select public.join_study_group((select invite_code from code), 'Ben');
select pg_temp.ok((select count(*) from public.group_members) = 2, 'a member sees the members (joining twice is harmless)');
insert into public.group_shares (group_id, sharer_name, title, notes) select gid, 'Ben', 'B notes', '{"summary":"s"}' from ids;
select pg_temp.refused($$insert into public.group_shares (group_id, title, notes, shared_by) select gid, 'fake', '{}', 'aaaaaaaa-0000-0000-0000-000000000001' from ids$$, 'sharing in someone else''s name');
select pg_temp.refused($$insert into public.group_shares (group_id, title) select gid, 'empty' from ids$$, 'an empty share');
delete from public.study_groups;
delete from public.group_members where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
update public.study_groups set name = 'hacked';
select pg_temp.refused($$select public.reset_study_group_invite((select gid from ids))$$, 'a member resetting the invite');

select pg_temp.as_user('cccccccc-0000-0000-0000-000000000003');
select pg_temp.ok((select count(*) from public.group_shares) = 0, 'outsiders cannot read shares');
select pg_temp.ok((select count(*) from public.group_members) = 0, 'outsiders cannot see members');
select pg_temp.refused($$insert into public.group_shares (group_id, title, notes) select gid, 'spam', '{}' from ids$$, 'outsiders sharing into a group');

select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select pg_temp.ok((select name from public.study_groups) = 'Calculus group', 'members could not rename or delete the group');
select pg_temp.ok((select count(*) from public.group_members) = 2, 'members could not remove the owner');
select pg_temp.ok((select count(*) from public.group_shares) = 1, 'the owner sees what members share');
delete from public.group_shares;
select pg_temp.ok((select count(*) from public.group_shares) = 0, 'the owner can remove any share');
delete from public.group_members where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.ok((select count(*) from public.group_members where role = 'owner') = 1, 'the owner cannot leave their own group');
select public.reset_study_group_invite((select gid from ids));
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000003');
select pg_temp.refused($$select public.join_study_group((select invite_code from code), 'Cy')$$, 'an old invite link after a reset');

-- Group challenges: the weekly game board and the question of the day.
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select public.submit_game_score('glide', 120);
select public.submit_game_score('glide', 80);
select public.answer_group_daily((select gid from ids), true);
select public.answer_group_daily((select gid from ids), false);
select pg_temp.ok((select best from public.group_scores where user_id = 'bbbbbbbb-0000-0000-0000-000000000002') = 120, 'the best score of the week is kept');
select pg_temp.ok((select display_name from public.group_scores where user_id = 'bbbbbbbb-0000-0000-0000-000000000002') = 'Ben', 'the board shows the member''s name');
select pg_temp.ok((select correct from public.group_daily where user_id = 'bbbbbbbb-0000-0000-0000-000000000002'), 'only the first answer of the day counts');
select pg_temp.refused($$insert into public.group_scores (group_id, user_id, week, game, best) select gid, 'bbbbbbbb-0000-0000-0000-000000000002', current_date, 'glide', 999999 from ids$$, 'writing scores directly');
select pg_temp.refused($$select public.submit_game_score('glide', -5)$$, 'a negative score');
select pg_temp.refused($$select public.submit_game_score('chess', 5)$$, 'an unknown game');
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select pg_temp.ok((select count(*) from public.group_scores) = 1, 'members see the group board');
select pg_temp.ok((select count(*) from public.group_daily) = 0, 'members cannot read whether another one was right');
select pg_temp.ok((select public.group_daily_today(gid) -> 'answered' -> 0 ->> 'display_name' from ids) = 'Ben', 'members see who answered today');
select pg_temp.ok((select public.group_daily_today(gid) ->> 'right' from ids) is null and (select public.group_daily_today(gid) ->> 'mine' from ids) is null, 'nothing about right or wrong before the own answer');
select pg_temp.ok((select public.group_daily_today(gid)::text not like '%correct%' from ids), 'the list of names says nothing about right or wrong');
select public.answer_group_daily((select gid from ids), false);
select pg_temp.ok((select public.group_daily_today(gid) ->> 'mine' from ids) = 'false', 'the own result comes back');
select pg_temp.ok((select public.group_daily_today(gid) ->> 'right' from ids) is null, 'with two answers the number would name the other one');
reset role;
insert into public.group_daily (group_id, user_id, day, correct, display_name) select gid, 'cccccccc-0000-0000-0000-000000000003', (now() at time zone 'utc')::date, true, 'Cy' from ids;
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select pg_temp.ok((select (public.group_daily_today(gid) ->> 'right')::int from ids) = 2, 'from three answers on the number is told');
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000003');
select pg_temp.ok((select count(*) from public.group_scores) = 0 and (select count(*) from public.group_daily) = 0, 'outsiders cannot see the board');
select pg_temp.refused($$select public.group_daily_today((select gid from ids))$$, 'outsiders asking who answered');
select pg_temp.refused($$select public.answer_group_daily((select gid from ids), true)$$, 'outsiders answering the question of the day');

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
delete from public.group_members where user_id = 'bbbbbbbb-0000-0000-0000-000000000002';
select pg_temp.ok((select count(*) from public.study_groups) = 0, 'after leaving, the group is gone from view');

-- ── Kept lecture recordings (Storage) ──────────────────────────────────────
reset role;
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
insert into storage.objects (bucket_id, name) values ('lecture-audio', 'aaaaaaaa-0000-0000-0000-000000000001/l1.webm');
select pg_temp.ok((select count(*) from storage.objects) = 1, 'a student keeps a recording in their own folder');
update storage.objects set metadata = '{"size": 1}' where name = 'aaaaaaaa-0000-0000-0000-000000000001/l1.webm';
select pg_temp.refused($$insert into storage.objects (bucket_id, name) values ('lecture-audio', 'bbbbbbbb-0000-0000-0000-000000000002/x.webm')$$, 'saving into someone else''s folder');
select pg_temp.refused($$insert into storage.objects (bucket_id, name) values ('lecture-audio', 'x.webm')$$, 'saving outside any folder');
select pg_temp.refused($$update storage.objects set name = 'bbbbbbbb-0000-0000-0000-000000000002/moved.webm'$$, 'moving a recording into someone else''s folder');
insert into storage.objects (bucket_id, name)
  select 'lecture-audio', 'aaaaaaaa-0000-0000-0000-000000000001/n' || i || '.webm' from generate_series(2, 29) i;
select pg_temp.ok(public.may_keep_recording('aaaaaaaa-0000-0000-0000-000000000001/n30.webm'), '29 kept: one more is allowed');
insert into storage.objects (bucket_id, name) values ('lecture-audio', 'aaaaaaaa-0000-0000-0000-000000000001/n30.webm');
select pg_temp.refused($$insert into storage.objects (bucket_id, name) values ('lecture-audio', 'aaaaaaaa-0000-0000-0000-000000000001/n31.webm')$$, 'a 31st kept recording');
select pg_temp.ok(public.may_keep_recording('aaaaaaaa-0000-0000-0000-000000000001/n30.webm'), 'at the limit, an existing recording can still be replaced');
delete from storage.objects where name = 'aaaaaaaa-0000-0000-0000-000000000001/n30.webm';
insert into storage.objects (bucket_id, name) values ('lecture-audio', 'aaaaaaaa-0000-0000-0000-000000000001/n31.webm');
select pg_temp.ok((select count(*) from storage.objects) = 30, 'deleting one makes room for another');

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select pg_temp.ok((select count(*) from storage.objects) = 0, 'other students cannot see someone''s recordings');
delete from storage.objects;
update storage.objects set name = 'bbbbbbbb-0000-0000-0000-000000000002/stolen.webm';
select pg_temp.as_user(null);
reset role;
set role anon;
select pg_temp.ok((select count(*) from storage.objects) = 0, 'signed-out visitors cannot see recordings');
select pg_temp.refused($$insert into storage.objects (bucket_id, name) values ('lecture-audio', 'aaaaaaaa-0000-0000-0000-000000000001/anon.webm')$$, 'signed-out uploads');
reset role;
select pg_temp.ok((select count(*) from storage.objects where name like 'aaaaaaaa-0000-0000-0000-000000000001/%') = 30, 'another student could not delete or move them');
select pg_temp.ok((select not public from storage.buckets where id = 'lecture-audio'), 'the recordings bucket is private');
delete from storage.objects;

-- ── Web push reminders ─────────────────────────────────────────────────────
reset role;
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select public.save_push_subscription('https://push.example/a1', 'key-a', 'auth-a');
select pg_temp.ok((select count(*) from public.push_subscriptions) = 1, 'a student saves their device');
select pg_temp.refused($$insert into public.push_subscriptions (endpoint, user_id, p256dh, auth) values ('https://push.example/x', 'bbbbbbbb-0000-0000-0000-000000000002', 'k', 'a')$$, 'adding a device directly, or for someone else');
select pg_temp.refused($$select public.save_push_subscription('http://insecure.example/a', 'k', 'a')$$, 'a push address that isn''t https');
insert into public.reminder_settings (timezone, study_enabled, study_time) values ('Asia/Jerusalem', true, '19:00');
select pg_temp.refused($$update public.reminder_settings set timezone = 'Mars/Olympus'$$, 'an unknown time zone');
select pg_temp.ok((select count(*) from public.push_config) = 0, 'students cannot read the push keys');
select pg_temp.ok((select count(*) from public.push_sent) = 0, 'students cannot read what was sent');
select pg_temp.refused($$select * from public.claim_due_reminders()$$, 'students claiming reminders');
select pg_temp.refused($$select public.schedule_push_ticks('https://evil.example/api/push/tick')$$, 'students changing the minute job');
insert into public.class_slots (name, weekday, starts, ends, remind_minutes) values ('Calculus', 1, '10:00', '11:30', 15);

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select public.save_push_subscription('https://push.example/a1', 'key-b', 'auth-b');
select pg_temp.ok((select count(*) from public.push_subscriptions) = 1 and (select p256dh from public.push_subscriptions) = 'key-b', 'a shared device moves to the student now signed in');
select pg_temp.ok((select count(*) from public.reminder_settings) = 0, 'others'' reminder settings are hidden');
delete from public.push_subscriptions;
select public.save_push_subscription('https://push.example/b1', 'key-b', 'auth-b');

select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select pg_temp.ok((select count(*) from public.push_subscriptions) = 0, 'the first student no longer gets pushes on that device');
select public.save_push_subscription('https://push.example/a2', 'key-a', 'auth-a');

reset role;
select pg_temp.ok((select length(cron_secret) >= 60 from public.push_config), 'a long secret is made for the minute job');
-- Monday 23 Nov 2026, 19:04 in Jerusalem (UTC+2): the study reminder is due once.
select pg_temp.ok((select count(*) from public.claim_due_reminders('2026-11-23 17:04:00+00') where kind = 'study') = 1, 'the study reminder is due at its time');
select pg_temp.ok((select count(*) from public.claim_due_reminders('2026-11-23 17:05:00+00') where kind = 'study') = 0, 'and is sent only once');
select pg_temp.ok((select count(*) from public.claim_due_reminders('2026-11-23 16:50:00+00') where kind = 'study') = 0, 'not before its time');
-- Monday class at 10:00 with a 15-minute reminder: due at 09:45 Jerusalem = 07:45 UTC.
select pg_temp.ok((select class_name from public.claim_due_reminders('2026-11-23 07:46:00+00') where kind = 'class') = 'Calculus', 'the class reminder is due before class');
select pg_temp.ok((select count(*) from public.claim_due_reminders('2026-11-30 07:30:00+00')) = 0, 'not 15 minutes too early the next week');
select pg_temp.ok((select subscriptions -> 0 ->> 'endpoint' from public.claim_due_reminders('2026-11-30 07:47:00+00') where kind = 'class') = 'https://push.example/a2', 'it goes to the student''s own devices');
-- Studied already today: no study reminder.
insert into public.study_days (user_id, day, minutes) values ('aaaaaaaa-0000-0000-0000-000000000001', '2026-11-24', 12);
select pg_temp.ok((select count(*) from public.claim_due_reminders('2026-11-24 17:02:00+00') where kind = 'study') = 0, 'no study reminder after studying that day');
-- Late at night in Jerusalem the date is already tomorrow.
update public.reminder_settings set study_time = '00:30';
-- (A date far from today: the steps above record study activity for the real current date.)
select pg_temp.ok((select count(*) from public.claim_due_reminders('2031-01-15 22:35:00+00') where kind = 'study') = 1, 'the local date counts, not UTC');
delete from public.push_sent;

-- ── Arabic and Russian ────────────────────────────────────────────────────
reset role;
set role authenticated;
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
update public.profiles set locale = 'ar', lecture_language = 'ru' where id = 'bbbbbbbb-0000-0000-0000-000000000002';
select pg_temp.ok((select locale || lecture_language from public.profiles where id = 'bbbbbbbb-0000-0000-0000-000000000002') = 'arru', 'a student can choose Arabic or Russian');
select pg_temp.refused($$update public.profiles set locale = 'fr' where id = 'bbbbbbbb-0000-0000-0000-000000000002'$$, 'an unsupported app language');
insert into public.lectures (title, source, language) values ('Лекция', 'text', 'ru');
select pg_temp.refused($$insert into public.lectures (title, source, language) values ('x', 'text', 'xx')$$, 'an unsupported lecture language');
delete from public.lectures where title = 'Лекция';
reset role;

-- ── Exams ─────────────────────────────────────────────────────────────────
reset role;
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
insert into public.exams (title, exam_date, lecture_ids) values ('Calculus final', '2026-12-10', array['10000000-0000-0000-0000-00000000000a']::uuid[]);
select pg_temp.ok((select count(*) from public.exams) = 1, 'a student can add an exam');
select pg_temp.refused($$insert into public.exams (title, exam_date, user_id) values ('x', '2026-12-10', 'bbbbbbbb-0000-0000-0000-000000000002')$$, 'adding an exam for someone else');
select pg_temp.refused($$update public.exams set best_score = 120$$, 'a score above 100');
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select pg_temp.ok((select count(*) from public.exams) = 0, 'B cannot see A''s exams');
update public.exams set title = 'hacked';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select pg_temp.ok((select title from public.exams) = 'Calculus final', 'B could not change A''s exam');
reset role;

-- ── Weak spots ────────────────────────────────────────────────────────────
reset role;
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
insert into public.mistakes (key, lecture_id, question) values ('q1', '10000000-0000-0000-0000-00000000000a', '{"prompt":"x"}');
select pg_temp.ok((select count(*) from public.mistakes) = 1, 'a student can keep a missed question');
select pg_temp.refused($$insert into public.mistakes (key, question, user_id) values ('q2', '{}', 'bbbbbbbb-0000-0000-0000-000000000002')$$, 'saving a mistake for someone else');
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select pg_temp.ok((select count(*) from public.mistakes) = 0, 'B cannot see A''s mistakes');
reset role;

-- ── Reports about AI answers ──────────────────────────────────────────────
reset role;
insert into public.ai_reports (user_id, kind, reason, text) values ('aaaaaaaa-0000-0000-0000-000000000001', 'tutor', 'wrong', '2 + 2 = 5');
select pg_temp.refused($$insert into public.ai_reports (user_id, kind, reason, text) values ('aaaaaaaa-0000-0000-0000-000000000001', 'tutor', 'boring', 'x')$$, 'an unknown reason');
set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select pg_temp.ok((select count(*) from public.ai_reports) = 0, 'students cannot read reports');
select pg_temp.refused($$insert into public.ai_reports (user_id, kind, reason, text) values ('aaaaaaaa-0000-0000-0000-000000000001', 'tutor', 'wrong', 'x')$$, 'writing a report past the server');
reset role;

-- ── Children under 13 ─────────────────────────────────────────────────────
reset role;
insert into auth.users (id, email, raw_user_meta_data) values
  ('dddddddd-0000-0000-0000-000000000004', 'dana@test', '{"full_name":"Dana Full Name"}'), ('eeeeeeee-0000-0000-0000-000000000005', 'old@test', '{}'), ('ffffffff-0000-0000-0000-000000000006', 'late@test', '{}');
-- Nobody has said their age yet: the app asks, and everything goes on as before.
set role authenticated;
select pg_temp.as_user('dddddddd-0000-0000-0000-000000000004');
select pg_temp.ok(public.my_age() = '{"asked":false,"child":false,"open":true}', 'an age nobody gave');
update public.profiles set display_name = 'Dana', onboarded = true where id = auth.uid();
insert into public.lectures (id, title, source, share_token) values ('40000000-0000-0000-0000-00000000000d', 'Dana lecture', 'text', 'Dana_def-ghijklmnopqrst');
select public.create_study_group('Dana group', 'Dana');
select public.create_study_group('Dana alone', 'Dana');
select set_config('test.code', (select invite_code from public.study_groups where name = 'Dana group'), false);
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select public.join_study_group(current_setting('test.code'), 'B');
select pg_temp.refused_as($$select public.tell_age(auth.uid(), null, null, null)$$, '%permission denied for function%', 'a student telling the database their age past the server');
select pg_temp.refused_as($$select public.is_child_account('dddddddd-0000-0000-0000-000000000004')$$, '%permission denied for function%', 'asking whether somebody else is a child');
select pg_temp.refused_as($$select public.parent_link('hash1', true)$$, '%permission denied for function%', 'a student approving past the server');
select pg_temp.refused_as($$select public.first_parent_mail(auth.uid(), 'h')$$, '%permission denied for function%', 'a student sending a mail past the server');
select pg_temp.refused_as($$select public.renew_parent_link(auth.uid(), 'h')$$, '%permission denied for function%', 'a student making a link past the server');
select pg_temp.refused_as($$select public.children_to_delete()$$, '%permission denied for function%', 'a student reading who is to be deleted');
select pg_temp.refused_as($$select public.delete_account_soon('dana@test')$$, '%permission denied for function%', 'a student deleting somebody else');
select pg_temp.ok((select count(*) from public.account_ages) = 0, 'nobody can read the ages');
select pg_temp.refused_as($$insert into public.account_ages (user_id, child) values (auth.uid(), false)$$, '%row-level security%', 'a student writing an age');

-- Dana is ten. Her account is locked, and what others could see is taken back.
set role service_role;
select pg_temp.ok(public.tell_age('dddddddd-0000-0000-0000-000000000004', current_date + 1000, 'Mum@Test.com', 'hash1') = 'mail', 'a child: the parent gets a mail');
select pg_temp.ok(public.tell_age('dddddddd-0000-0000-0000-000000000004', null, null, null) = 'kept', 'a child can''t say later that they are older');
select pg_temp.ok(public.tell_age('dddddddd-0000-0000-0000-000000000004', null, 'dad@test.com', 'hash2') = 'slow', 'not one mail after another');
select pg_temp.ok(public.tell_age('eeeeeeee-0000-0000-0000-000000000005', null, null, null) = 'grown', '13 or older');
select pg_temp.ok(public.tell_age('eeeeeeee-0000-0000-0000-000000000005', current_date + 1000, 'x@test.com', 'hash9') = 'kept', 'an age is told once');
reset role;
select pg_temp.ok((select turns_13_on is null and parent_email is null from public.account_ages where user_id = 'eeeeeeee-0000-0000-0000-000000000005'), 'no date is kept of somebody of 13 or older');
select pg_temp.ok((select share_token is null from public.lectures where title = 'Dana lecture'), 'a child''s share link stops, the lecture stays');
select pg_temp.ok((select owner_id from public.study_groups where name = 'Dana group') = 'bbbbbbbb-0000-0000-0000-000000000002', 'the group goes on with another member');
select pg_temp.ok((select role from public.group_members m join public.study_groups g on g.id = m.group_id where g.name = 'Dana group') = 'owner', 'who is its owner, and the child is out');
select pg_temp.ok(not exists (select 1 from public.study_groups where name = 'Dana alone'), 'a group without anybody else ends');

set role authenticated;
select pg_temp.as_user('dddddddd-0000-0000-0000-000000000004');
select pg_temp.ok((public.my_age() ->> 'open') = 'false' and (public.my_age() ->> 'parent') = 'mum@test.com' and public.my_age() ? 'until', 'the child sees what it waits for');
select pg_temp.ok((select count(*) from public.lectures) = 0, 'a waiting account reads nothing');
select pg_temp.refused_as($$insert into public.lectures (title, source) values ('x', 'text')$$, '%row-level security%', 'a waiting account adding a lecture');
select pg_temp.refused_as($$insert into public.deadlines (title, due_date) values ('x', current_date)$$, '%row-level security%', 'a waiting account adding a deadline');
select pg_temp.refused_as($$select public.bump_study_day(current_date, 1, 1, 1, 1)$$, '%waits for a parent%', 'a waiting account saving a study day through the function');
select pg_temp.refused_as($$select public.save_push_subscription('https://push.example/d', 'p', 'a')$$, '%waits for a parent%', 'a waiting account turning on reminders');
select pg_temp.refused_as($$insert into storage.objects (bucket_id, name) values ('lecture-audio', auth.uid()::text || '/40000000-0000-0000-0000-00000000000d.webm')$$, '%row-level security%', 'a waiting account keeping a recording');
update public.profiles set display_name = 'Other' where id = auth.uid();
reset role;
select pg_temp.ok((select display_name from public.profiles where id = 'dddddddd-0000-0000-0000-000000000004') = 'Dana', 'a waiting account can''t change its profile');

-- Looking doesn't approve; approving does, once.
set role service_role;
select pg_temp.ok(public.parent_link('wrong') is null, 'a made-up link');
select pg_temp.ok((public.parent_link('hash1') ->> 'approved_at') is null and (public.parent_link('hash1') ->> 'account') = 'dana@test', 'looking at the link approves nothing');
select pg_temp.refused_as($$select public.parent_link('hash1', true)$$, '%needs a new link%', 'a yes without another link for the used one');
select pg_temp.ok((public.parent_link('hash1', true, 'hash1b') ->> 'new') = 'true', 'the parent says yes');
select pg_temp.ok(public.parent_link('hash1') is null and public.parent_link('hash1', true, 'hash1c') is null, 'the link in the email works once');
select pg_temp.ok((public.parent_link('hash1b', true, 'hash1c') ->> 'new') = 'false' and (public.parent_link('hash1b') ->> 'account') = 'dana@test', 'the new one shows the data, and says no second yes');
reset role;
select pg_temp.ok((select status = 'active' and link_until > now() + interval '6 days' and link_until <= now() + interval '7 days' from public.account_ages where user_id = 'dddddddd-0000-0000-0000-000000000004'), 'active, with a link for seven days');
update public.account_ages set link_until = now() where user_id = 'dddddddd-0000-0000-0000-000000000004';
set role service_role;
select pg_temp.ok(public.parent_link('hash1b') is null, 'a link that is too old');
select public.renew_parent_link('dddddddd-0000-0000-0000-000000000004', 'hash1d');
select pg_temp.ok(public.parent_link('hash1d') is not null, 'a new link when the parent asks');
select pg_temp.ok(public.tell_age('dddddddd-0000-0000-0000-000000000004', null, 'dad@test.com', 'hash2') = 'kept', 'after that the child can''t change the parent');
select pg_temp.ok((select count(*) from public.children_to_delete()) = 0, 'an approved child is not deleted');

set role authenticated;
select pg_temp.ok(public.my_age() = '{"asked":true,"child":true,"open":true}', 'an approved child');
select pg_temp.ok((select count(*) from public.lectures) = 1, 'an approved child has their lectures back');
insert into public.lectures (title, source) values ('More', 'text');
select pg_temp.refused_as($$update public.lectures set share_token = 'Dana_def-ghijklmnopqrst'$$, '%not for accounts of children%', 'a child making a share link');
select pg_temp.refused_as($$insert into public.lectures (title, source, share_token) values ('x', 'text', 'Dana_def-ghijklmnopqrst')$$, '%not for accounts of children%', 'a child adding a lecture with a share link');
select pg_temp.refused_as($$select public.create_study_group('x', 'Dana')$$, '%not for accounts of children%', 'a child making a group');
select pg_temp.refused_as($$select public.join_study_group(current_setting('test.code'), 'Dana')$$, '%not for accounts of children%', 'a child joining a group');
update public.profiles set display_name = 'Super Dana', grade = '5' where id = auth.uid();
select pg_temp.ok((select display_name = 'Dana' and grade = '5' from public.profiles where id = auth.uid()), 'a child''s name stays, the rest of the settings change');
-- Others are as free as before.
select pg_temp.as_user('eeeeeeee-0000-0000-0000-000000000005');
select public.join_study_group(current_setting('test.code'), 'Old');
update public.profiles set display_name = 'New name', onboarded = true where id = auth.uid();
update public.profiles set display_name = 'Newer name' where id = auth.uid();
select pg_temp.ok((select display_name from public.profiles where id = auth.uid()) = 'Newer name', 'from 13 on a name can change');
reset role;
-- By hand, for a parent who writes to us.
select pg_temp.as_user(null);
update public.profiles set display_name = 'D.' where id = 'dddddddd-0000-0000-0000-000000000004';
select pg_temp.ok((select display_name from public.profiles where id = 'dddddddd-0000-0000-0000-000000000004') = 'D.', 'we can change a child''s name when a parent asks');

-- The age comes along with a new account.
insert into auth.users (id, email, raw_user_meta_data) values
  ('dddddddd-0000-0000-0000-000000000011', 'new-child@test', jsonb_build_object('turns_13_on', current_date + 500, 'parent_email', 'Pa@Test.com')),
  ('dddddddd-0000-0000-0000-000000000012', 'new-grown@test', '{"grown":true}'),
  ('dddddddd-0000-0000-0000-000000000013', 'odd@test', '{"turns_13_on":"rubbish","parent_email":"x"}'),
  ('dddddddd-0000-0000-0000-000000000014', 'no-parent@test', jsonb_build_object('turns_13_on', current_date + 500, 'grown', true));
select pg_temp.ok((select child and approved_at is null and parent_email = 'pa@test.com' and mailed_at is null from public.account_ages where user_id = 'dddddddd-0000-0000-0000-000000000011'), 'a child who signs up waits from the first moment');
select pg_temp.ok((select raw_user_meta_data = '{}' from auth.users where id = 'dddddddd-0000-0000-0000-000000000011'), 'and the parent''s address is kept in one place only');
select pg_temp.ok((select not child from public.account_ages where user_id = 'dddddddd-0000-0000-0000-000000000012'), 'who is 13 or older is not asked again');
select pg_temp.ok((select count(*) from auth.users where email in ('odd@test', 'no-parent@test')) = 2 and not exists (select 1 from public.account_ages where user_id in ('dddddddd-0000-0000-0000-000000000013', 'dddddddd-0000-0000-0000-000000000014')), 'an odd answer doesn''t stop signing up, and is asked again');
set role authenticated;
select pg_temp.as_user('dddddddd-0000-0000-0000-000000000011');
select pg_temp.ok((public.my_age() ->> 'mailed') = 'false', 'the parent has no mail yet');
set role service_role;
select pg_temp.ok((public.first_parent_mail('dddddddd-0000-0000-0000-000000000011', 'hash5') ->> 'parent') = 'pa@test.com', 'the first mail goes right after signing up');
select pg_temp.ok(public.first_parent_mail('dddddddd-0000-0000-0000-000000000011', 'hash6') is null, 'only once');
select pg_temp.ok(public.first_parent_mail('dddddddd-0000-0000-0000-000000000012', 'hash6') is null and public.first_parent_mail(gen_random_uuid(), 'hash6') is null, 'and only for a child');
select pg_temp.ok(public.tell_age('dddddddd-0000-0000-0000-000000000011', null, 'pa@test.com', 'hash4') = 'slow', 'the next one a minute later');
select public.parent_mail_failed('dddddddd-0000-0000-0000-000000000011');
select pg_temp.ok(public.tell_age('dddddddd-0000-0000-0000-000000000011', null, 'pa@test.com', 'hash4') = 'mail', 'after a mail that failed at once');
select public.parent_mail_failed('dddddddd-0000-0000-0000-000000000011');
select pg_temp.ok(public.tell_age('dddddddd-0000-0000-0000-000000000011', null, 'pa@test.com', 'hash4') = 'mail', 'after a mail that failed the next one doesn''t have to wait');
reset role;
-- By hand: gone with the next run.
select pg_temp.ok(public.delete_account_soon('nobody@test') = 'no such account', 'deleting an account that isn''t there');
select public.delete_account_soon('New-Grown@test');
set role service_role;
select pg_temp.ok((select array_agg(x) from public.children_to_delete() x) = array['dddddddd-0000-0000-0000-000000000012'::uuid], 'only that account goes');
reset role;
delete from auth.users where id::text like 'dddddddd-0000-0000-0000-00000000001_';

-- Seven days without a yes.
set role service_role;
select public.tell_age('ffffffff-0000-0000-0000-000000000006', current_date + 10, 'mum@test.com', 'hash3');
select pg_temp.ok((select count(*) from public.children_to_delete()) = 0, 'not before the seven days are over');
select pg_temp.ok((select count(*) from public.parents_children('MUM@test.com')) = 0, 'a new link not right after the first mail');
reset role;
update public.account_ages set mailed_at = now() - interval '1 hour';
set role service_role;
select pg_temp.ok((select count(*) from public.parents_children('MUM@test.com')) = 2, 'a parent gets a new link for each child');
select pg_temp.ok((select count(*) from public.parents_children('MUM@test.com')) = 0, 'and not again at once');
reset role;
update public.account_ages set waits_until = now() - interval '1 minute' where user_id = 'ffffffff-0000-0000-0000-000000000006';
set role service_role;
select pg_temp.ok(public.parent_link('hash3', true) is null, 'a yes after seven days comes too late');
select pg_temp.ok((select array_agg(x) from public.children_to_delete() x) = array['ffffffff-0000-0000-0000-000000000006'::uuid], 'then the account is to be deleted, and only that one');
-- The thirteenth birthday.
reset role;
update public.account_ages set turns_13_on = current_date where child;
set role authenticated;
select pg_temp.as_user('dddddddd-0000-0000-0000-000000000004');
select pg_temp.ok(public.my_age() = '{"asked":true,"child":false,"open":true}', 'thirteen today');
select public.join_study_group(current_setting('test.code'), 'Dana');
set role service_role;
select pg_temp.ok(public.parent_link('hash1d') is null, 'the parent''s link ends');
select pg_temp.ok((select count(*) from public.children_to_delete()) = 0, 'and nobody is deleted who is 13 by now');
reset role;
select pg_temp.ok((select count(*) from public.account_ages where parent_email is not null or turns_13_on is not null) = 0, 'the parent''s address and the date are gone');
delete from auth.users where id in ('dddddddd-0000-0000-0000-000000000004', 'eeeeeeee-0000-0000-0000-000000000005', 'ffffffff-0000-0000-0000-000000000006');
select pg_temp.ok((select count(*) from public.account_ages) = 0, 'deleted account: age gone');
delete from public.study_groups where name = 'Dana group';

-- ── Texts far longer than the app makes ─────────────────────────────────────
reset role;
create function pg_temp.too_long(q text, rule text) returns void language plpgsql as $$
declare c text;
begin
  begin execute q; exception when check_violation then get stacked diagnostics c = constraint_name; end;
  if c is distinct from rule then raise exception 'FAILED: % should stop this, but got %', rule, coalesce(c, 'no refusal'); end if;
end $$;
insert into auth.users (id, email, raw_user_meta_data) values ('abababab-0000-0000-0000-000000000009', 'long@x.test', jsonb_build_object('full_name', repeat('Name ', 5000)));
select pg_temp.ok((select char_length(display_name) from public.profiles where id = 'abababab-0000-0000-0000-000000000009') = 60, 'a very long name at sign-up is cut, and the account is made');
set role authenticated;
select pg_temp.as_user('abababab-0000-0000-0000-000000000009');
select pg_temp.too_long($q$update public.profiles set display_name = repeat('a', 5000) where id = auth.uid()$q$, 'profiles_name_length');
select pg_temp.too_long($q$update public.profiles set tutor_style = repeat('a', 5000) where id = auth.uid()$q$, 'profiles_style_length');
-- The longest lecture the app can make, in Hebrew, with notes and marks, still fits and can be changed.
insert into public.lectures (id, user_id, title, source, segments, notes, marks) values ('abababab-0000-0000-0000-0000000000aa', auth.uid(), 'Long', 'text',
  (select jsonb_agg(jsonb_build_object('start', i, 'text', repeat('שלום ', 60))) from generate_series(1, 1000) i), jsonb_build_object('summary', repeat('סיכום ', 20000)), array_fill(1.5::real, array[200]));
update public.lectures set title = 'Longer' where id = 'abababab-0000-0000-0000-0000000000aa';
select pg_temp.too_long($q$update public.lectures set segments = jsonb_build_array(jsonb_build_object('start', 0, 'text', repeat('a', 5000000))) where user_id = auth.uid()$q$, 'lectures_segments_size');
select pg_temp.too_long($q$update public.lectures set notes = jsonb_build_object('summary', repeat('a', 5000000)) where user_id = auth.uid()$q$, 'lectures_notes_size');
select pg_temp.too_long($q$insert into public.lectures (user_id, title, source, flashcards) values (auth.uid(), 'x', 'text', jsonb_build_object('cards', repeat('a', 5000000)))$q$, 'lectures_cards_size');
select pg_temp.ok((select title from public.lectures where user_id = auth.uid()) = 'Longer', 'a refused text changes nothing');
reset role;
delete from auth.users where id = 'abababab-0000-0000-0000-000000000009';

-- ── Deleting an account removes everything ────────────────────────────────
reset role;
delete from auth.users where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.ok((select count(*) from public.lectures where user_id = 'aaaaaaaa-0000-0000-0000-000000000001') = 0, 'deleted account: lectures gone');
select pg_temp.ok((select count(*) from public.lecture_folders) = 0, 'deleted account: folders gone');
select pg_temp.ok((select count(*) from public.card_reviews) = 0, 'deleted account: reviews gone');
select pg_temp.ok((select count(*) from public.deadlines) = 0, 'deleted account: deadlines gone');
select pg_temp.ok((select count(*) from public.study_days) = 0, 'deleted account: study days gone');
select pg_temp.ok((select count(*) from public.class_slots) = 0, 'deleted account: schedule gone');
select pg_temp.ok((select count(*) from public.grader_tasks) = 0, 'deleted account: graded answers gone');
select pg_temp.ok((select count(*) from public.essays) = 0, 'deleted account: essays gone');
select pg_temp.ok((select count(*) from public.push_subscriptions where user_id = 'aaaaaaaa-0000-0000-0000-000000000001') = 0, 'deleted account: push devices gone');
select pg_temp.ok((select count(*) from public.reminder_settings) = 0, 'deleted account: reminder settings gone');
select pg_temp.ok((select count(*) from public.mistakes) = 0, 'deleted account: mistakes gone');
select pg_temp.ok((select count(*) from public.exams) = 0, 'deleted account: exams gone');
select pg_temp.ok((select count(*) from public.ai_reports) = 0, 'deleted account: reports gone');
select pg_temp.ok((select count(*) from public.study_groups) = 0, 'deleted account: owned groups gone');
select pg_temp.ok((select count(*) from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001') = 0, 'deleted account: profile gone');
select pg_temp.ok((select count(*) from public.lectures) = 1, 'other students keep their lectures');
