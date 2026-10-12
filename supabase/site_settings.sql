-- Run once in the existing Supabase project's SQL editor.
-- Adds only NEW objects: the `site_settings` table and the `public-files` bucket.
-- Does not touch any existing table, policy or bucket.

-- 1. Table ------------------------------------------------------------------
create table if not exists public.site_settings (
  id               int primary key default 1 check (id = 1),  -- single row
  phone            text,
  email            text not null default 'harshgoyal1415@gmail.com',
  cal_link         text,
  resume_url       text,
  abn              text,
  availability     text not null default 'Available now',
  nourish_installs text,
  updated_at       timestamptz not null default now()
);

-- 2. Seed row ---------------------------------------------------------------
insert into public.site_settings (id, email, availability, nourish_installs)
values (1, 'harshgoyal1415@gmail.com', 'Available now', '180+')
on conflict (id) do nothing;

-- 3. RLS: read-only for anon. No insert/update/delete policies, so only the
--    dashboard / service role can change values.
alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

-- Keep updated_at fresh when you edit the row in the dashboard.
create or replace function public.site_settings_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_settings_touch_updated_at on public.site_settings;
create trigger site_settings_touch_updated_at
  before update on public.site_settings
  for each row execute function public.site_settings_touch_updated_at();

-- 4. Storage bucket for the resume (public read) -----------------------------
insert into storage.buckets (id, name, public)
values ('public-files', 'public-files', true)
on conflict (id) do nothing;

-- Public buckets serve files via the public URL without a select policy.
-- Upload Harsh_Goyal_Resume.pdf from the dashboard, then set:
--   update public.site_settings
--   set resume_url = 'https://<project-ref>.supabase.co/storage/v1/object/public/public-files/Harsh_Goyal_Resume.pdf'
--   where id = 1;
