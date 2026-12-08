-- Nimantran demo wedding (fictional couple, venues and families).
-- Safe to re-run: it replaces only the demo wedding, and moves its dates to
-- about 4 months from today.
--
-- Phone numbers: this dashboard is public, so nobody real may be reachable from
-- it. The overseas families use Australia's reserved-for-fiction numbers; India
-- has no such range, so those families have no phone.

begin;

delete from public.wed_weddings where slug = 'demo-aarav-meera' and is_demo;

insert into public.wed_weddings
  (slug, bride_name, groom_name, hosted_by, motif, music_url, story, timezone, default_country, rsvp_deadline, host_token, status, is_demo)
values (
  'demo-aarav-meera', 'Meera', 'Aarav', 'The Kapoor & Malhotra families', 'none', '/wedding/music/haveli-morning.mp3',
  'It began with one cup of chai that turned into four. Aarav came to a friend''s Diwali party for the food, Meera came for the music, and neither of them noticed when everyone else went home. Three years, two cities and countless late-night calls later, they can''t wait to begin forever with all of you beside them.',
  'Asia/Kolkata', 'IN',
  (current_date + 90 + time '23:59') at time zone 'Asia/Kolkata',
  'demo', 'live', true
);

-- Functions: `day` counts from the first day of the celebrations.
insert into public.wed_events
  (wedding_id, name, local_name, starts_at, ends_at, venue_name, venue_address, map_url, dress_code, notes, sort_order, is_main)
select w.id, e.name, e.local_name,
       (current_date + 120 + e.day + e.from_time) at time zone 'Asia/Kolkata',
       (current_date + 120 + e.day + e.from_time + e.duration) at time zone 'Asia/Kolkata',
       e.venue, e.address, e.map_url, e.dress, e.notes, e.sort_order, e.is_main
from public.wed_weddings w
cross join (values
  ('Haldi',     'हल्दी',   0, time '10:00', interval '3 hours', 'The Courtyard, Gulmohar Haveli', 'Bani Park, Jaipur',   'https://www.google.com/maps/search/?api=1&query=Bani+Park+Jaipur',   'Shades of yellow',        'Wear something you don''t mind getting haldi on!', 1, false),
  ('Mehndi',    'मेहंदी',   0, time '17:00', interval '4 hours', 'The Garden, Gulmohar Haveli',    'Bani Park, Jaipur',   'https://www.google.com/maps/search/?api=1&query=Bani+Park+Jaipur',   'Greens and florals',      'Chaat counters open from 5 pm.',                  2, false),
  ('Sangeet',   'संगीत',   1, time '19:00', interval '5 hours', 'Suryamahal Lawns',               'Civil Lines, Jaipur', 'https://www.google.com/maps/search/?api=1&query=Civil+Lines+Jaipur', 'Indo-western, all glitz', 'Bring your dancing shoes.',                       3, false),
  ('Wedding',   'शुभ विवाह', 2, time '18:30', interval '5 hours', 'Rajwada Bagh Palace',            'Amer Road, Jaipur',   'https://www.google.com/maps/search/?api=1&query=Amer+Road+Jaipur',   'Traditional Indian',      'Baraat arrives at 6:30 pm. Phere at 9 pm.',        4, true),
  ('Reception', 'स्वागत समारोह', 3, time '19:30', interval '4 hours', 'The Grand Durbar Hall',     'C-Scheme, Jaipur',    'https://www.google.com/maps/search/?api=1&query=C+Scheme+Jaipur',    'Formal or festive',       null,                                              5, false)
) as e(name, local_name, day, from_time, duration, venue, address, map_url, dress, notes, sort_order, is_main)
where w.slug = 'demo-aarav-meera';

-- Families. `events`: H M S W R = invited functions.
-- `answers`: one character per invited function, in that order: a digit is
-- "yes" for that many people, n is "no", and p is "not answered yet".
create temporary table demo_guest (
  n int, name text, phone text, side text, grp text, max_pax int,
  progress text, events text, answers text, message text
) on commit drop;

insert into demo_guest values
  ( 1, 'Sharma Ji & Family',         null,           'bride', 'Family friends',  4, 'opened',  'SWR',   'ppp',   null),
  ( 2, 'Nani & Nana Ji',             null,           'bride', 'Close family',    2, 'replied', 'HMSWR', '22222', 'Humara aashirwad hamesha tumhare saath hai.'),
  ( 3, 'Rohit & Ananya Malhotra',    null,           'groom', 'Close family',    4, 'replied', 'HMSWR', '44444', 'Counting the days! Sangeet practice starts Sunday.'),
  ( 4, 'Verma Ji & Family',          null,           'groom', 'Papa''s office',  5, 'replied', 'WR',    '43',    'Many congratulations to both families.'),
  ( 5, 'Priya Nair',                 '+61491570006', 'bride', 'College friends', 2, 'replied', 'MSWR',  '2222',  'Flights from Melbourne are booked!'),
  ( 6, 'Gurpreet Singh & Family',    null,           'groom', 'Family friends',  6, 'replied', 'SWR',   '565',   'ਬਹੁਤ ਬਹੁਤ ਵਧਾਈਆਂ!'),
  ( 7, 'Dr. Sunita Rao',             null,           'bride', 'Mummy''s school', 2, 'replied', 'WR',    'n2',    'On duty for the wedding, but I will see you at the reception.'),
  ( 8, 'Bua Ji & Phupha Ji',         null,           'groom', 'Close family',    3, 'replied', 'HMSWR', '33333', null),
  ( 9, 'Karan Mehta',                '+61491570156', 'groom', 'College friends', 1, 'replied', 'SWR',   'nnn',   'Gutted to miss it. Sending so much love from Sydney.'),
  (10, 'Iyer Family',                null,           'bride', 'Neighbours',      4, 'replied', 'WR',    '44',    null),
  (11, 'Chacha Ji & Family',         null,           'groom', 'Close family',    5, 'replied', 'HMSWR', 'n4555', null),
  (12, 'Aditi & Sameer Joshi',       null,           'bride', 'College friends', 2, 'opened',  'MSWR',  'pppp',  null),
  (13, 'Khanna Ji & Family',         null,           'groom', 'Papa''s office',  4, 'opened',  'WR',    'pp',    null),
  (14, 'Fatima & Imran Sheikh',      null,           'bride', 'Neighbours',      3, 'opened',  'SWR',   'ppp',   null),
  (15, 'Neha Agarwal',               '+61491570157', 'bride', 'College friends', 1, 'opened',  'MSWR',  'pppp',  null),
  (16, 'Mausi Ji & Family',          null,           'bride', 'Close family',    5, 'opened',  'HMSWR', 'ppppp', null),
  (17, 'Saxena Ji & Family',         null,           'groom', 'Papa''s office',  4, 'sent',    'WR',    'pp',    null),
  (18, 'Vikram & Pooja Rathore',     null,           'groom', 'Family friends',  4, 'sent',    'SWR',   'ppp',   null),
  (19, 'Mrs. D''Souza',              null,           'bride', 'Mummy''s school', 1, 'sent',    'WR',    'pp',    null),
  (20, 'Harpreet & Simran Gill',     '+61491570158', 'groom', 'College friends', 2, 'sent',    'SWR',   'ppp',   null),
  (21, 'Bansal Ji & Family',         null,           'both',  'Family friends',  6, 'sent',    'WR',    'pp',    null),
  (22, 'Tripathi Ji & Family',       null,           'bride', 'Neighbours',      4, 'new',     'WR',    'pp',    null),
  (23, 'Arjun & Kavya Reddy',        '+61491570159', 'groom', 'College friends', 2, 'new',     'SWR',   'ppp',   null),
  (24, 'Chopra Ji & Family',         null,           'groom', 'Papa''s office',  5, 'new',     'WR',    'pp',    null),
  (25, 'Pandit Ji',                  null,           'both',  null,              1, 'new',     'W',     'p',     null);

insert into public.wed_guests
  (wedding_id, display_name, phone, side, group_label, max_pax, invite_token,
   sent_at, first_opened_at, last_opened_at, open_count, responded_at, rsvp_message, created_at)
select w.id, g.name, g.phone, g.side, g.grp, g.max_pax,
       case when g.n = 1 then 'demo' else 'demo-guest-' || g.n end,
       case when g.progress <> 'new' then now() - interval '6 days' + g.n * interval '20 minutes' end,
       case when g.progress in ('opened', 'replied') then now() - interval '5 days' + g.n * interval '2 hours' end,
       case when g.progress in ('opened', 'replied') then now() - interval '3 days' + g.n * interval '2 hours' end,
       case when g.progress in ('opened', 'replied') then 1 + g.n % 4 else 0 end,
       case when g.progress = 'replied' then now() - interval '3 days' + g.n * interval '2 hours' end,
       g.message,
       now() - interval '8 days' + g.n * interval '1 minute'
from demo_guest g
join public.wed_weddings w on w.slug = 'demo-aarav-meera';

insert into public.wed_guest_events (guest_id, event_id, rsvp, pax)
select guest.id, e.id,
       case a.answer when 'p' then 'pending' when 'n' then 'no' else 'yes' end,
       case when a.answer in ('p', 'n') then 0 else a.answer::int end
from demo_guest g
join public.wed_weddings w on w.slug = 'demo-aarav-meera'
join public.wed_guests guest on guest.wedding_id = w.id and guest.display_name = g.name
cross join lateral (
  select substr(g.events, i, 1) as code, substr(g.answers, i, 1) as answer
  from generate_series(1, length(g.events)) as i
) a
join public.wed_events e on e.wedding_id = w.id and left(e.name, 1) = a.code;

-- Photos: files Harsh adds to public/wedding/demo/ under exactly these names.
-- Until then the pages fall back to the monogram.
insert into public.wed_media (wedding_id, kind, url_large, url_thumb, focal_y, alt, sort_order)
select w.id, m.kind, '/wedding/demo/' || m.file, '/wedding/demo/' || m.file, case m.kind when 'hero' then 0 else 0.35 end, m.alt, m.sort_order
from public.wed_weddings w
cross join (values
  ('hero',    'hero.jpg', 'Meera and Aarav', 0),
  ('gallery', 'g1.jpg',   'Meera and Aarav', 1),
  ('gallery', 'g2.jpg',   'Meera and Aarav', 2),
  ('gallery', 'g3.jpg',   'Meera and Aarav', 3),
  ('gallery', 'g4.jpg',   'Meera and Aarav', 4),
  ('gallery', 'g5.jpg',   'Meera and Aarav', 5),
  ('gallery', 'g6.jpg',   'Meera and Aarav', 6)
) as m(kind, file, alt, sort_order)
where w.slug = 'demo-aarav-meera';

commit;
