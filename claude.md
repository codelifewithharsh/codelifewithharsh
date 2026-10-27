# CodeLifeWithHarsh — Personal Website

## Project Overview
Personal portfolio, services site and content hub for Harsh Goyal (codelifewithharsh): a Melbourne-based software engineer (ex-SDE-2 at Zeta) who builds websites, AI agents and automations, and teaches AI on Instagram/YouTube. Audiences: recruiters (especially in Australia), small-business clients, and learners.

The repo also contains the **AI front desk**: a multi-tenant RAG chat assistant with booking, embedded on this site and on a demo site.

Plain-English map of every folder and file: `docs/PROJECT_GUIDE.md` · end-to-end system diagrams: `docs/SYSTEM_MAP.html` · **the one-doc reference** (product + engineering): `docs/AI_FRONT_DESK.html` (open in a browser).
Resume bullets and skills: `docs/front-desk/RESUME_KIT.md` · interview prep: `docs/front-desk/INTERVIEW_PREP.html` · paid follow-ups on hold: `docs/front-desk/FUTURE.md` · reel brief: `docs/front-desk/REEL_BRIEF.md`.

**Front desk project: follow docs/front-desk/PLAN.md.** Architecture: `docs/front-desk/ARCHITECTURE.md` · decisions: `docs/front-desk/BUILD_LOG.md` · evals story: `docs/front-desk/EVALS_STORY.html` (visual) / `.md` · deploy: `docs/front-desk/GO_LIVE.md` · privacy wording: `docs/front-desk/PRIVACY_TEXT.md`.

## Tech Stack

| Layer | Library / Version |
|---|---|
| Framework | Next.js 15.5 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 (tokens in `app/globals.css` `@theme`; **no** `tailwind.config.ts`) |
| Animation | Framer Motion 12 |
| Email | Resend 6 |
| Data | Supabase (Postgres 17 + pgvector, Singapore `ap-southeast-1`) |
| Front desk AI | Vercel AI SDK 7 (`ai`, `@ai-sdk/openai`, `@ai-sdk/react`), zod 4, postgres.js |
| Front desk services | Cal.com API v2, Resend, Langfuse (OpenTelemetry), Supabase Auth (`@supabase/ssr`) |
| Tests | Vitest (runs against the real database; DB tests skip without credentials) |
| Hosting | Vercel, functions in `sin1` (Singapore), see `vercel.json` |

## Design Tokens (`app/globals.css` `@theme`)

| Token | Value |
|---|---|
| `--color-action-blue` | `#0066cc` |
| `--color-focus-blue` | `#0071e3` |
| `--color-sky-blue` | `#2997ff` |
| `--color-near-black` | `#1d1d1f` |
| `--color-dark-tile` | `#272729` |
| `--color-parchment` | `#f5f5f7` |
| `--font-sans` | Inter, system-ui, … |

- **Body background:** `#1d1d1f`. Light sections use `#f5f5f7` or white.
- **Keyframes:** `float-a/b/c` (hero badges), `pulse-dot`, `shimmer`.
- **Utility classes:** `.card-lift`, `.nav-link`, `.pulse-dot`, `.stat-hover`, `.reel-stack` / `.reel-1/2/3`, `.float-a/b/c`.

## Layouts and route groups

```
app/layout.tsx           root: <html>/<body>, Inter font, site metadata, Vercel Analytics. No chrome.
app/(site)/layout.tsx    public site chrome: SiteHeader, ScrollProgressBar,
                         PageTransition, SiteFooter, and the front desk bubble (only when
                         NEXT_PUBLIC_DESK_WIDGET_KEY is set)
app/desk/*               front desk pages (embed, test chat, login, dashboard): no site chrome
```

Route groups don't change URLs: `app/(site)/services/page.tsx` serves `/services`.

## Routes

### Public site (`app/(site)/`)

| Route | File | Notes |
|---|---|---|
| `/` | `(site)/page.tsx` | Homepage. `revalidate = 300` (live settings from Supabase). Person JSON-LD |
| `/services` | `(site)/services/page.tsx` | Services and pricing, process, why-me, FAQ, proof projects |
| `/work`, `/work/[slug]` | `(site)/work/` | Filterable project grid (`WorkGrid.tsx`) and case studies |
| `/academy` | `(site)/academy/page.tsx` | AI workshops from `content/courses.ts` |
| `/toolkit` | `(site)/toolkit/page.tsx` | Short "Free AI resources" page from `content/resources.ts` |
| `/contact` | `(site)/contact/page.tsx` | Contact form |
| `/resume` | `(site)/resume/route.ts` | Redirects to `site_settings.resume_url` (fallback `/Harsh_Goyal_Resume.pdf`) |
| `/privacy`, `/terms`, `/refund-policy` | `(site)/…` | Legal pages. `/privacy` adds an "AI chat assistant" section only when `NEXT_PUBLIC_DESK_WIDGET_KEY` is set |
| `/nourish-privacy`, `/nourish-delete-account` | `(site)/…` | Nourish app pages (Play Store requirements) |
| `/sitemap.xml`, `/robots.txt`, OG images | `app/sitemap.ts`, `app/robots.ts`, `*/opengraph-image.tsx` (`lib/og.tsx`) | |

### API

| Route | Notes |
|---|---|
| `POST /api/contact` | Validates, honeypot, logs to `public.contact_messages` (best effort), emails via Resend to `site_settings.email` |
| `POST /api/desk/chat` | Front desk streaming chat (see below) |
| `GET /api/desk/cron/retention` | Daily retention job (Vercel Cron, 17:00 UTC; `Authorization: Bearer $CRON_SECRET`): deletes chats and unanswered questions past `retentionDays` (default 90) and rate-limit rows older than 2 days |

### Front desk (`app/desk/`, no site chrome)

| Route | Notes |
|---|---|
| `/desk/embed?key=` | Chat UI inside the widget iframe. CSP `frame-ancestors` set in `middleware.ts` |
| `/desk/chat?key=` | Full-page test chat. **404 in production** unless `DESK_TEST_PAGE=1` |
| `/desk/login`, `/desk/auth/callback`, `/desk/auth/signout` | Owner magic-link sign-in (Supabase Auth, no self sign-up) |
| `/desk/dashboard`, `/desk/dashboard/conversations/[id]` | Owner dashboard: stats, gaps report, bookings, leads, handoffs, transcripts |

## Homepage sections (in order, `app/(site)/page.tsx`)

1. **Hero** (`Hero.tsx`): fluid cursor effect (this section only), name, positioning, CTAs "View resume" (`/resume`), "Work with me" (`/services`), "See my work ↓" (`#work`), visa line plus live availability, social icons.
2. **Stats** (`Stats.tsx`): proof strip from `content/site.ts` `proofStrip`.
3. **Projects** (`Projects.tsx`, `id="work"`): featured projects (`featuredProjectTitles`) with the live Nourish install count.
4. **Experience** (`Experience.tsx`, `id="experience"`).
5. **About** (`About.tsx`, `id="about"`).
6. **Skills** (`Skills.tsx`, `id="skills"`).
7. **ServicesTeaser** (`ServicesTeaser.tsx`, `id="services"`): one card per service, linking to `/services#<id>`.
8. **Speaking** (`Speaking.tsx`, `id="speaking"`).
9. **Awards** (`Awards.tsx`, `id="awards"`).
10. **Farewell notes** (`FarewellNotes.tsx`, `id="notes"`): only when `publishedFarewellNotes` is non-empty.
11. **Workshop testimonial** (`id="workshop-note"`).
12. **Connect** (`Connect.tsx` + `ContactForm.tsx`, `id="contact"`): topic select, name, email, message; posts to `/api/contact`.

Header (`SiteHeader.tsx` → `Navbar.tsx`): links from `content/site.ts` `headerNav` (Work, Services, About, Academy) plus CTA "Let's talk" (`/#contact`). Footer (`SiteFooter.tsx` → `Footer.tsx`): "Site" and "Elsewhere" link columns, "Made with intent. Shipped with care."

## Content (edit these, not the components)

| File | Holds |
|---|---|
| `content/site.ts` | Name, URL, positioning, visa line, socials, header/footer nav, proof strip, experience, about, skills, speaking |
| `content/services.ts` | Services (`websites`, `ai-receptionist`, `automation`, `ai-front-desk`), audiences, process, FAQs. `tryNow` shows only when the bubble is on |
| `content/projects.ts` | All projects and categories (no paying clients yet; never word a project as client work) |
| `content/case-studies/*.ts` | `/work/[slug]` case studies (payzapp-cards, nourish, ai-job-assistant) |
| `content/courses.ts` | Academy courses |
| `content/resources.ts` | Toolkit resources |
| `content/awards.ts`, `content/testimonials.ts`, `content/contact.ts` | Awards, testimonials and farewell notes, contact topics |

### Live settings (no redeploy)

`lib/settings.ts` reads Supabase `public.site_settings` (single row): `phone`, `email`, `cal_link`, `resume_url`, `abn`, `availability`, `nourish_installs`. It's cached for 5 minutes and falls back to safe defaults if Supabase is unreachable.

## Front desk (summary; details in `docs/front-desk/`)

```
lib/desk/        config · db (withTenant, RLS) · ingest · retrieval · agent (prompt, turn, tools, guards)
                 integrations (Cal.com, Resend) · observability (Langfuse, redaction) · auth · dashboard · origin · ratelimit
supabase/migrations/   desk schema, desk_app role, RLS, match_chunks, phase 2/3 additions, retention functions
public/desk/widget.js  embeddable bubble (one script tag)
middleware.ts          embed CSP + dashboard session (matcher: /desk/embed, /desk/dashboard, /desk/login)
desk-data-example/demo-tutoring/   committed demo content · desk-data/harsh/ (gitignored)
demo-site/             generated static site for the demo (separate Vercel project)
evals/                 golden sets, runner, judge, simulated visitor, reports
```

### Commands

| Command | What |
|---|---|
| `npm run dev` / `build` / `lint` / `typecheck` / `test` | Usual |
| `npm run desk:migrate [-- --dry-run \| --yes]` | Apply `supabase/migrations` (Supabase CLI) |
| `npm run desk:seed` | Create or update tenants (keeps site keys) |
| `npm run desk:ingest -- --tenant <slug> [--dry-run]` | Chunk, embed and store content (skips unchanged pages) |
| `npm run desk:grant-owner -- --email <e> --tenant <slug>[,<slug>]` | Invite a dashboard owner |
| `npm run desk:revoke-owner -- --email <e> --tenant <slug>[,<slug>] \| all [--delete-login]` | Remove dashboard access (optionally delete the login) |
| `npm run desk:backfill-gaps` | Embed unanswered questions missing an embedding |
| `npm run demo-site:build` | Regenerate `demo-site/` from the demo markdown |
| `npm run eval -- --tenant <slug> [--label x] [--only ids] [--skip-booking] [--no-judge]` | Evals. **Costs money** (~US$0.45 per full run, mostly the judge; ~US$0.05 with `--no-judge`): check the budget first |

### Rules

- **Never commit or print secrets.** Values live in `.env.local` (gitignored); `.env.example` holds names only. When checking env vars, print only names or yes/no, never values, even on parse errors.
- `DESK_ADMIN_DATABASE_URL` and `DESK_APP_PASSWORD` are **laptop only**, never on Vercel. Request code uses only `DESK_DATABASE_URL` (`desk_app`, no BYPASSRLS).
- Desk code stays in the folders above. Shared site code may import desk code, never the other way round.
- Every decision, surprise or fix gets a one-line BUILD_LOG.md bullet: what we chose, why, and the number. Keep the log to about one page.
- Before starting a phase, report which docs are up to date or stale.
- OpenAI spend is capped per phase by Harsh: estimate before running evals or many chat tests.
- Test bookings go only to the hidden demo event (7522569) and are cancelled; the 20-min intro (7522568) is real.

## Environment variables

| Key | Where | Purpose |
|---|---|---|
| `RESEND_API_KEY` | `.env.local` + Vercel | Contact form and front desk owner emails |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `.env.local` + Vercel | Site settings, dashboard auth |
| `SUPABASE_SERVICE_ROLE_KEY` | `.env.local` + Vercel | Contact form logging; `desk:grant-owner` (laptop) |
| `OPENAI_API_KEY`, `DESK_DATABASE_URL`, `CAL_API_KEY`, `DESK_FROM_EMAIL`, `LANGFUSE_*`, `DESK_RATE_LIMIT_SALT` | `.env.local` + Vercel | Front desk runtime |
| `NEXT_PUBLIC_DESK_WIDGET_KEY` | `.env.local` + Vercel | Turns the chat bubble on (public site key) |
| `CRON_SECRET` | `.env.local` + Vercel (different values) | Protects the retention cron route |
| `DESK_ADMIN_DATABASE_URL`, `DESK_APP_PASSWORD` | `.env.local` only | Migrations, seed, ingest, tests |

The full list with descriptions is in `.env.example` and PLAN.md §13.

## Social links (`content/site.ts`)

| Platform | URL |
|---|---|
| LinkedIn | https://www.linkedin.com/in/code-life-with-harsh/ |
| GitHub | https://github.com/codelifewithharsh |
| Instagram | https://www.instagram.com/codelifewithharsh |
| YouTube | https://youtube.com/@codelifewithharsh |

## Build notes

- Run `npm run build` after layout, routing or middleware changes. Public pages should stay static (`○`); `/desk/*` and `/api/*` are dynamic.
- `tsc` can report errors from stale `.next/types` after files move; run `npm run build` once to regenerate them.
- `middleware.ts` uses the Node runtime (`export const config = { runtime: "nodejs" }`, Next 15.5) because it reads the database.
- `instrumentation.ts` starts Langfuse tracing; the import must stay inside `if (NEXT_RUNTIME === "nodejs")`, and the OTel packages are in `serverExternalPackages` (`next.config.ts`).
- AI SDK 7 is ESM-only and renamed several APIs (`system` → `instructions`, `onFinish` → `onEnd`, telemetry via `runtimeContext`). Check `node_modules/ai/docs/` before writing AI SDK code.
