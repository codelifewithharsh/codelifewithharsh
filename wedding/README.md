# Nimantran

Personal wedding invitations for Indian weddings: a film-style invite for each family, WhatsApp sending, and live replies.

## Pages

| Page | Who it's for |
|---|---|
| `/weddings` | Everyone. Product page with the try-it demo and enquiry form |
| `/invite/<token>` | One family. The token is their key |
| `/weddings/host/<token>` | The couple's family: guest list, headcounts, messages, music |
| `/weddings/admin` | Harsh: weddings, functions, photos, enquiries |
| `/invite/demo`, `/weddings/host/demo` | Public demo |

## How it works

- Data is in the `wed_*` Supabase tables. Row level security blocks everyone except the server (`lib/wedding/db.ts`).
- A family's dashboard link is its password. Create a new one in admin if it leaks; the old link stops working.
- Every dashboard change is a `Change` in `lib/wedding/dashboard.ts`. The browser applies it at once and `actions/host.ts` checks and saves it.
- The demo runs the same code but saves nothing on the server. Names travel in the link, changes stay in the visitor's browser, and a reply on the demo invite reaches the demo dashboard through browser storage (`lib/wedding/demo.ts`). Its dates move forward each week.
- All wedding CSS starts with `.wd-root`, so it can't affect the rest of the site.
- Music in `public/wedding/music` is original: `node wedding/music/generate.mjs` rebuilds it.

## Setup

Environment variables: `WEDDING_ADMIN_PASSWORD` (16 or more characters), `WEDDING_SESSION_SECRET` (`openssl rand -hex 32`) and, optionally, `NEXT_PUBLIC_WEDDING_WHATSAPP`. It also uses the site's Supabase and Resend variables.

SQL: `supabase/migrations/20261207000000_wedding_init.sql` creates the tables, `sql/002_wedding_demo_seed.sql` rebuilds the demo, and `sql/999_wedding_rollback.sql` removes everything.

Tests: `npx vitest run --config vitest.wedding.config.mts`

## Running a real wedding

1. Admin → New wedding. Add the functions, photos and music while it's a draft.
2. Preview the invite, then set it to Live.
3. Copy the host link and send it to the family.
4. Help them paste their guest list, then ask them to send one invite to themselves first.
5. They tap "Invite on WhatsApp" for each family, and remind the rest a week before the deadline.
6. After the deadline, they download the Excel file for the caterer.
7. After the wedding, archive it. Delete it after 90 days unless the family wants it kept.
