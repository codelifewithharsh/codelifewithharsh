# Island Beauty demo: context brief

Start-here file for a new Claude Code session. Read this, then CLAUDE.md, then the docs it points to.

> **Status (30 Oct 2026):** live at https://islandbeauty.codelifewithharsh.com (Vercel project `islandbeauty-site`, Cloudflare CNAME `islandbeauty` → `a5299726e756cbfb.vercel-dns-017.com`, DNS only). The public demo dashboard is at `https://www.codelifewithharsh.com/desk/showcase?key=pk_islandbeauty_123440b793dbe9bca10cb951`. Sections 1–5 are the original brief; **§6 (what Harsh decided) and §7 (what was built) override them** where they differ (no lead capture, no booking, no evals). This is the only doc changed for this project: decisions are logged in §8 here, not in BUILD_LOG.md.

## 1. The ask (Harsh's words, cleaned up)

> I want to build a front desk for **Island Beauty** (https://www.islandbeauty.in/, Shirley Setia's beauty brand), as a pitch demo.
>
> - **The agent:** a very cute shopping assistant with its own name and personality. It appears as a floating bubble like our current front desk widget, but cuter (generate a mascot or emoji icon if that helps). Clicking it opens a chat popup themed like the Island Beauty website.
> - **Its job:** answer questions about all their products, help customers pick the right product and nudge them towards buying. It should never talk someone out of a product. The main goal is to **capture as many leads as possible**.
> - **The demo site:** we can't add anything to their real website, so build a look-alike dummy site: a single page with 2–3 sections, enough to scroll. Deploy it at **islandbeauty.codelifewithharsh.com**.
> - **Uses:** pitch the demo to the Island Beauty team and Shirley Setia; make a video showing what I built for them; and replace the Northgate tutoring demo on my resume with this one.
>
> Please read this brief and the existing front desk code, think it through and give me a plan before writing code.

## 2. Decision: reuse the existing Supabase project (no new account)

The front desk is already **multi-tenant**: every table has `tenant_id` and is protected by row-level security (RLS) through the `desk_app` role. Island Beauty is just **one more tenant**. For example: slug `islandbeauty`, its own site key, allowed origin `https://islandbeauty.codelifewithharsh.com`, and content in `desk-data/islandbeauty/`.

Reusing the project avoids redoing migrations, roles, env vars on Vercel, Langfuse, cron and the dashboard. A tenant's data can be exported to its own Supabase project later if Island Beauty becomes a paying client and wants to own their data. Only then is a separate account worth the cost.

What this means in practice:
- **Chat API:** the existing `codelifewithharsh.com` deployment serves `/api/desk/chat` and `/desk/embed`.
- **The new subdomain:** it's only a static demo site plus the widget script, the same pattern as `demo-site/` (a separate Vercel project, with DNS in Cloudflare).
- **Dashboard:** add Harsh, and later Island Beauty if they want it, with `npm run desk:grant-owner -- --email <e> --tenant islandbeauty`.
- **Free tier:** the free Supabase tier is enough. A product catalogue is a few hundred KB of chunks.
- **OpenAI spend:** it comes out of the same account, so estimate it before ingesting or running evals (see the spend rule in CLAUDE.md).

## 3. What already exists to reuse

| Need | Existing piece |
|---|---|
| Tenants, keys, origins | `scripts/desk-seed.ts`, `lib/desk/config.ts`, `lib/desk/origin.ts`, `middleware.ts` (embed CSP) |
| Content → chunks → embeddings | `scripts/desk-ingest.ts`, `lib/desk/ingest/` (markdown files in `desk-data/<slug>/`) |
| Answering with sources | `lib/desk/retrieval/`, `lib/desk/agent/{prompt,turn,guards}.ts` |
| Tools | `lib/desk/agent/tools.ts`: `capture_lead`, `handoff_to_owner`, `mark_unanswered`, `check_availability`, `book_call` (booking is probably not needed here) |
| Bubble + chat UI | `public/desk/widget.js`, `app/desk/embed/` |
| Owner dashboard (leads, gaps, transcripts) | `app/desk/dashboard/`, `lib/desk/dashboard.ts` |
| Static demo site generator | `scripts/build-demo-site.ts` → `demo-site/` (Northgate tutoring); content in `desk-data-example/demo-tutoring/` |
| Evals | `evals/` (golden sets per tenant, runner, judge) |
| Docs to update | `docs/front-desk/BUILD_LOG.md`, `RESUME_KIT.md`, `INTERVIEW_PREP.html`, `docs/AI_FRONT_DESK.html`, `GO_LIVE.md` |

Likely new work (to confirm in the plan):
- **Per-tenant persona:** a cute name, voice and emoji style in the prompt, without breaking the existing guards.
- **Per-tenant widget theme:** colours, font, bubble icon or mascot, greeting and suggested questions. Today the widget looks the same for every tenant.
- **Lead-first flow:** ask for name plus WhatsApp or email at the right moment, for example after a recommendation, or to receive a routine, a restock alert or an offer. Check that `capture_lead` holds the right fields, such as product interest and skin type.
- **Product knowledge:** a markdown file per product or category (what it is, key ingredients, skin or hair type, how to use, price, link). Product cards in chat with a "Buy on islandbeauty.in" link to the real product page.
- **Demo site:** a single page with Island Beauty's look (hero, a product grid and one more section). The bubble is embedded.
- **Evals:** a small golden set for this tenant covering product facts, recommendations, lead capture, refusals and medical-type questions.

## 4. Rules for this demo

- **Make it clearly a concept demo, not their site.**
  - Add a small banner or footer: "Concept demo by Harsh Goyal, not affiliated with Island Beauty".
  - Add `noindex`.
  - No checkout, payments or logins. Buy buttons link to the real islandbeauty.in pages.
  - Don't copy their images wholesale. Use their public product facts, with placeholders or a few product images used only for the pitch.
- **Sales-positive but honest.**
  - Always guide the customer towards a product.
  - Never invent ingredients, claims, discounts, stock or prices that aren't in the content.
  - No medical claims.
  - Allergy, pregnancy or skin-condition questions get "patch test first" and "check with a dermatologist" advice, while still being helpful about the product.
- **Keep the existing guards:** answers come from sources only, with no invented contact details, and the injection guards stay.
- **Wording:** never describe this as client work. It's a self-initiated demo built for a pitch (CLAUDE.md rule for `content/projects.ts` and resume wording).
- **Secrets, spend and logging:**
  - Never print or commit secrets.
  - Estimate OpenAI spend before ingest, evals or bulk chat tests.
  - Log decisions in BUILD_LOG.md, one line each.
- **Before starting,** report which docs are up to date or stale (standing rule).

## 5. Open questions for Harsh (ask in the plan, don't guess)

1. **Agent name and mascot:** generate one, or does Harsh have one in mind? It must not be Tako, who is Harsh's own mascot.
2. **Lead capture:** WhatsApp number, email or both? Where do leads go: the dashboard plus an email to Harsh for now?
3. **Product scope:** the whole catalogue or the top 10–20 products? Prices in INR?
4. **Languages:** English only, or Hinglish too (their audience is Indian)?
5. **Video:** 9:16 faceless reel like the earlier ones (pipeline in `brag-output/`, gitignored), and how long?

## 6. Decisions (Harsh, 30 Oct 2026)

- **Agent:** **Isla 🐚**, "your ISLAND skin buddy". The name comes from ISLAND; the mascot is a little shell (`public/desk/islandbeauty/isla.svg`).
- **No lead capture, no handoff, no booking.** Instead Isla shares two buttons: the **ISLAND tribe** WhatsApp community (when it fits) and the **collaboration Google Form** (creator or brand collab questions). Unanswered questions still land in the dashboard gaps report, and every chat is a transcript there.
- **Content:** scraped from islandbeauty.in. Every citation and product link is a real islandbeauty.in URL.
- **Demo site:** a homepage look-alike (their fonts, colours, artwork and product images). Every other nav or product link opens the real site.
- **English only.** No evals for this tenant. The video comes later.
- **Docs:** don't change any other doc (interview prep, resume kit, AI_FRONT_DESK, BUILD_LOG…).
- **Deploy:** only after Harsh approves. Work stays on branch `islandbeauty-desk` until he approves a merge. Cloudflare DNS can be added in the built-in browser.

## 7. What was built

| Piece | Where |
|---|---|
| Scraper: products (`products.json` + product pages), FAQ, ingredients, our story, 4 policies, blog (atom), store highlights, images | `scripts/desk-scrape-islandbeauty.ts` → `desk-data/islandbeauty/` (gitignored), `islandbeauty-site/catalog.json`, `islandbeauty-site/{images,assets}/`, `public/desk/islandbeauty/` |
| Tenant `islandbeauty` (`calEventTypeId: null`, origins `https://islandbeauty.codelifewithharsh.com` + `http://localhost:4174`) | `scripts/desk-seed.ts` |
| **Shop mode** (`settings.mode: "shop"`): its own prompt (`SHOP_PROMPT_VERSION`), the same grounding, citation and injection rules | `lib/desk/agent/prompt.ts` (`buildShopInstructions`), `turn.ts`, chat route |
| Shop tools: `show_products` (cards from the catalogue in settings, so prices, images and links are always real), `share_link` (only links from settings; once per conversation unless asked), `mark_unanswered` | `lib/desk/agent/tools.ts` (`buildShopTools`) |
| Optional chat theme (colours, Manrope/Prata, avatar, greeting) + product cards + link buttons | `lib/desk/agent/tenant.ts` (`theme`, `links`, `catalog`), `app/desk/_components/ChatPanel.tsx`, `app/desk/embed/page.tsx` |
| Dashboard, shop view: stats (conversations, messages, product cards shown, tribe invites, collab shares, unanswered), most recommended products, gaps, conversations tagged products/tribe/collab, readable transcripts (no raw tool JSON). Bookings, Leads and Handoffs are hidden for shop tenants; other tenants are unchanged | `lib/desk/dashboard.ts` (`loadShopInsights`, `describeShopTool`), `app/desk/_components/{DashboardView,TranscriptView}.tsx` |
| **Showcase dashboard (no login):** `/desk/showcase?key=<site key>`, read-only, only for tenants with `showcaseDashboard: true`, eval traffic hidden, emails and phones redacted, dates in `settings.timezone` (Asia/Kolkata). Linked from a floating "See Isla's dashboard" button on the demo site | `app/desk/showcase/`, `lib/desk/showcase.ts` |
| Widget options: `data-icon` (mascot), `data-name`, `data-teaser` (pop-up line), `data-color`, `data-panel`, `data-border` | `public/desk/widget.js` |
| Look-alike homepage following the real one section by section (announcement bar, overlay header, hero + essentials on one beach photo, Dual Barrier Matrix, "More Than Skincare" banner, skin-story stamps, singles rail, marquee, founder story, video thumbnails, statement, combos rail, ISLAND Visa, blog notes, water footer), a floating "Concept demo" pill bottom-left, `noindex` + `robots.txt` | `scripts/build-islandbeauty-site.ts` → `islandbeauty-site/` (artwork in `assets/` + `manifest.json`) |

Harsh's and Northgate's front desks are unchanged: same prompt (`p2.4`), same tools, same widget and chat look (checked visually; 64 desk tests pass).

**Commands**
- `npm run desk:scrape-islandbeauty`: re-scrape (re-run when their site changes, then ingest).
- `npm run desk:seed`, then `npm run desk:ingest -- --tenant islandbeauty`.
- `npm run islandbeauty-site:build`: regenerate `islandbeauty-site/index.html` from the catalogue.
- Local: `npm run dev`, plus `npx serve@14.2.4 -l 4174 islandbeauty-site`. The page loads the widget from `localhost:3000` when it runs on localhost.

**Deploy (needs Harsh's approval):**
1. Merge or deploy the main app so `/desk/embed` and `/api/desk/chat` have shop mode and the Isla images.
2. Create a new Vercel project with root `islandbeauty-site/`, no build step, and the domain `islandbeauty.codelifewithharsh.com`.
3. Add a Cloudflare CNAME `islandbeauty` → `cname.vercel-dns.com` (DNS only).
4. Optionally remove `http://localhost:4174` from the tenant's origins.

## 8. Decisions log (one line each)

- Shop mode is a tenant setting, not a fork: the same pipeline (retrieval, citations, guards, dashboard) with a different prompt and tool set. Existing tenants don't change.
- Product cards come from a catalogue in tenant settings, filled by the scraper. The model passes only handles, and unknown handles are dropped, so it can't invent a price or link.
- Card images are served by the main app (`/desk/islandbeauty/*.jpg`) because the chat iframe runs on its origin. The demo site has its own copies.
- Each product's markdown starts with one summary line (pitch, size, "Suitable for", price, link). Without it, Isla missed "acne-prone" because the chips were spread over separate lines.
- Prompt `s1.1`: state the listed offers plainly. Isla was hedging ("I don't have enough information to confirm…"), which also logged false gaps.
- Prompt `s1.2`: never say "sources" to visitors; no gap logging after an answer, an order redirect or a manipulation attempt; coupon requests get "offers apply automatically at checkout".
- `share_link` is limited to once per conversation in code, not just in the prompt: the model offered the tribe link twice in a row.
- Ingest: 27 documents, 110 chunks, about US$0.001. Manual chat tests cost about US$0.01 in total.
- Found on their site (useful for the pitch): the FAQ says `support@islandbeauty.com`, but the policies say `care@islandbeauty.in`. The homepage grid shows "10% off" prices that aren't in the page HTML (added by JavaScript), so Isla quotes the product-page prices.
- Homepage v2 (Harsh: "not looking like the official one"): rebuilt to the real page's 14 sections, with sizes measured at 1440px (title Manrope 170px, Prata 54px headings, 80px gutters). Card badges, subtitles and ratings are copied from their homepage (`MERCH` in the build script).
- The hero bottle was stretched: global `img { max-width: 100% }` without `height: auto` kept the 1049px height attribute. Fixed with `height: auto` and the real 713×1069 size.
- The demo notice moved from a top bar to a floating pill bottom-left (Isla is bottom-right). It shows the full text on desktop and collapses to "Concept demo" (tap to expand) on phones.
- Artwork: photos saved as JPEG; transparent art and the CBM animation as WebP (13.7 MB GIF → 2.2 MB). 4 MB in total.
- The cards show product-page prices (₹749 etc.). Their homepage shows "10% off" singles prices added by JavaScript, which Isla can't see, so the page and Isla stay consistent.
- The pitch dashboard is a read-only showcase at `/desk/showcase?key=<site key>`, not the owner dashboard with a shared login. There are no accounts or emails to hand out, and it can't edit anything. It reuses the public site key, so it needs no migration or extra secret, and it's opt-in per tenant (`showcaseDashboard`). Harsh's own key returns 404 there.
- Because anyone on the demo site can open it, the showcase hides emails and phone numbers, and Isla's chat header says "demo chats appear on a public dashboard".
- Harsh also has the full owner dashboard for `islandbeauty` (`desk:grant-owner`), where it sits next to his own tenant.
- Test data cleared twice (8 + 4 conversations, 8 + 3 gaps), so the dashboard starts empty for the pitch.
- Prompt `s1.3`: an offers question counts as answered once the offers are listed. One phrasing ("What discounts do you have today?") still sometimes logs a gap; it's left as a known quirk.
- Deployed 30 Oct: main app via push to `main`; demo site via `vercel deploy --prod --cwd islandbeauty-site` (redeploy the same way after `npm run islandbeauty-site:build`). Vercel's automatic certificate hadn't arrived after 10 minutes; `vercel certs issue islandbeauty.codelifewithharsh.com` fixed it in about 20 seconds. Test chats deleted after the live check.
