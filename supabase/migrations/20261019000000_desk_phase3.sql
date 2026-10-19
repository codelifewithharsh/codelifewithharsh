-- Front desk Phase 3: widget tenant lookup, owner dashboard memberships,
-- embeddings for the gaps report. Additive only.

set search_path = desk, extensions, public;

-- Widget: tenant + allowed origins for a public site key. Used for the API
-- origin check and the embed page's CSP frame-ancestors. Site keys and
-- allowed origins are public by design (they ship in a script tag / CSP).
create or replace function desk.tenant_by_site_key(p_site_key text)
returns table (id uuid, allowed_origins text[])
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.allowed_origins from desk.tenants t where t.site_key = p_site_key
$$;

revoke all on function desk.tenant_by_site_key(text) from public, anon, authenticated;
grant execute on function desk.tenant_by_site_key(text) to desk_app;

-- Dashboard: which tenants a Supabase Auth user may manage.
create table if not exists desk.memberships (
  user_id    uuid not null references auth.users (id) on delete cascade,
  tenant_id  uuid not null references desk.tenants (id) on delete cascade,
  role       text not null default 'owner' check (role in ('owner')),
  created_at timestamptz not null default now(),
  primary key (user_id, tenant_id)
);

create index if not exists memberships_tenant_idx on desk.memberships (tenant_id);

alter table desk.memberships enable row level security;

create policy tenant_isolation on desk.memberships
  for select to desk_app
  using (tenant_id = desk.current_tenant_id());

grant select on desk.memberships to desk_app;

-- Before a tenant is known, the dashboard asks "which tenants is this
-- (already authenticated) user a member of?". Narrow definer function.
create or replace function desk.tenants_for_user(p_user_id uuid)
returns table (id uuid, slug text, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.slug, t.name
  from desk.memberships m
  join desk.tenants t on t.id = m.tenant_id
  where m.user_id = p_user_id
  order by t.name
$$;

revoke all on function desk.tenants_for_user(uuid) from public, anon, authenticated;
grant execute on function desk.tenants_for_user(uuid) to desk_app;

-- Gaps report: group similar unanswered questions.
alter table desk.unanswered_questions add column if not exists embedding vector(1536);
