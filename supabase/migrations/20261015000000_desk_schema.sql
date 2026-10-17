-- Front desk: `desk` schema, `desk_app` role, RLS and indexes.
-- Adds only new objects. Does not touch any existing table, policy or bucket.
--
-- Tenant isolation is enforced here, by Postgres, not by app code:
--   * every request runs as `desk_app` (LOGIN, NOBYPASSRLS, desk schema only)
--   * every table has RLS keyed on `app.tenant_id`, set per transaction by lib/desk/db.ts
--   * no tenant set => no rows
--
-- The `desk_app` password is NOT set here (it would be committed). Set it with
-- `npm run desk:role-password` after this migration is applied.

create extension if not exists vector with schema extensions;

create schema if not exists desk;

-- `vector` may live in `extensions` (Supabase default) or `public` (older projects).
set search_path = desk, extensions, public;

-- Role -----------------------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'desk_app') then
    create role desk_app login nobypassrls noinherit;
  end if;
end
$$;

alter role desk_app set search_path = desk, extensions;

revoke all on schema desk from public;
revoke all on schema desk from anon, authenticated;
grant usage on schema desk to desk_app;
grant usage on schema extensions to desk_app;

-- Current tenant ---------------------------------------------------------------

-- Returns null when unset, so policies match nothing.
create or replace function desk.current_tenant_id()
returns uuid
language sql
stable
set search_path = ''
as $$
  select nullif(current_setting('app.tenant_id', true), '')::uuid
$$;

-- Tables -----------------------------------------------------------------------

create table desk.tenants (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name              text not null,
  site_key          text not null unique,
  allowed_origins   text[] not null default '{}',
  cal_event_type_id bigint,
  owner_email       text not null,
  settings          jsonb not null default '{}',
  created_at        timestamptz not null default now()
);

create table desk.documents (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references desk.tenants (id) on delete cascade,
  url          text not null,
  title        text not null,
  content_hash text not null,
  updated_at   timestamptz not null default now(),
  unique (tenant_id, url),
  unique (id, tenant_id)
);

-- Composite FKs (child_id, tenant_id) -> parent (id, tenant_id) stop a row
-- from pointing at another tenant's parent.
create table desk.chunks (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references desk.tenants (id) on delete cascade,
  document_id  uuid not null,
  chunk_index  int not null,
  content      text not null,
  heading_path text not null default '',
  embedding    vector(1536) not null,
  tsv          tsvector generated always as (
                 to_tsvector('english'::regconfig, heading_path || ' ' || content)
               ) stored,
  token_count  int not null,
  foreign key (document_id, tenant_id) references desk.documents (id, tenant_id) on delete cascade,
  unique (document_id, chunk_index)
);

create table desk.conversations (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references desk.tenants (id) on delete cascade,
  visitor_id      text not null,
  started_at      timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  unique (id, tenant_id)
);

create table desk.messages (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references desk.tenants (id) on delete cascade,
  conversation_id uuid not null,
  role            text not null check (role in ('user', 'assistant', 'tool')),
  content         text not null,
  sources         jsonb not null default '[]',
  created_at      timestamptz not null default now(),
  foreign key (conversation_id, tenant_id) references desk.conversations (id, tenant_id) on delete cascade
);

create table desk.leads (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references desk.tenants (id) on delete cascade,
  conversation_id uuid,
  name            text not null,
  email           text,
  phone           text,
  need            text not null,
  created_at      timestamptz not null default now(),
  check (email is not null or phone is not null),
  foreign key (conversation_id, tenant_id) references desk.conversations (id, tenant_id) on delete set null (conversation_id)
);

create table desk.bookings (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references desk.tenants (id) on delete cascade,
  conversation_id uuid,
  cal_booking_id  text not null,
  start_time      timestamptz not null,
  name            text not null,
  email           text not null,
  created_at      timestamptz not null default now(),
  unique (tenant_id, cal_booking_id),
  foreign key (conversation_id, tenant_id) references desk.conversations (id, tenant_id) on delete set null (conversation_id)
);

create table desk.handoffs (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references desk.tenants (id) on delete cascade,
  conversation_id uuid,
  reason          text not null,
  summary         text not null default '',
  created_at      timestamptz not null default now(),
  foreign key (conversation_id, tenant_id) references desk.conversations (id, tenant_id) on delete set null (conversation_id)
);

create table desk.unanswered_questions (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references desk.tenants (id) on delete cascade,
  conversation_id uuid,
  question        text not null,
  created_at      timestamptz not null default now(),
  foreign key (conversation_id, tenant_id) references desk.conversations (id, tenant_id) on delete set null (conversation_id)
);

-- Not tenant-scoped: keys are e.g. "ip:<hash>" or "tenant:<id>:<day>".
create table desk.rate_limits (
  key          text not null,
  window_start timestamptz not null,
  count        int not null default 0,
  primary key (key, window_start)
);

-- Indexes ----------------------------------------------------------------------

create index chunks_embedding_hnsw on desk.chunks using hnsw (embedding vector_cosine_ops);
create index chunks_tsv_gin on desk.chunks using gin (tsv);

create index documents_tenant_idx            on desk.documents (tenant_id);
create index chunks_tenant_idx               on desk.chunks (tenant_id);
create index chunks_document_idx             on desk.chunks (document_id);
create index conversations_tenant_idx        on desk.conversations (tenant_id, last_message_at desc);
create index messages_tenant_idx             on desk.messages (tenant_id);
create index messages_conversation_idx       on desk.messages (conversation_id, created_at);
create index leads_tenant_idx                on desk.leads (tenant_id, created_at desc);
create index bookings_tenant_idx             on desk.bookings (tenant_id, created_at desc);
create index handoffs_tenant_idx             on desk.handoffs (tenant_id, created_at desc);
create index unanswered_questions_tenant_idx on desk.unanswered_questions (tenant_id, created_at desc);

-- RLS --------------------------------------------------------------------------

alter table desk.tenants              enable row level security;
alter table desk.documents            enable row level security;
alter table desk.chunks               enable row level security;
alter table desk.conversations        enable row level security;
alter table desk.messages             enable row level security;
alter table desk.leads                enable row level security;
alter table desk.bookings             enable row level security;
alter table desk.handoffs             enable row level security;
alter table desk.unanswered_questions enable row level security;
alter table desk.rate_limits          enable row level security;

create policy tenant_isolation on desk.tenants
  for select to desk_app
  using (id = desk.current_tenant_id());

do $$
declare
  t text;
begin
  foreach t in array array[
    'documents', 'chunks', 'conversations', 'messages', 'leads',
    'bookings', 'handoffs', 'unanswered_questions'
  ]
  loop
    execute format(
      'create policy tenant_isolation on desk.%I for all to desk_app
         using (tenant_id = desk.current_tenant_id())
         with check (tenant_id = desk.current_tenant_id())',
      t
    );
  end loop;
end
$$;

create policy rate_limits_app on desk.rate_limits
  for all to desk_app
  using (true)
  with check (true);

-- Grants (least privilege; ingest and seeding run as the admin role) -----------

grant select                 on desk.tenants              to desk_app;
grant select                 on desk.documents            to desk_app;
grant select                 on desk.chunks               to desk_app;
grant select, insert, update on desk.conversations        to desk_app;
grant select, insert         on desk.messages             to desk_app;
grant select, insert         on desk.leads                to desk_app;
grant select, insert         on desk.bookings             to desk_app;
grant select, insert         on desk.handoffs             to desk_app;
grant select, insert         on desk.unanswered_questions to desk_app;
grant select, insert, update on desk.rate_limits          to desk_app;

-- Tenant resolution ------------------------------------------------------------

-- The widget has no tenant yet, so it can't read `tenants` under RLS. This runs
-- as the owner and returns the tenant id only if the site key AND origin match.
create or replace function desk.resolve_tenant(p_site_key text, p_origin text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select t.id
  from desk.tenants t
  where t.site_key = p_site_key
    and p_origin = any (t.allowed_origins)
$$;

revoke all on function desk.resolve_tenant(text, text) from public, anon, authenticated;
grant execute on function desk.resolve_tenant(text, text) to desk_app;
grant execute on function desk.current_tenant_id() to desk_app;
