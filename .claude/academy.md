## Context

This is my personal Next.js site on Vercel. Current state:

- `/academy` — currently holds the **AI Basics masterclass** content (built recently)
- `/academy/kids` — the AI course for kids aged 12–15

I'm launching a new, higher-priority product: an **AI masterclass for product managers**. It needs to become the default academy page.

Before writing code, read the existing codebase and tell me the conventions you found — Tailwind config, colour tokens, typography scale, component patterns, nav and footer components. **Match them exactly. Do not introduce a new design system.** This page must look like it was always part of this site.

## Task 1 — Restructure routing

- **Move all current `/academy` content to `/academy/basics`.** Nothing lost, fully working, all internal links updated.
- Leave `/academy/kids` exactly as it is.
- Build a **new `/academy`** for the PM masterclass. Content spec below.
- Near the bottom of the new `/academy`, add two small quiet cards linking to the other two courses — a footnote row, not competing CTAs:
  - *"New to AI? Start with the AI Basics masterclass →"* → `/academy/basics`
  - *"Looking for the course for kids aged 12–15? →"* → `/academy/kids`
- Add redirects so no existing link breaks.

## Task 2 — Build the new `/academy` page

---

## PAGE CONTENT

### Hero

**Eyebrow:** AI MASTERCLASS FOR PRODUCT MANAGERS

**Headline:** Close the gap between you and your engineers.

**Subheadline:** Read your own codebase, understand what's actually being built, and learn to ship — without writing code.

**Meta line:** One live session · 2.5 hours · Recording included · ₹499

**Primary CTA:** Reserve your seat — ₹499
**Secondary CTA (text link):** See the full breakdown ↓

**Image:** My photo from the assets folder — the one holding a mic. Place it in the hero with real visual weight, beside or behind the headline. Soft rounded corners or a clean mask, nothing heavy. It should read as a real person who teaches, not a stock headshot.

### Section 2 — The problem

Headline: **You use AI every day. Nobody ever trained you.**

Four stat blocks in a row (stack on mobile):

- **98%** — of PMs use AI at work, around 11 times a day
- **39%** — have had any job-specific AI training
- **78%** — already use AI agents — most can't define one
- **66%** — use AI tools their company hasn't approved

Below, one paragraph:

> You guess at complexity. You take engineering's word for the timeline. You've sat through meetings nodding at "RAG" and "evals" hoping nobody asks you to explain them. None of that is a knowledge problem — it's that nobody ever showed you how any of it works.

### Section 3 — Why now

Headline: **The window is open, and it's closing.**

Four rows:

- India has roughly **4,000–5,500 open AI PM roles** and only **1,500–2,500 people** who can fill them
- Senior PMs with AI skills earn **₹15–25L more** than PMs without
- That premium is expected to **compress 25–40% within about 18 months** as more PMs upskill
- What keeps the premium isn't a certificate — it's **being able to show you've actually built something**

### Section 4 — Who this is for / not for

Two columns.

**This is for you if:**
- You're a working product manager and AI has moved faster than your role
- You want to read your own codebase instead of guessing what's in it
- You're tired of nodding along to terms you can't define
- You want to build a prototype without waiting three sprints for engineering

**This is not for you if:**
- You already write production code
- You want a certificate without doing the work
- You're looking for "make money with AI" content

### Section 5 — What we cover

Present as timed blocks. Do not hide this behind a form — the detail *is* the pitch.

**Opening — 6 min**
Who I am, what I will and won't teach, how I actually use AI daily, and exactly what you'll walk away knowing.

**Foundations + Jargon — 25 min**
Myth-busting, not basics. Why AI hallucinates. Why the same prompt gives different answers, and what that breaks in your acceptance criteria. Then every term decoded with real company examples: RAG, embeddings, fine-tuning, MCP, agents, evals, context engineering.

**Claude in depth — 22 min**
Projects, Artifacts, Memory, file analysis, connectors. Building your own Skills. Generating slide decks you can edit in Canva. Context and compacting. Scheduled routines. And how to stop running out of your usage limits.

**Claude Code — the developer gap — 60 min**
The main event. VSCode, GitHub and the terminal, demystified. Ask a real repository questions in plain English. Read a pull request without asking an engineer. Get honest complexity estimates from real code. Generate documentation from a codebase. Make a change and ship it. Then build a site from scratch — design references, a Supabase backend, deployed live.

**Becoming an AI PM — 10 min**
What the role actually is: evals, guardrails, defining acceptable failure. The real market numbers. What to learn next, in order.

**Where this goes next — 5 min**
Harness engineering, loop engineering, and how companies like Stripe are running AI agents in production today.

**Q&A — 20 min**
Bring your actual problems. We'll work through them live.

### Section 6 — What you'll leave knowing how to do

Card grid:

- **Read a codebase** and ask it questions in plain English
- **Make a change in a repo** and ship it
- **Build and deploy** your own app or site
- **Define every AI term** you've been nodding along to
- **Use Claude properly** — and stop hitting your limits
- **Prototype without engineering** — and know where the honest limits are

Below the grid: *You'll watch every one of these done step by step, and leave knowing how to do it yourself.*

### Section 7 — The guarantee

Own section, real visual weight.

**Heading:** Don't like it? 100% refund.

**Body:** No form, no questions, no conditions. Message me after the session and I'll send the money back — and you keep the recording. I'd rather refund you than have you sit through something that wasn't useful.

### Section 8 — Who's teaching

Use my photo again here.

**Heading:** I'm not an AI guru. I'm an engineer who does this every day.

**Body:**

I'm Harsh Goyal — software engineer at Zeta, and a BITS Pilani graduate.

I'm the solo founder of Nourish, an AI-powered nutritionist I built end to end. I've shipped apps used by **over 10 million people**, including the cards module for PayZapp. I've built AI agents on n8n — one of them is featured on n8n's own website. And I build client-facing websites in under four hours.

That's what I'm teaching: not theory, and not a list of tools you'll never open. The actual workflow I use to build and ship things.

**Credential strip:** BITS Pilani · SDE-2 at Zeta · Solo founder, Nourish · 10M+ users shipped

### Section 9 — Details

- **Format:** One live session on Zoom
- **Duration:** 2.5 hours including Q&A
- **Recording:** Shared with everyone, whether you attend or not
- **Price:** ₹499
- **Seats:** Limited
- **Includes:** Prompt pack · jargon one-pager · full recording · certificate

**CTA:** Reserve your seat on WhatsApp

### Section 10 — FAQ

Accordion:

- **Do I need to know how to code?** No. Nothing in the session requires you to write code.
- **What if I can't attend live?** The full recording goes to everyone within 24 hours.
- **Do I need access to my company's code?** No. All demos run on my own public repositories, and you'll be able to follow along.
- **Is it safe to use these tools with company code?** There's a dedicated section on exactly this — what's usually already approved, and what should never be pasted into a consumer AI tool.
- **How do I pay?** Message me on WhatsApp. I'll send a UPI link and the Zoom details.
- **What if I don't like it?** 100% refund. Keep the recording.

### Section 11 — Final CTA

**Heading:** Seats are limited so I can actually answer your questions.
**Body:** Message me on WhatsApp and I'll send you the details.
**Button:** Message on WhatsApp

### Section 12 — Other courses

Two small quiet cards, footnote-sized:
- *New to AI? Start with the AI Basics masterclass →* → `/academy/basics`
- *Looking for the AI course for kids aged 12–15? →* → `/academy/kids`

---

## DESIGN DIRECTION

**Reference:** Stripe, Linear, Maven. Editorial, confident, restrained. **Not** an Instagram course landing page.

- Generous whitespace. Don't compress everything above the fold.
- Strong typographic hierarchy — big confident headlines, comfortable 16–18px body, high contrast.
- **One** accent colour for CTAs and key numbers, pulled from the existing site palette.
- Mobile-first. Test every section at 375px.
- Subtle motion only — gentle fade or slide on scroll. Nothing looping.
- The stat blocks, the market numbers, and the guarantee should be the three strongest visual moments after the hero.

**Do NOT include:**
- Countdown timers or fake urgency
- Struck-through prices or fake discounts
- Glowing robots, neural network graphics, circuit patterns, purple-blue "AI" gradients
- Fake testimonials or empty placeholder review cards — I have none yet, and empty ones are worse than none
- "Limited time offer" banners, emoji section headers, auto-playing anything

## TECHNICAL REQUIREMENTS

- Match existing framework, styling and component conventions exactly
- `next/image` for all images with proper `width`/`height`/`alt`, priority on the hero
- All WhatsApp CTAs use a click-to-chat link with pre-filled text:
  `https://wa.me/917717418723?text=Hi%20Harsh%2C%20I%20want%20to%20join%20the%20AI%20masterclass%20for%20PMs`
- Page metadata: title, description, OpenGraph tags and an OG image so it previews well on WhatsApp and LinkedIn
- Semantic HTML, correct heading order, accessible accordion, visible focus states
- No layout shift — explicit dimensions on all images
- Lighthouse 95+ on performance and accessibility
- Keep copy editable — pull page content into a structured constants file rather than hardcoding strings through JSX
- Leave a clearly marked placeholder section for a **video embed** and for **testimonials**, both commented out, so I can switch them on after the first session

## ALSO ADD

Create these if they don't exist. Simple and honest, matching site styling — I'll fill in specifics:

- `/terms`
- `/privacy`
- `/refund-policy`
- `/contact`

## HOW TO WORK

1. First read the codebase and tell me the conventions you found and how you plan to structure this. Wait for my go-ahead.
2. Move the current `/academy` content to `/academy/basics` and verify it still works, including all internal links.
3. Then build the new page section by section, showing me each as you go.
4. Flag anything in my copy you think weakens the page. I'd rather hear it than ship it.