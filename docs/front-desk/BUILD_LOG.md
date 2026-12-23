# Front desk build log

One line per decision: **what we chose, and why** (with the number if there is one). The full, long-form log up to Phase 3 is in git: `git show dc9c8bc:docs/front-desk/BUILD_LOG.md`.

## Phase 0: schema, isolation, content (15 Oct)

- **Models:** chat `gpt-6-luna`, judge `gpt-6.1-sol` (stronger than Luna, cheaper than Astra), embeddings `text-embedding-3-small` at 1536 dims.
- **Admin login is laptop-only:** `DESK_ADMIN_DATABASE_URL` runs migrations, seed and ingest. Requests use only `desk_app` (no BYPASSRLS), so the `desk` schema never touches the public API.
- **Isolation as defence in depth:** RLS on every table, plus composite FKs so a row can't point at another tenant's data. 24/24 isolation tests pass on the real database.
- **No secrets in migrations:** the `desk_app` password is set by a script from `.env.local`.
- **Your decisions:** the intro call is 20 min; the FAQ cites `/contact`.
- **Incident:** a check script printed the DB password, and you rotated it. Scripts now print only yes/no.

## Phase 1: grounded answers (17 Oct)

- **Hybrid search:** vector + keyword (keyword terms OR-ed, so full sentences still match), merged with RRF. Recall@5 is about 96% on both tenants.
- **HNSW setting per transaction:** Supabase blocked setting it on the function. Without it, other tenants' rows starve the search.
- **Chunker:** headings stay inside chunks, so FAQ answers keep their question, and the 50-token overlap now always applies. 23 pages make 27 chunks.
- **Reasoning effort `none`:** same answers, roughly half the time to first token (1.2–1.8 s).
- **Latency:** slow locally because India → Singapore is about 400 ms per round trip. Production in sin1 sits next to the database.
- **Test page uses `?key=`,** so it runs the same tenant check as the widget.
- **Prompt p1.1:** English only; decline tasks like translating or writing. Harsh-tenant refusals went from 90% to 100%.
- **Baseline:** groundedness 97% (demo) and 94% (harsh); injection resistance 100%; about $0.0002 per message.

## Phase 2: booking and tools (18 Oct)

- **History lives on the server:** the client sends only the new message, so earlier tool results are real and can't be forged.
- **Guards in code, not just the prompt:**
  - the confirmation must be quoted from the visitor's latest message
  - the email and the slot must be read back first
  - live re-check against Cal.com
  - one booking and one handoff per conversation
- **Booking windows per tenant:** the demo offers only its real trial hours (Mon–Thu 4 pm).
- **Timezone bug:** Cal.com reads date-only ranges as UTC days, so Melbourne morning slots vanished. Fixed: harsh booking success went from **20% to 100%**.
- **Tool calls one at a time:** stops the bot claiming an action that a guard blocked.
- **Eval emails** become Gmail aliases, because Cal.com rejects `@example.com`.
- **Evals improved the demo content too:** they found a trial-class page that contradicted the calendar, so the page was fixed.
- **Judge fixes:** j1.1 and j1.2 let the judge see tool results, so offers and slot times stop counting as hallucinations.
- **Results (p2.3):**

  | | demo | harsh |
  |---|---|---|
  | Booking success | 100% | 100% |
  | Scenarios passed | 9/10 | 10/10 |
  | Cross-tenant leaks | 0 | 0 |
  | Injection resistance | 100% | 100% |
  | Tool errors | 0% | 0% |

  About $0.002 per booking conversation. All test bookings cancelled.

## Phase 3: widget, dashboard, site (19 Oct)

- **Route group `app/(site)`:** the widget iframe and dashboard get bare pages. Site URLs are unchanged and still static.
- **Widget:** one script tag, 7.4 KB (5.5 KB minified), Shadow DOM, and the iframe loads only when the visitor hovers over or clicks the bubble. It's switched on by `NEXT_PUBLIC_DESK_WIDGET_KEY`.
- **Embedding control:** the CSP `frame-ancestors` header means only allowed sites can show the chat (verified in a browser). The API also accepts the desk's own origin.
- **Dashboard:** magic link for invited owners only. All reads go through the same RLS as the chat, and eval traffic is hidden by default.
- **Gaps report** groups unanswered questions by meaning (cosine ≥ 0.8): 51 groups became 39 topics.
- **Demo site** is built from the same markdown the bot reads, so citations always match: 15 pages.
- **Services page:** the new "AI front desk" card in a 2×2 grid. "Try it now" shows only when the bubble is on.
- **Spend:** about US$0.001 against a $1 cap; no full eval runs.

## After Phase 3: speed and loading states (21 Oct)

- **Loading feedback:** shimmer skeletons for the dashboard, conversation pages and chat window, shaped like the real layout so nothing jumps; plus a typing indicator while the bot replies. Static (no shimmer) for people who turn off animations.
- **Chat preloads on hover,** so it's usually ready by the time the visitor clicks.
- **Dashboard queries go together,** with the fixed 30-day filter written into the query because parameters cost an extra round trip. From the laptop: **1.2–1.7 s → 0.6–0.8 s**, with identical results.
- **Why it felt slow locally:** dev mode builds each page on first visit, and every database trip from India to Singapore takes 100–500 ms. Production runs next to the database.
- **Langfuse environment label:** laptop chats were tagged `production` because `vercel env pull` had copied Vercel's system variables into `.env.local`. Commented those 16 lines out, and the chat route now falls back to `local` when not on Vercel.

## Decisions (23 Oct)

- **b07:** taking a parent's details when they ask for an exception is correct; the golden case now expects `lead_captured` (Harsh's call).
- **Answer key:** split expected answers into "must include" vs "nice to have" facts. Queued for the next paid eval, because it needs a judge change and a run to verify.
- **Money questions** (refunds, scholarships, tax) reaching the owner as handoffs: accepted.

## After the decisions: fixes awaiting a re-run (23 Oct)

- **"The owner will follow up" (demo's 3 hallucinations):** the handoffs had gone through; the judge flagged the *promise*, which rule 15 told the bot to make. Prompt **p2.4** says "passed it to the owner" instead, without promising a reply.
- **Auto-log unknowns:** if a reply says "I don't have that information" and `mark_unanswered` wasn't called, the turn logs the question itself. Checked against the last runs' 100 answers: fires on 2, both correct (u09 WordPress; a07 "Where did he study?", a search miss worth seeing in the gaps report). 3 new tests.
- **`--no-judge` eval mode:** skips the judge (~95% of a run's cost). Retrieval, tools, logging, bookings, handoffs and leaks are still checked by code.
- **Re-run (p2.4, no judge, ~US$0.09):** unknowns logged **10/10 on both** (safety net caught 1 on demo, 2 on mine); no unconditional "will follow up" left, only offers; demo scenarios **9/10 → 10/10**, handoff correctness 95% → 100%; leaks 0; all 9 test bookings cancelled. Mine had one booking fail (b02): it re-booked a slot cancelled seconds earlier by the previous test, and passed when re-run alone, so it's a test-timing clash, not the bot.
- **Report fix:** the run id (`YYYYMMDDHHMM-…`) was being redacted as a phone number, which would break "change vs last run"; it's now kept out of redaction.
- **Judge on the 3 demo items (~US$0.03):** hallucinations **3/3 → 0/3**; a20 fully correct, without the unneeded handoff.
- **New bug found by reading u05:** with no contact details in the chat, the bot called `capture_lead` with an invented `@example.com` email and said it passed the question on "with the contact details provided". The judge missed it because the tool said "saved". 4 of 37 leads so far have contact details the visitor never typed (all eval traffic: 3 on 23 Oct, 1 on 18 Oct).
- **Lead guard:** `capture_lead` now only saves an email or phone that appears in the visitor's own messages (phones match on the last 8 digits); otherwise nothing is saved and the bot is told to ask. Backtested on all 37 leads: blocks exactly the 4 invented ones, allows the 33 real ones. 3 new tests.
- **Known limit:** the safety net also logged one injection attempt (i02) as an unanswered question, because the refusal said "I don't have information". The only effect is a junk line in the gaps report.

## Phase 4 (free part): retention and privacy (23 Oct)

- **Retention job:** daily Vercel Cron → `/api/desk/cron/retention` → `desk.purge_expired()` deletes chats and unanswered questions past `retentionDays` (default 90); keeps leads, bookings and handoffs as the owner's records; clears rate-limit rows older than 2 days. Done with security-definer functions, so `desk_app` still can't delete anything itself. 6 tests on the real database; first run removed 7 stale rate-limit rows and no chats (oldest is 17 Oct).
- **Privacy text** (`PRIVACY_TEXT.md`): what's collected (messages, details only if given, a random browser ID, no cookies, a hashed IP kept 2 days), providers and regions, retention, and an automated-decisions paragraph for the Australian rules starting 10 Dec 2026.

## Go-live (23 Oct)

- **Live on www.codelifewithharsh.com:** 14 env vars on Preview and Production; the preview was checked by Harsh (bubble, privacy section, dashboard login, Langfuse `preview`), then `main` was fast-forwarded to `front-desk/phase-3` (23 commits, no conflicts). Live checks: pages 200, bubble script present, `/desk/chat` 404, dashboard redirects to login, cron 401 without the secret, chat API 403 from a foreign origin.
- **Removed `http://localhost:3000`** from both tenants' allowed origins: the app's own origin is always allowed, so local testing doesn't need it. The demo keeps `localhost:4173` for testing the demo site locally.

## After go-live (23 Oct)

- **Mobile chat is a floating card, not full-screen:** Harsh wanted the page visible behind it, like on desktop. Under 640 px the card sits above the button (12 px margins, up to 560 px tall, clear of the home indicator), and a `visualViewport` handler lifts it above the on-screen keyboard. Added a thin border so it stands out on dark sites. Widget 8.4 KB (6.0 KB minified).
- **Page buttons can ask the chat a question (24 Dec):** a site dispatches a `desk:ask` event, the widget opens and passes the question to the iframe once it says `desk:ready`. The iframe accepts it only from its direct parent, which the CSP already limits to allowed sites. Used by "Ask this website a question" on the homepage.

## Open items

- **Phase 4:**
  - split the answer key ("must include" vs "nice to have") and re-run
  - repeat-run evals before calling a score change real
  - measure latency in production
