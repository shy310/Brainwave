-- BrainWave — children under 13 need a parent's approval.
-- Run after 0035_daily_privacy.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
-- Run it before the new version of the app goes live. Afterwards run once:
--   select public.schedule_children_tidy('https://<your-site>/api/children/tidy');
--
-- Everybody is asked for their date of birth once. From 13 on, only "13 or older" is kept, not the date.
-- For a child we keep the day they turn 13 and the parent's address. Until the parent says yes the account
-- is locked here, not only in the app; after 7 days without a yes the server deletes it.

create table if not exists public.account_ages (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  child        boolean not null,
  turns_13_on  date,
  parent_email text check (char_length(parent_email) <= 254),
  -- Only a hash of the secret in the parent's link, so nobody who reads this table can use it.
  link_hash    text unique,
  -- A link works for seven days at most. The one that asks for approval works once: the yes puts another one in its place.
  link_until   timestamptz,
  waits_until  timestamptz,
  approved_at  timestamptz,
  status       text not null generated always as (case when child and approved_at is null then 'pending_parent_approval' else 'active' end) stored,
  mails        integer not null default 0,
  mailed_at    timestamptz,
  created_at   timestamptz not null default now(),
  check (not child or (turns_13_on is not null and parent_email is not null)),
  check (child or (turns_13_on is null and parent_email is null and link_hash is null and link_until is null and waits_until is null))
);
create index if not exists account_ages_waiting on public.account_ages (waits_until) where waits_until is not null;
create index if not exists account_ages_parent on public.account_ages (parent_email) where parent_email is not null;
-- Only the server (service role) and the functions below read or write it.
alter table public.account_ages enable row level security;
revoke all on public.account_ages from anon, authenticated;
grant select, insert, update, delete on public.account_ages to service_role;

-- ── Who is what ───────────────────────────────────────────────────────────
create or replace function public.is_child_account(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.account_ages where user_id = p_user and child and turns_13_on > current_date);
$$;
create or replace function public.is_waiting_account(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.account_ages where user_id = p_user and child and turns_13_on > current_date and approved_at is null);
$$;
-- Both tell something about somebody else, so no student may call them.
revoke all on function public.is_child_account(uuid), public.is_waiting_account(uuid) from public, anon, authenticated;
grant execute on function public.is_child_account(uuid), public.is_waiting_account(uuid) to service_role;

create or replace function public.account_open() returns boolean
language sql stable security definer set search_path = public as $$ select not public.is_waiting_account(auth.uid()); $$;

create or replace function public.my_age() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case
       when not a.child or a.turns_13_on <= current_date then jsonb_build_object('asked', true, 'child', false, 'open', true)
       when a.approved_at is not null then jsonb_build_object('asked', true, 'child', true, 'open', true)
       else jsonb_build_object('asked', true, 'child', true, 'open', false, 'parent', a.parent_email, 'until', a.waits_until, 'mailed', a.mailed_at is not null) end
     from public.account_ages a where a.user_id = auth.uid()),
    jsonb_build_object('asked', false, 'child', false, 'open', true));
$$;
revoke all on function public.account_open(), public.my_age() from public, anon;
grant execute on function public.account_open(), public.my_age() to authenticated;

-- ── The lock: a waiting account reads and writes nothing ──────────────────
do $$ declare t text; begin
  foreach t in array array['topic_progress', 'lectures', 'media', 'lecture_folders', 'card_reviews', 'study_days', 'class_slots', 'grader_tasks',
    'push_subscriptions', 'reminder_settings', 'exams', 'mistakes', 'deadlines', 'essays', 'study_groups', 'group_members', 'group_shares', 'group_scores', 'group_daily'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists "waits for a parent" on public.%I', t);
    execute format('create policy "waits for a parent" on public.%I as restrictive for all to authenticated using ((select public.account_open())) with check ((select public.account_open()))', t);
  end loop;
end $$;
-- The profile can be read (the app needs to know there is one), not filled in.
drop policy if exists "waits for a parent: insert" on public.profiles;
create policy "waits for a parent: insert" on public.profiles as restrictive for insert to authenticated with check ((select public.account_open()));
drop policy if exists "waits for a parent: update" on public.profiles;
create policy "waits for a parent: update" on public.profiles as restrictive for update to authenticated using ((select public.account_open()));
drop policy if exists "waits for a parent" on storage.objects;
create policy "waits for a parent" on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'lecture-audio' or (select public.account_open())) with check (bucket_id <> 'lecture-audio' or (select public.account_open()));

-- ── What a child's account can't do, even with a parent's yes ─────────────
-- Triggers, because the functions that make and join groups go around the policies above.
create or replace function public.not_for_children() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_child_account((to_jsonb(new) ->> tg_argv[0])::uuid) then raise exception 'not for accounts of children under 13' using errcode = '42501'; end if;
  return new;
end $$;
create or replace function public.not_while_waiting() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_waiting_account(new.user_id) then raise exception 'this account waits for a parent' using errcode = '42501'; end if;
  return new;
end $$;
-- A share link makes a lecture readable for anybody.
create or replace function public.no_link_for_children() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.share_token is not null and public.is_child_account(new.user_id) then raise exception 'not for accounts of children under 13' using errcode = '42501'; end if;
  return new;
end $$;
-- The name is chosen once. A change is left out quietly: an older tab sends the name along with other settings.
-- Only for the student's own requests, so a parent who writes to us can still have it changed.
create or replace function public.child_keeps_name() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = new.id and old.onboarded and new.display_name is distinct from old.display_name and public.is_child_account(new.id) then new.display_name := old.display_name; end if;
  return new;
end $$;
revoke all on function public.not_for_children(), public.not_while_waiting(), public.no_link_for_children(), public.child_keeps_name() from public, anon, authenticated;

drop trigger if exists not_for_children on public.study_groups;
create trigger not_for_children before insert or update of owner_id on public.study_groups for each row execute function public.not_for_children('owner_id');
drop trigger if exists not_for_children on public.group_members;
create trigger not_for_children before insert on public.group_members for each row execute function public.not_for_children('user_id');
drop trigger if exists not_for_children on public.group_shares;
create trigger not_for_children before insert on public.group_shares for each row execute function public.not_for_children('shared_by');
drop trigger if exists not_for_children on public.group_scores;
create trigger not_for_children before insert or update on public.group_scores for each row execute function public.not_for_children('user_id');
drop trigger if exists not_for_children on public.group_daily;
create trigger not_for_children before insert or update on public.group_daily for each row execute function public.not_for_children('user_id');
drop trigger if exists not_while_waiting on public.study_days;
create trigger not_while_waiting before insert or update on public.study_days for each row execute function public.not_while_waiting();
drop trigger if exists not_while_waiting on public.push_subscriptions;
create trigger not_while_waiting before insert or update on public.push_subscriptions for each row execute function public.not_while_waiting();
drop trigger if exists no_link_for_children on public.lectures;
create trigger no_link_for_children before insert or update of share_token, user_id on public.lectures for each row execute function public.no_link_for_children();
drop trigger if exists child_keeps_name on public.profiles;
create trigger child_keeps_name before update of display_name on public.profiles for each row execute function public.child_keeps_name();

-- ── What only the server does ─────────────────────────────────────────────
-- Take back everything of a child that others can see. The lectures themselves stay.
create or replace function public.make_private(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
declare g record; v_next uuid;
begin
  update public.lectures set share_token = null where user_id = p_user and share_token is not null;
  delete from public.group_shares where shared_by = p_user;
  delete from public.group_scores where user_id = p_user;
  delete from public.group_daily where user_id = p_user;
  -- A group of theirs goes on with the member who is in it longest; without other members it ends.
  for g in select id from public.study_groups where owner_id = p_user loop
    select user_id into v_next from public.group_members where group_id = g.id and user_id <> p_user and not public.is_child_account(user_id) order by joined_at limit 1;
    if v_next is null then delete from public.study_groups where id = g.id;
    else
      update public.study_groups set owner_id = v_next where id = g.id;
      update public.group_members set role = 'owner' where group_id = g.id and user_id = v_next;
    end if;
  end loop;
  delete from public.group_members where user_id = p_user;
  -- A name that Google gave us may be a full name. Who has no profile yet picks a first name or nickname later.
  update public.profiles set display_name = '' where id = p_user and not onboarded;
end $$;

-- A student said how old they are. Said once, it stays; a waiting child can only give another parent's address.
-- `p_turns_13`: null for 13 or older. Answers 'kept' (already known), 'grown', 'mail' (write to the parent), 'slow' (one mail a minute) or 'later' (six a day).
create or replace function public.tell_age(p_user uuid, p_turns_13 date, p_parent text, p_link_hash text) returns text
language plpgsql security definer set search_path = public as $$
declare a public.account_ages;
begin
  insert into public.account_ages (user_id, child, turns_13_on, parent_email, link_hash, link_until, waits_until, mails, mailed_at)
  values (p_user, p_turns_13 is not null, p_turns_13, case when p_turns_13 is not null then lower(p_parent) end, case when p_turns_13 is not null then p_link_hash end,
    case when p_turns_13 is not null then now() + interval '7 days' end, case when p_turns_13 is not null then now() + interval '7 days' end, case when p_turns_13 is not null then 1 else 0 end, case when p_turns_13 is not null then now() end)
  on conflict (user_id) do nothing;
  if found then
    if p_turns_13 is null then return 'grown'; end if;
    perform public.make_private(p_user);
    return 'mail';
  end if;
  select * into a from public.account_ages where user_id = p_user for update;
  if not a.child or a.approved_at is not null or a.turns_13_on <= current_date or p_parent is null then return 'kept'; end if;
  if a.mailed_at > now() - interval '1 minute' then return 'slow'; end if;
  if a.mails >= 6 and a.mailed_at > now() - interval '1 day' then return 'later'; end if;
  -- The seven days don't start again: otherwise an account could wait for ever.
  update public.account_ages set parent_email = lower(p_parent), link_hash = p_link_hash, link_until = waits_until,
    mails = case when a.mailed_at < now() - interval '1 day' then 1 else mails + 1 end, mailed_at = now() where user_id = p_user;
  return 'mail';
end $$;

-- The first email to the parent, right after signing up, when the child can't be signed in yet (they confirm their own address first).
-- Only once, only for an account that was just made, and only to the address given then.
create or replace function public.first_parent_mail(p_user uuid, p_link_hash text) returns jsonb
language sql security definer set search_path = public as $$
  update public.account_ages a set link_hash = p_link_hash, link_until = a.waits_until, mails = 1, mailed_at = now() from auth.users u
  where a.user_id = p_user and u.id = a.user_id and a.child and a.approved_at is null and a.waits_until > now() and a.mails = 0 and a.created_at > now() - interval '1 hour'
    and a.parent_email <> lower(coalesce(u.email, '')) -- nobody asks themselves
  returning jsonb_build_object('parent', a.parent_email, 'until', a.waits_until, 'account', u.email);
$$;

-- The email was not accepted: it doesn't count, and the child can try again at once.
create or replace function public.parent_mail_failed(p_user uuid) returns void
language sql security definer set search_path = public as $$
  update public.account_ages set mails = greatest(mails - 1, 0), mailed_at = null where user_id = p_user and approved_at is null;
$$;

-- Who signs up with an email address says their age in the form. It comes along with the new account, so the seven days also
-- run for a child who never confirms their own address. Whatever goes wrong here, signing up works, and the app asks again.
create or replace function public.age_from_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'); v_day date;
begin
  if not (m ? 'grown' or m ? 'turns_13_on') then return new; end if;
  begin
    v_day := (m ->> 'turns_13_on')::date;
    if v_day > current_date and v_day < current_date + interval '14 years' and m ->> 'parent_email' like '%_@_%' then
      insert into public.account_ages (user_id, child, turns_13_on, parent_email, waits_until)
      values (new.id, true, v_day, lower(m ->> 'parent_email'), now() + interval '7 days') on conflict do nothing;
    elsif v_day is null and (m ->> 'grown') = 'true' then
      insert into public.account_ages (user_id, child) values (new.id, false) on conflict do nothing;
    end if;
  exception when others then raise warning 'age_from_signup: %', sqlerrm;
  end;
  -- Kept in one place only. On its own: if this isn't allowed, the answer above still counts.
  begin
    update auth.users set raw_user_meta_data = raw_user_meta_data - 'grown' - 'turns_13_on' - 'parent_email' where id = new.id;
  exception when others then raise warning 'age_from_signup, clearing: %', sqlerrm;
  end;
  return new;
end $$;
revoke all on function public.age_from_signup() from public, anon, authenticated;
drop trigger if exists age_from_signup on auth.users;
create trigger age_from_signup after insert on auth.users for each row execute function public.age_from_signup();

-- By hand, when a parent writes to us, or when we learn that a child signed up without a yes: the account and everything in it
-- goes with the next run of the job.   select public.delete_account_soon('child@example.com');
create or replace function public.delete_account_soon(p_email text) returns text
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  select id into v_user from auth.users where lower(email) = lower(trim(p_email));
  if v_user is null then return 'no such account'; end if;
  insert into public.account_ages (user_id, child, turns_13_on, parent_email, waits_until) values (v_user, true, current_date + 7, 'asked by email', now())
  on conflict (user_id) do update set child = true, turns_13_on = current_date + 7, parent_email = coalesce(account_ages.parent_email, 'asked by email'), link_hash = null, link_until = null, approved_at = null, waits_until = now();
  return 'locked now, deleted within the hour';
end $$;
revoke all on function public.delete_account_soon(text) from public, anon, authenticated;

-- The parent's link: which child it belongs to. Nothing once the child is 13, or when the seven days are over.
-- A yes uses the link up: `p_next_hash` takes its place, for the page the parent is on and the email that confirms it.
create or replace function public.parent_link(p_link_hash text, p_approve boolean default false, p_next_hash text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.account_ages; v_new boolean := false;
begin
  select * into a from public.account_ages where link_hash = p_link_hash and link_until > now() and child and turns_13_on > current_date for update;
  if a.user_id is null or (a.approved_at is null and a.waits_until <= now()) then return null; end if;
  if p_approve and a.approved_at is null then
    if p_next_hash is null or p_next_hash = p_link_hash then raise exception 'a yes needs a new link'; end if;
    update public.account_ages set approved_at = now(), waits_until = null, link_hash = p_next_hash, link_until = now() + interval '7 days' where user_id = a.user_id returning * into a;
    v_new := true;
  end if;
  return jsonb_build_object('user_id', a.user_id, 'parent', a.parent_email, 'until', a.waits_until, 'approved_at', a.approved_at, 'new', v_new,
    'account', (select email from auth.users where id = a.user_id),
    'name', (select case when onboarded then display_name else '' end from public.profiles where id = a.user_id),
    'locale', (select locale from public.profiles where id = a.user_id));
end $$;

-- A parent lost the link: the children with their address, for a new one each. Once in ten minutes at most.
create or replace function public.parents_children(p_parent text) returns table (user_id uuid, account text, locale text, waiting boolean)
language sql security definer set search_path = public as $$
  update public.account_ages a set mailed_at = now() from auth.users u, public.profiles p
  where a.parent_email = lower(p_parent) and a.child and a.turns_13_on > current_date and u.id = a.user_id and p.id = a.user_id
    and (a.approved_at is not null or a.waits_until > now()) and (a.mailed_at is null or a.mailed_at < now() - interval '10 minutes')
  returning a.user_id, u.email, p.locale, a.approved_at is null;
$$;

create or replace function public.renew_parent_link(p_user uuid, p_link_hash text) returns void
language sql security definer set search_path = public as $$
  update public.account_ages set link_hash = p_link_hash, link_until = coalesce(waits_until, now() + interval '7 days') where user_id = p_user and child;
$$;

-- For the hourly job. Who turned 13 is no longer a child here: the date and the parent's address go. The rest waited too long.
create or replace function public.children_to_delete() returns setof uuid
language plpgsql security definer set search_path = public as $$
begin
  update public.account_ages set child = false, turns_13_on = null, parent_email = null, link_hash = null, link_until = null, waits_until = null
  where child and turns_13_on <= current_date;
  return query select a.user_id from public.account_ages a where a.child and a.approved_at is null and a.waits_until <= now() limit 200;
end $$;

revoke all on function public.make_private(uuid), public.tell_age(uuid, date, text, text), public.parent_mail_failed(uuid), public.parent_link(text, boolean, text), public.first_parent_mail(uuid, text), public.renew_parent_link(uuid, text), public.parents_children(text), public.children_to_delete() from public, anon, authenticated;
grant execute on function public.tell_age(uuid, date, text, text), public.parent_mail_failed(uuid), public.parent_link(text, boolean, text), public.first_parent_mail(uuid, text), public.renew_parent_link(uuid, text), public.parents_children(text), public.children_to_delete() to service_role;

-- ── The hourly job (as in 0017: pg_cron calls the server with the secret only the two know) ──
create or replace function public.schedule_children_tidy(p_url text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_url !~ '^https://[^ ]+/api/children/tidy$' then raise exception 'expected https://<site>/api/children/tidy'; end if;
  perform cron.unschedule(jobid) from cron.job where jobname = 'brainwave-children';
  perform cron.schedule('brainwave-children', '17 * * * *', format(
    $job$select net.http_post(url := %L, body := '{}'::jsonb,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select cron_secret from public.push_config)),
      timeout_milliseconds := 60000)$job$, p_url));
end $$;
revoke all on function public.schedule_children_tidy(text) from public, anon, authenticated;
