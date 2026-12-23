# Project guide: what everything does

A plain-English map of this project: what each folder is for, and what each file does. There's no code in here. The aim is that you can explain the project to anyone.

---

## The big picture

This one project contains two things:

1. **Your website** (codelifewithharsh.com). It holds your portfolio, services, work, academy and contact form.
2. **The AI front desk.** This is a chat assistant that sits on a business's website. It answers questions only from that business's own pages and shows where each answer came from. It can also book calls, take down enquiries and pass tricky conversations to the owner. One system serves many businesses ("tenants"), and each business's data is kept completely separate. Right now there are two tenants: **you**, and **Northgate**, a fictional tutoring business used as a demo.

**Where things live:**
- The website and the front desk both run on **Vercel**, in Singapore.
- The data is in **Supabase**, a hosted database, also in Singapore.
- The AI is **OpenAI**.
- Bookings go through **Cal.com**.
- Emails go out through **Resend**.
- **Langfuse** records what the AI did on each message, so problems can be investigated.

---

## Top-level folders at a glance

| Folder | In one line |
|---|---|
| `app/` | Every page and web address of the site and the front desk |
| `components/` | The building blocks the website pages are made of (header, hero, cards…) |
| `content/` | The words and facts shown on the website. Edit these to change text |
| `lib/` | The "engine room": behind-the-scenes logic. `lib/desk/` is the whole front desk brain |
| `supabase/` | Instructions that set up the database tables |
| `scripts/` | Tools you run from your laptop (load content, create businesses, invite owners…) |
| `evals/` | The front desk's exam: test questions, an AI marker and score reports |
| `desk-data-example/` | The demo business's website pages, which the bot learns from |
| `desk-data/` | Your own pages for the bot to learn from. Kept private, not in git |
| `demo-site/` | The demo business's actual website (demo.codelifewithharsh.com) |
| `public/` | Files served as-is: images, your resume PDF, the chat bubble script |
| `docs/` | Documentation (this file, the plan, the architecture and the build log) |

---

## `app/`: the pages

Each folder here is a web address. For example, `app/(site)/services` is the `/services` page.

### Website pages: `app/(site)/`
The brackets in the name don't appear in the web address. The folder just groups every page that shares the normal site look (header, footer, colours).

| File | What it does |
|---|---|
| `layout.tsx` | The frame around every site page: header, footer, and the chat bubble (only once it's switched on) |
| `page.tsx` | The homepage. It stacks the sections, from Hero through to Connect |
| `about/page.tsx` | Your story, experience, skills, awards and talks |
| `services/page.tsx` | Services and pricing, a cost estimator, how you work, FAQs, example projects |
| `work/page.tsx`, `WorkGrid.tsx` | The projects page, with filter buttons |
| `work/[slug]/page.tsx` | One case-study page, which is reused for every project |
| `academy/page.tsx` | Your AI workshops |
| `toolkit/page.tsx` | Free AI resources |
| `contact/page.tsx` | The contact form page |
| `resume/route.ts` | Sends visitors straight to your current resume file |
| `privacy`, `terms`, `refund-policy` | Legal pages |
| `nourish-privacy`, `nourish-delete-account` | Pages the Play Store requires for your Nourish app |
| `*/opengraph-image.tsx` | Generates the preview image shown when a link is shared on LinkedIn or WhatsApp |

### Site-wide files in `app/`
| File | What it does |
|---|---|
| `layout.tsx` | The outermost shell of every page: font, page titles, visitor analytics |
| `globals.css` | The site's colours, font and small animations |
| `sitemap.ts`, `robots.ts` | Tell Google which pages exist and may be listed |
| `icon.png`, `opengraph-image.tsx` | The browser-tab icon and the default share image |

### Behind-the-scenes endpoints: `app/api/`
These are addresses the browser talks to without you seeing a page.

| File | What it does |
|---|---|
| `api/contact/route.ts` | Receives the contact form, filters out spam bots, saves the message and emails it to you |
| `api/desk/chat/route.ts` | The front door for every chat message. It checks which business it's for and whether the visitor is sending too much, then hands over to the AI and streams the reply back word by word |
| `api/desk/cron/retention/route.ts` | The daily clean-up. Vercel calls it every night with a secret password; it deletes chats older than 90 days and old spam-protection counters |

### Front desk pages: `app/desk/`
These pages have no website header or footer.

| File | What it does |
|---|---|
| `embed/page.tsx` | The chat window that opens inside the bubble on a business's site |
| `chat/page.tsx` | A full-page chat for testing. It's hidden on the live site |
| `_components/ChatPanel.tsx` | The chat window itself (messages, sources, typing box), shared by the two pages above |
| `login/page.tsx`, `LoginForm.tsx` | Business-owner sign-in: type your email, get a login link |
| `auth/callback`, `auth/signout` | Finish signing in from the email link; sign out |
| `dashboard/page.tsx` | The owner's dashboard: counts, questions the bot couldn't answer, bookings, enquiries, handoffs, recent chats |
| `dashboard/conversations/[id]/page.tsx` | Read one full chat |

---

## `components/`: website building blocks

Each file is one visible piece of the site.

| File | What it is |
|---|---|
| `Navbar.tsx` | The top menu |
| `SiteFooter.tsx`, `Footer.tsx` | The bottom links |
| `Hero.tsx`, `Wallet.tsx` | The top of the homepage: headline, buttons, availability, and the wallet of project cards |
| `Statement.tsx` | Your results, listed like a bank statement |
| `Projects.tsx`, `WorkVisuals.tsx`, `ProjectCard.tsx` | Featured projects, their artwork, and the cards on the Work page |
| `FrontDesk.tsx`, `AskButtons.tsx`, `ChatExample.tsx` | The "Ask this website a question" section, whose buttons open the chat |
| `ServicesTeaser.tsx`, `Estimator.tsx` | The services preview; the price estimator on the Services page |
| `About.tsx`, `Timeline.tsx` | The short "about" section and your work history |
| `FarewellNotes.tsx`, `Testimonials.tsx` | Notes from colleagues and workshop feedback |
| `Connect.tsx`, `ContactForm.tsx` | The "let's talk" section and its form |
| `BrandMark.tsx`, `icons.tsx`, `LiteYouTube.tsx`, `theme.ts` | Small reusable pieces: logo, icons, a fast-loading YouTube player, and each project's colour |

---

## `content/`: the website's words

To change what the site *says*, edit these files rather than the components.

| File | Holds |
|---|---|
| `site.ts` | Your name, tagline, socials, menus, experience, about text, skills, talks |
| `services.ts` | The four services, prices, process steps and FAQs |
| `projects.ts` | Every project shown on the Work page |
| `case-studies/` | The long write-ups (AI front desk, PayZapp cards, Nourish, AI job assistant) |
| `courses.ts`, `resources.ts` | Academy courses; toolkit resources |
| `awards.ts`, `testimonials.ts`, `contact.ts` | Awards; feedback and farewell notes; contact form topics |

Some details, like your phone, email, availability and Nourish install count, live in the database instead. You can change those without redeploying. `lib/settings.ts` reads them.

---

## `lib/`: the engine room

### Website helpers
| File | What it does |
|---|---|
| `settings.ts` | Fetches the live settings (phone, email, availability…) from the database, with safe fallbacks |
| `og.tsx` | Shared design for the link-preview images |
| `jsonld.tsx` | The hidden facts search engines read (who you are, your services) |
| `fonts.ts`, `price.ts`, `estimate.ts` | The site's font; price wording; the estimator's sums |
| `supabase/server.ts` | The website's connection to the database |

### `lib/desk/`: the front desk brain

| File / folder | What it does |
|---|---|
| `config.ts` | The settings sheet: which AI models to use, limits, how many sources to fetch |
| `db.ts` | The database connection. **Every read is locked to a single business**, so one business can never see another's data |
| `auth.ts` | Checks who's signed in to the dashboard and which businesses they own |
| `origin.ts` | Decides which websites are allowed to show a business's chat bubble |
| `ratelimit.ts` | Stops one person (or a bot) from sending hundreds of messages and running up costs |
| `dashboard.ts` | Gathers the numbers and lists for the dashboard, and groups similar unanswered questions together |

**`ingest/`: teaching the bot a business's content**
| File | What it does |
|---|---|
| `loader.ts` | Reads the business's pages from a folder |
| `chunker.ts` | Cuts each page into bite-sized pieces, keeping headings so each piece makes sense alone |
| `embedder.ts` | Turns each piece into a "meaning fingerprint", so it can be found by meaning rather than exact words |

**`retrieval/`: finding the right information for a question**
| File | What it does |
|---|---|
| `query.ts` | Works out what to search for. For follow-ups like "and on Saturdays?", it includes the previous question |
| `search.ts` | Finds the 5 best-matching pieces, searching by meaning *and* by keywords |
| `citations.ts` | Numbers the sources so answers can show "[1]" links back to the real page |

**`agent/`: the assistant itself**
| File | What it does |
|---|---|
| `prompt.ts` | The assistant's rulebook: only answer from the sources, cite them, stay polite, English only, never promise outcomes |
| `tenant.ts` | Loads a business's own details: assistant name, booking label, opening hours |
| `turn.ts` | Runs one round of conversation: load the chat so far, find info, ask the AI, save the reply |
| `tools.ts` | The five actions the assistant can take: check free times, book a call, save an enquiry, hand over to the owner, and note a question it couldn't answer |
| `guards.ts` | Safety checks written in code. For example, it won't save an enquiry with contact details the visitor never typed, and it won't book unless the visitor clearly said yes and the email and time were read back to them |

**`integrations/`: talking to outside services**
| File | What it does |
|---|---|
| `cal.ts` | Talks to Cal.com: free slots, making and cancelling bookings, and getting time zones right |
| `email.ts` | Emails the owner about new enquiries, bookings and handoffs |

**`observability/`: watching what happens**
| File | What it does |
|---|---|
| `langfuse.ts` | Sends a record of each message to Langfuse: what was searched, what the AI said, the time taken, the cost |
| `redact.ts` | Hides emails and phone numbers in those records |

**`__tests__/`:** automatic checks. For example, "business A can never read business B's data", "the chunker keeps headings", and "a booking without a clear yes is refused". There are 90 tests.

---

## Root-level files

| File | What it does |
|---|---|
| `middleware.ts` | Runs before certain pages load. It tells browsers which sites may show the chat window, and keeps dashboard logins fresh |
| `instrumentation.ts` | Switches on Langfuse recording when the server starts |
| `next.config.ts` | Settings for Next.js, the framework the site is built with |
| `vercel.json` | Tells Vercel to run the server in Singapore, next to the database |
| `package.json` | The list of libraries the project uses, and the shortcut commands (`npm run …`) |
| `.env.example` | The names of the secret keys needed. The real values live in `.env.local`, which is never shared |
| `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.mts` | Tool settings (type checking, code style, CSS, tests). You rarely need to touch these |
| `CLAUDE.md`, `AGENTS.md` | Instructions for AI coding assistants working on this repo. `AGENTS.md` is an older copy |
| `README.md` | Quick setup notes |
| `design-system.md`, `academy.md` | Design references and the original academy page brief |

---

## `supabase/`: the database setup

| File | What it does |
|---|---|
| `site_settings.sql` | Creates the website's live-settings table |
| `migrations/…desk_schema.sql` | Phase 0: creates the front desk tables (businesses, pages, pieces, chats, bookings, leads…) and the rule that each business sees only its own rows |
| `migrations/…desk_match_chunks.sql` | Phase 1: the search that combines meaning and keywords |
| `migrations/…desk_phase2.sql` | Phase 2: extra columns for saved tool results, booking status, test-vs-real data |
| `migrations/…desk_phase3.sql` | Phase 3: dashboard owners, looking up a business by its bubble key, and fingerprints for unanswered questions |
| `migrations/…desk_retention.sql` | The clean-up: deletes chats and unanswered questions past each business's retention period (90 days by default), keeps enquiries and bookings, and clears old spam-protection counters |

---

## `scripts/`: laptop tools

You run these from your laptop. They're never part of the live website.

| Script | Command | What it does |
|---|---|---|
| `desk-migrate.ts` | `npm run desk:migrate` | Applies database changes |
| `desk-role-password.ts` | `npm run desk:role-password` | Sets the password for the website's limited database user |
| `desk-seed.ts` | `npm run desk:seed` | Creates or updates the businesses and their settings |
| `desk-ingest.ts` | `npm run desk:ingest` | Teaches the bot a business's pages. Unchanged pages are skipped |
| `desk-grant-owner.ts` | `npm run desk:grant-owner` | Gives someone access to a business's dashboard |
| `desk-revoke-owner.ts` | `npm run desk:revoke-owner` | Takes that access away again: from one business, from all of them, or deletes the login entirely |
| `desk-backfill-gaps.ts` | `npm run desk:backfill-gaps` | Adds fingerprints to old unanswered questions so they can be grouped |
| `build-demo-site.ts` | `npm run demo-site:build` | Regenerates the demo website from the demo pages |
| `lib/admin-db.ts` | — | Shared "admin" database connection for these scripts (laptop only) |

---

## `evals/`: the front desk's exam

| File | What it does |
|---|---|
| `golden/*.jsonl` | The question bank for each business: normal questions, ones it should refuse, trick attempts and booking conversations, each with the expected answer |
| `run.ts` | Runs the whole exam (`npm run eval`). **This costs money**, about US$0.45 per run, or about US$0.05 with `--no-judge` (skips the AI marker) |
| `lib/judge.ts` | A stronger AI that marks each answer: correct? backed by the sources? made anything up? |
| `lib/simulate.ts` | A second AI that plays a website visitor trying to book, to test full conversations |
| `lib/crosstenant.ts` | Tries to make one business's bot reveal another business's info. It should always fail |
| `lib/golden.ts`, `lib/report.ts` | Read the question bank; write the score reports |
| `reports/` | Saved score reports from each run, so changes can be compared |

---

## Content and demo folders

| Folder | What it is |
|---|---|
| `desk-data-example/demo-tutoring/` | The 15 pages of Northgate, the fictional tutoring business: fees, timetable, trial class, FAQs… The bot learns from these |
| `desk-data/harsh/` | Your own pages for your bot to learn from. Kept private on your laptop |
| `demo-site/` | The demo business's website, built automatically from those 15 pages so that the bot's source links always match. It's hosted separately at demo.codelifewithharsh.com |
| `public/desk/widget.js` | The chat bubble. A business pastes one line on its site and the bubble appears; the chat starts loading only when the visitor hovers over the bubble, with a shimmering placeholder until it's ready |

---

## `docs/`

| File | What it is |
|---|---|
| `PROJECT_GUIDE.md` | This file |
| `front-desk/INTERVIEW_PREP.html` | Interview prep: every resume term explained (what, how, why), hard questions, limits, numbers |
| `front-desk/RESUME_KIT.md` | Resume bullets, skills and LinkedIn entries, with the evidence for every number |
| `front-desk/FUTURE.md` | Work on hold because it costs OpenAI money, with costs and commands |
| `front-desk/REEL_BRIEF.md` | Brief for writing the 90-second Instagram reel: facts, screens to record, structure |
| `front-desk/PRIVACY_TEXT.md` | Copy-paste privacy wording for any site running the chat: what's collected, where, for how long |
| `AI_FRONT_DESK.html` | **The one doc:** product, architecture, RAG, guardrails, security, evals, observability, stack and glossary on one page |
| `SYSTEM_MAP.html` | The whole system as diagrams, end to end. Open it in a browser |
| `front-desk/PLAN.md` | The original plan and the phases, plus what changed along the way |
| `front-desk/ARCHITECTURE.md` | How the front desk works, with diagrams |
| `front-desk/BUILD_LOG.md` | A one-page record of the decisions and results |
| `front-desk/EVALS_STORY.md` | The evals story: what they are, how they ran, what they caught, the results |
| `front-desk/EVALS_STORY.html` | The same story as a visual page with charts. Open it in a browser |
| `front-desk/GO_LIVE.md` | Your step-by-step checklist for putting the front desk live |

---

## The story of one chat message

This is the easiest way to explain the whole system:

1. **A visitor types** in the bubble (`widget.js` → `embed` page → `ChatPanel`).
2. **The front door** (`api/desk/chat`) checks the business key and the website, and makes sure the visitor isn't spamming.
3. **The search** (`retrieval/`) finds the 5 most relevant pieces of that business's pages, and only that business's (`db.ts`).
4. **The assistant** (`agent/turn.ts`) gets the rulebook, the pieces and the chat so far, and writes an answer with numbered sources.
5. **If an action is needed**, such as booking or saving an enquiry, it uses a tool (`tools.ts`). The safety checks (`guards.ts`) make sure the visitor really agreed, then Cal.com books the call and the owner gets an email.
6. **Everything is saved** to the database and recorded in Langfuse, with personal details hidden.
7. **The owner sees it** on the dashboard: the chat, the booking, and any questions the bot couldn't answer, so they can add that info to their pages.
