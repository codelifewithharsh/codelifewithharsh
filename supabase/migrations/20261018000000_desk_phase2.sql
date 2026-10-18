-- Front desk Phase 2: server-side chat history with tool calls, booking status.
-- Additive only.

set search_path = desk, extensions, public;

-- The full model message (text, tool calls, tool results) for each turn, so
-- the server rebuilds history from the database instead of trusting the
-- client's copy. `content` stays the human-readable text.
alter table desk.messages add column if not exists model_message jsonb;

-- Bookings can be cancelled (eval clean-up now, owner actions later).
alter table desk.bookings
  add column if not exists status text not null default 'booked' check (status in ('booked', 'cancelled')),
  add column if not exists cancelled_at timestamptz,
  add column if not exists cal_booking_uid text,
  add column if not exists source text not null default 'chat' check (source in ('chat', 'eval'));

grant update (status, cancelled_at) on desk.bookings to desk_app;

-- Leads and handoffs from eval runs are marked so dashboards can hide them.
alter table desk.leads    add column if not exists source text not null default 'chat' check (source in ('chat', 'eval'));
alter table desk.handoffs add column if not exists source text not null default 'chat' check (source in ('chat', 'eval'));
alter table desk.unanswered_questions add column if not exists source text not null default 'chat' check (source in ('chat', 'eval'));

create index if not exists rate_limits_window_idx on desk.rate_limits (window_start);
