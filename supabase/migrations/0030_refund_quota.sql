-- BrainWave — give back AI units when the model call fails upstream.
-- Run after 0029_deadlines.sql (Supabase → SQL Editor → paste → Run). Safe to re-run.
--
-- `consume_quota` charges before the model runs. When OpenRouter is down or a
-- model is retired, the charge would otherwise be kept, and the client's retries
-- would drain the student's daily budget. The server calls this on server-side
-- and upstream failures only, never on a 4xx caused by the student's input.
--
-- Only the daily count is refunded: the per-minute count (`ai_rate`) stays, so
-- the rate limit still protects against hammering a failing endpoint.

create or replace function public.refund_quota(
  p_user uuid, p_op text, p_cost integer
) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_cost is null or p_cost <= 0 then return; end if;
  -- Never below zero (e.g. a request charged just before midnight, refunded after).
  update public.ai_usage set units = greatest(units - p_cost, 0)
  where user_id = p_user and day = current_date;
end $$;

revoke all on function public.refund_quota(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.refund_quota(uuid, text, integer) to service_role;
