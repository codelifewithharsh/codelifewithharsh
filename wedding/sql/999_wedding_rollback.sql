-- Nimantran rollback. DELETES ALL WEDDING DATA. Run only if Harsh asks.
--
-- First, in Supabase → Storage, empty and delete the `wedding-media` bucket.
-- (Supabase blocks deleting storage rows with SQL, and it would orphan the files.)

begin;

drop function if exists public.wed_track_open(text);

drop trigger if exists wed_guests_touch on public.wed_guests;
drop trigger if exists wed_weddings_touch on public.wed_weddings;

drop table if exists public.wed_media;
drop table if exists public.wed_leads;
drop table if exists public.wed_guest_events;
drop table if exists public.wed_guests;
drop table if exists public.wed_events;
drop table if exists public.wed_weddings;

drop function if exists public.wed_touch_updated_at();

-- Forget the migration, so it can be applied again later.
delete from supabase_migrations.schema_migrations where version = '20261207000000';

commit;
