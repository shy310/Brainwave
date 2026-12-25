-- BrainWave — question of the day: who was wrong stays with the one who answered.
-- Run after 0034_essays.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
-- The app never showed who was wrong, but until this runs a group member who knows how can read it from the database.
-- Run it when the new version of the app is live: with the old one, members would only see their own name under the question.

drop policy if exists "group daily: members read" on public.group_daily;
drop policy if exists "group daily: own answer" on public.group_daily;
create policy "group daily: own answer" on public.group_daily for select using (user_id = auth.uid() and public.is_group_member(group_id));

-- Today in one group: who answered, the caller's own result, and how many were right.
-- The number comes only after the caller's own answer, and only from three answers on: with two it would name the other one.
create or replace function public.group_daily_today(p_group uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_day date := (now() at time zone 'utc')::date; v_mine boolean; v_all integer;
begin
  if not public.is_group_member(p_group) then raise exception 'not a member'; end if;
  select correct into v_mine from public.group_daily where group_id = p_group and day = v_day and user_id = auth.uid();
  select count(*) into v_all from public.group_daily where group_id = p_group and day = v_day;
  return jsonb_build_object(
    'answered', coalesce((select jsonb_agg(jsonb_build_object('user_id', user_id, 'display_name', display_name) order by answered_at)
      from public.group_daily where group_id = p_group and day = v_day), '[]'::jsonb),
    'mine', v_mine,
    'right', case when v_mine is not null and v_all >= 3
      then (select count(*) from public.group_daily where group_id = p_group and day = v_day and correct) end);
end $$;

revoke all on function public.group_daily_today(uuid) from public, anon;
grant execute on function public.group_daily_today(uuid) to authenticated;
