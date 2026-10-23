-- Front desk Phase 4: data retention. Additive only (two functions).
--
-- desk_app has no DELETE grants, and keeps none: the daily cron calls these
-- security-definer functions, which can only remove expired data.

set search_path = desk, extensions, public;

-- Transcripts: conversations whose last message is older than the tenant's
-- retention period are deleted; their messages go with them (cascade).
-- Leads, bookings and handoffs are the owner's business records and are kept,
-- with their conversation link cleared (on delete set null). Unanswered
-- questions are visitor-typed text, so they follow the same period.
-- Period: tenants.settings.retentionDays, else p_default_days, clamped to 7..3650.
create or replace function desk.purge_expired(p_default_days int default 90)
returns table (tenant_slug text, retention_days int, conversations_deleted int, questions_deleted int)
language plpgsql
security definer
set search_path = ''
as $$
declare
  t record;
  days int;
begin
  for t in select id, slug, settings from desk.tenants order by slug loop
    days := case
      when coalesce(t.settings->>'retentionDays', '') ~ '^\d{1,5}$' then (t.settings->>'retentionDays')::int
      else p_default_days
    end;
    days := least(greatest(days, 7), 3650);

    delete from desk.conversations c
    where c.tenant_id = t.id and c.last_message_at < now() - make_interval(days => days);
    get diagnostics conversations_deleted = row_count;

    delete from desk.unanswered_questions q
    where q.tenant_id = t.id and q.created_at < now() - make_interval(days => days);
    get diagnostics questions_deleted = row_count;

    tenant_slug := t.slug;
    retention_days := days;
    return next;
  end loop;
end
$$;

-- Rate-limit counters are only useful for the current window (minutes) and the
-- daily cap (one day). Anything older than 2 days is dead weight.
create or replace function desk.purge_rate_limits()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  n int;
begin
  delete from desk.rate_limits where window_start < now() - interval '2 days';
  get diagnostics n = row_count;
  return n;
end
$$;

revoke all on function desk.purge_expired(int) from public, anon, authenticated;
revoke all on function desk.purge_rate_limits() from public, anon, authenticated;
grant execute on function desk.purge_expired(int) to desk_app;
grant execute on function desk.purge_rate_limits() to desk_app;
