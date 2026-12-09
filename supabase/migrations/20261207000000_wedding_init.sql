-- =========================================================
-- Nimantran wedding invitations — v1 schema (ADDITIVE ONLY)
-- Touches nothing outside wed_* objects.
-- =========================================================
create extension if not exists pgcrypto;

-- Weddings ------------------------------------------------
create table if not exists public.wed_weddings (
  id                   uuid primary key default gen_random_uuid(),
  slug                 text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  bride_name           text not null,
  groom_name           text not null,
  hosted_by            text,                 -- e.g. "Mr & Mrs Rajesh Sharma"
  invite_line          text,                 -- optional custom invitation sentence
  motif                text not null default 'none'
                       check (motif in ('none','ganesh','ik_onkar','custom')),
  motif_text           text,                 -- used when motif = 'custom'
  theme                text not null default 'royal_maroon',
  story                text,
  music_url            text,
  timezone             text not null default 'Asia/Kolkata',
  default_country      text not null default 'IN',   -- for phone parsing
  rsvp_deadline        timestamptz,
  whatsapp_template    text,
  reminder_template    text,
  host_token           text not null unique,
  status               text not null default 'draft'
                       check (status in ('draft','live','archived')),
  is_demo              boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- Events (functions) --------------------------------------
create table if not exists public.wed_events (
  id             uuid primary key default gen_random_uuid(),
  wedding_id     uuid not null references public.wed_weddings(id) on delete cascade,
  name           text not null,             -- "Sangeet"
  local_name     text,                      -- "संगीत" / "ਸੰਗੀਤ" (optional)
  starts_at      timestamptz not null,
  ends_at        timestamptz,
  venue_name     text,
  venue_address  text,
  map_url        text,
  dress_code     text,
  notes          text,
  sort_order     int not null default 0,
  is_main        boolean not null default false,  -- used for countdown
  created_at     timestamptz not null default now()
);
create index if not exists wed_events_wedding_idx on public.wed_events(wedding_id);

-- Guests (one row = one family / household) ----------------
create table if not exists public.wed_guests (
  id                uuid primary key default gen_random_uuid(),
  wedding_id        uuid not null references public.wed_weddings(id) on delete cascade,
  display_name      text not null,          -- "Sharma Ji & Family"
  phone             text,                   -- E.164, e.g. +919876543210
  side              text not null default 'both'
                    check (side in ('bride','groom','both')),
  group_label       text,                   -- "Papa's office", "College friends"
  max_pax           int not null default 1 check (max_pax between 1 and 50),
  invite_token      text not null unique,
  sent_at           timestamptz,
  last_reminded_at  timestamptz,
  first_opened_at   timestamptz,
  last_opened_at    timestamptz,
  open_count        int not null default 0,
  responded_at      timestamptz,
  rsvp_message      text,
  notes             text,                   -- host-only notes
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists wed_guests_wedding_idx on public.wed_guests(wedding_id);

-- Which family is invited to which function + their RSVP ----
create table if not exists public.wed_guest_events (
  guest_id    uuid not null references public.wed_guests(id) on delete cascade,
  event_id    uuid not null references public.wed_events(id) on delete cascade,
  rsvp        text not null default 'pending' check (rsvp in ('pending','yes','no')),
  pax         int  not null default 0 check (pax >= 0),
  updated_at  timestamptz not null default now(),
  primary key (guest_id, event_id)
);
create index if not exists wed_guest_events_event_idx on public.wed_guest_events(event_id);

-- Leads from /weddings enquiry form --------------------------
create table if not exists public.wed_leads (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  phone           text,
  email           text,
  wedding_date    date,
  city            text,
  guest_estimate  int,
  message         text,
  source          text not null default 'weddings_page',
  created_at      timestamptz not null default now()
);

-- Photos (couple hero + gallery) ---------------------------
create table if not exists public.wed_media (
  id          uuid primary key default gen_random_uuid(),
  wedding_id  uuid not null references public.wed_weddings(id) on delete cascade,
  kind        text not null check (kind in ('hero','gallery')),
  url_large   text not null,               -- ~1600px long edge, JPEG
  url_thumb   text not null,               -- ~600px long edge, JPEG
  width       int,
  height      int,
  focal_x     real not null default 0.5,   -- 0..1, used as object-position in arch crops
  focal_y     real not null default 0.35,
  alt         text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists wed_media_wedding_idx on public.wed_media(wedding_id);

-- Storage bucket: public read via unguessable paths; uploads ONLY via
-- server-issued signed upload URLs (no anon insert policies).
insert into storage.buckets (id, name, public)
values ('wedding-media', 'wedding-media', true)
on conflict (id) do nothing;

-- updated_at trigger ---------------------------------------
create or replace function public.wed_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists wed_weddings_touch on public.wed_weddings;
create trigger wed_weddings_touch before update on public.wed_weddings
  for each row execute function public.wed_touch_updated_at();

drop trigger if exists wed_guests_touch on public.wed_guests;
create trigger wed_guests_touch before update on public.wed_guests
  for each row execute function public.wed_touch_updated_at();

-- Atomic open tracking ----------------------------------------
create or replace function public.wed_track_open(p_token text)
returns void language sql set search_path = '' as $$
  update public.wed_guests
     set open_count      = open_count + 1,
         last_opened_at  = now(),
         first_opened_at = coalesce(first_opened_at, now())
   where invite_token = p_token;
$$;

-- Security: RLS on, NO policies => anon/authenticated get nothing.
-- All access goes through server code using the service-role key.
alter table public.wed_weddings     enable row level security;
alter table public.wed_events       enable row level security;
alter table public.wed_guests       enable row level security;
alter table public.wed_guest_events enable row level security;
alter table public.wed_leads        enable row level security;
alter table public.wed_media        enable row level security;

revoke all on public.wed_weddings, public.wed_events, public.wed_guests,
              public.wed_guest_events, public.wed_leads, public.wed_media
  from anon, authenticated;

-- Explicit, so this doesn't depend on the project's default privileges.
grant select, insert, update, delete
  on public.wed_weddings, public.wed_events, public.wed_guests,
     public.wed_guest_events, public.wed_leads, public.wed_media
  to service_role;

revoke all on function public.wed_track_open(text) from public, anon, authenticated;
grant execute on function public.wed_track_open(text) to service_role;
