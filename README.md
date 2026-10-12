# codelifewithharsh.com

Personal site for Harsh Goyal — Next.js 15 (App Router), Tailwind v4, Framer Motion.

## Setup

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev
```

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Sends contact-form emails |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Existing Supabase project; reads `site_settings` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only; logs contact messages and newsletter sign-ups |

## Where content lives

- `content/` — typed data files (projects, services, courses, awards, testimonials, site copy). Edit text here, not in JSX.
- `content/case-studies/` — the four case-study drafts.
- Supabase `site_settings` (single row, `id = 1`) — values you can change without redeploying: `phone`, `email`, `cal_link`, `resume_url`, `abn`, `availability`, `nourish_installs`. Changes show on the site within 5 minutes. A `null` value hides its element.

Run `supabase/site_settings.sql` once in the Supabase SQL editor to create the table, seed row, read-only RLS policy and the `public-files` bucket.

## Resume

`/resume` redirects to `site_settings.resume_url`, falling back to `/public/Harsh_Goyal_Resume.pdf`. To update it, upload a new `Harsh_Goyal_Resume.pdf` to the `public-files` bucket (same name) — no deploy needed.
