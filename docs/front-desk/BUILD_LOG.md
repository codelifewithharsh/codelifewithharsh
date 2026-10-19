# Front desk build log

Format per entry: **What happened / What we chose / Why / Number** (if there is one).

---

## Phase 0

### 2026-10-15: Aborted Sydney migration cleanup
- **What happened:** The Sydney migration was called off before Step 1. Only read-only checks ran. The Singapore project (`lmstapmpkehawbvmzemv`) reports `ACTIVE_HEALTHY`, and nothing was paused or dumped. `supabase-migration/` was never created.
- **What we chose:** Gitignore `supabase-migration/` and `supabase/.temp/` anyway. No other migration-related changes to revert.
- **Why:** Rule 2. Belt and braces in case the migration is resumed later.
- **Number:** 0 dumps on disk. Old project untouched.

### 2026-10-15: `.env.local` overwritten by `vercel link`
- **What happened:** Running `vercel link` at 12:52 replaced `.env.local` with Development env vars only. The four site keys exist in Vercel for Preview and Production, not Development, so they disappeared locally.
- **What we chose:** Left restoring them to Harsh. Pulling secrets to disk was blocked for the agent, as it should be.
- **Why:** Rule 2 and the "never handle secrets" rule.
- **Number:** 4 keys missing locally (still safe in Vercel).

### 2026-10-15: Chat model
- **What happened:** The OpenAI model page lists GPT-6 Luna as `gpt-6-luna` (single snapshot; 1.05M context; $0.10 input and $0.50 output per 1M tokens).
- **What we chose:** `deskConfig.models.chat = "gpt-6-luna"` in `lib/desk/config.ts`.
- **Why:** Locked decision. Confirmed against developers.openai.com.
- **Number:** n/a.

### 2026-10-15: Embedding model
- **What happened:** OpenAI's embeddings guide still lists `text-embedding-3-small` as the current small model (1536 default dims, 8192 max input).
- **What we chose:** `text-embedding-3-small` at 1536 dims, pinned in config and in `vector(1536)` in the migration.
- **Why:** Locked decision ("current small model"). Full dims for now; shortening is a later experiment.
- **Number:** 1536 dims.

### 2026-10-15: Judge model
- **What happened:** The plan needs a judge stronger than Luna. OpenAI lists `gpt-6-astra` (most capable) and `gpt-6.1-sol` ("near-Astra at a lower cost").
- **What we chose:** `gpt-6.1-sol`.
- **Why:** Stronger than Luna, cheaper than Astra, and judges run on every eval item.
- **Number:** n/a. Calibrate against 40 hand labels later.

### 2026-10-15: `@types/node` 20 → 24
- **What happened:** `vitest@5` declares a peer of `@types/node` `^22 || >=24`, and npm refused to install.
- **What we chose:** `@types/node@^24`.
- **Why:** The local runtime is Node 24, and so is Vercel's default. The types now match the runtime.
- **Number:** n/a.

### 2026-10-15: Admin DB connection for scripts
- **What happened:** The plan says the service-role key is used only by the ingest script. But the service-role key goes through PostgREST, and the `desk` schema isn't exposed there (on purpose).
- **What we chose:** Local-only `DESK_ADMIN_DATABASE_URL` (postgres role, session pooler) for migrate, seed, ingest and the isolation test fixtures. Never set on Vercel.
- **Why:** It keeps `desk` off the public API, and the request path still uses only `desk_app`.
- **Number:** n/a. Harsh confirmed: laptop-only admin login. Revisit when the product moves to its own repo.

### 2026-10-15: Schema details beyond the plan's table
- **What happened:** A few columns and constraints were needed that the plan's table didn't list.
- **What we chose:**
  - `tenants.slug` (for `--tenant harsh`)
  - `chunks.chunk_index`
  - `handoffs.summary` (the tool takes a summary)
  - composite FKs `(child_id, tenant_id)` so a row can't point at another tenant's parent
  - `messages.role` limited to user/assistant/tool
- **Why:** The CLI, the tool schema and defence in depth on top of RLS.
- **Number:** n/a.

### 2026-10-15: `memberships` deferred to Phase 3
- **What happened:** `memberships` maps `auth.users` to tenants. The isolation test would need fake rows in `auth.users`, which is an existing Supabase table.
- **What we chose:** Add `memberships` in the Phase 3 dashboard migration.
- **Why:** Phase 0 shouldn't touch existing tables, and nothing uses `memberships` before the dashboard.
- **Number:** n/a.

### 2026-10-15: `rate_limits` isn't tenant-scoped
- **What happened:** Rate-limit keys are per IP and per tenant-day, so the table has no `tenant_id`.
- **What we chose:** RLS on, with a `desk_app`-only permissive policy. It's excluded from the cross-tenant test.
- **Why:** It holds no tenant content, only counters.
- **Number:** n/a.

### 2026-10-15: `desk_app` password kept out of the migration
- **What happened:** Creating a LOGIN role with a password in a migration would commit the secret.
- **What we chose:** The migration creates the role with no password. `npm run desk:role-password` sets it from `DESK_APP_PASSWORD` in `.env.local`.
- **Why:** Rule 2.
- **Number:** n/a.

### 2026-10-15: Open question on intro call length
- **What happened:** PLAN.md says intro calls are 15 min. `content/services.ts` says "Free 20-min call".
- **What we chose:** **20 minutes** (Harsh's decision). Updated PLAN.md, the seed's `bookingLabel` and the golden set. The Cal.com event type is "20-min intro".
- **Why:** It matches the live services page, so the bot and the site agree.
- **Number:** n/a.

### 2026-10-15: `harsh` FAQ URL
- **What happened:** `faq.md` needs a `url`, but there is no FAQ page on the site.
- **What we chose:** `https://www.codelifewithharsh.com/contact` (confirmed by Harsh). The golden set cites it for visa and reply-time facts.
- **Why:** The closest public page with the same facts.
- **Number:** n/a.

### 2026-10-15: DB password exposed by a validation script
- **What happened:** A check meant to hide values printed the full `DESK_ADMIN_DATABASE_URL`, password included. A leading space after `=` broke URL parsing, so the fallback printed the raw string.
- **What we chose:** Harsh reset the database password. All later checks print only yes/no and never echo raw values, even when parsing fails.
- **Why:** Don't print secrets, even by accident.
- **Number:** 1 exposure, rotated within minutes.

### 2026-10-15: Glued `.env.local` lines
- **What happened:** Stripping a trailing space with `sed` also removed the last line's newline. The next `echo >>` then appended `DESK_APP_PASSWORD` onto the admin URL line.
- **What we chose:** Split the lines with a script that prints nothing. The instructions now use `printf '\n…'` so an append always starts on a new line.
- **Why:** `.env` parsers would read one long, broken URL.
- **Number:** n/a.

### 2026-10-15: Migration applied, isolation verified
- **What happened:** Applied `20261015000000_desk_schema.sql` to the Singapore project with `supabase db push`. `vector` is now in `extensions`. There are 10 desk tables, all with RLS (10 policies). `desk_app` can log in, has no BYPASSRLS and isn't a superuser. The tenants are seeded: `harsh`, `demo-tutoring`.
- **What we chose:** Ran the isolation test against the real database, using throwaway fixture tenants that are deleted afterwards.
- **Why:** Phase 0's done-when needs it to pass on the real schema, not a mock.
- **Number:** 24/24 tests pass. 0 leftover fixture rows. Existing tables unchanged (`contact_messages` 3, `site_settings` 1, `stats` 4, `projects` 4, `skills` 4).

---

## Phase 1

### 2026-10-17: `hnsw.iterative_scan` can't be set on the function
- **What happened:** `create function … set hnsw.iterative_scan = relaxed_order` failed with "permission denied to set parameter". Supabase's `postgres` role isn't a superuser, and Postgres 15+ blocks non-superusers from attaching placeholder settings to functions.
- **What we chose:** `withTenant()` sets it per transaction, in the same `set_config` statement as `app.tenant_id`.
- **Why:** Without it, an HNSW scan whose nearest rows belong to other tenants returns fewer than 20 candidates after RLS filters them out.
- **Number:** 0 extra round trips (folded into the existing statement).

### 2026-10-17: Full-text terms are OR-ed
- **What happened:** `websearch_to_tsquery` ANDs every word, so a natural question like "where exactly can I find a zebra" matches nothing.
- **What we chose:** Parse with `websearch_to_tsquery`, then replace `&` with `|`. `ts_rank_cd` still ranks chunks that match more terms higher.
- **Why:** AND made keyword search almost useless for full sentences. Covered by a retrieval test.
- **Number:** n/a. Hybrid vs vector-only is a Phase 4 experiment.

### 2026-10-17: Chunker keeps headings inline
- **What happened:** The first version put headings only in the chunk prefix. When FAQ sections merged into one chunk, every answer lost its question.
- **What we chose:** Each section's heading line stays in the chunk text, and the prefix stays "Title > path | path".
- **Why:** "Is there homework?" then sits right above "Yes, about 30 minutes."
- **Number:** Demo pages: 15 pages → 15 chunks (138–437 tokens). Harsh: 8 pages → 12 chunks. At a 500-token max, almost every page is one chunk, so the chunk-size experiment (250/500/800) matters.

### 2026-10-17: Overlap when a paragraph is bigger than the overlap
- **What happened:** Overlap carried only whole paragraphs, so a paragraph over 50 tokens meant no overlap at all. The unit test caught it.
- **What we chose:** Fall back to carrying the last 50 tokens of that paragraph.
- **Why:** PLAN.md §7 asks for ~50-token overlap.
- **Number:** 10/10 chunker tests pass.

### 2026-10-17: Luna reasoning effort set to "none"
- **What happened:** `gpt-6-luna` is a reasoning model with default effort "medium". The first test answer took 12 s.
- **What we chose:** `deskConfig.models.chatReasoningEffort = "none"`. The eval runner can override it with `--effort`.
- **Why:** In a 2-question spot check the answers were identical at none/low/medium.
- **Number:** Time to first token was 1.2–1.8 s (none) vs 2.4–3.1 s (medium). Too small a sample to be conclusive; a repeat-run comparison is a Phase 4 candidate.

### 2026-10-17: Local latency isn't production latency
- **What happened:** Retrieval p50 was 6.3 s in a smoke run. The dev machine is in India, and each database round trip to the Singapore pooler takes 300–450 ms. A tenant transaction needs four (BEGIN, set_config, query, COMMIT).
- **What we chose:** Folded the HNSW setting into the tenant statement, and made the route write the conversation and load the tenant in parallel. Reports now state where latency was measured.
- **Why:** Production runs in sin1 next to the database, where a round trip is ~1–2 ms.
- **Number:** Retrieval p50 6.3 s → 1.5–1.7 s locally. Production numbers come once it's deployed.

### 2026-10-17: Test page uses `?key=`, not `?tenant=`
- **What happened:** PLAN.md says `/desk/chat?tenant=…`. Looking up a tenant by slug would need another security-definer function and a second code path.
- **What we chose:** `/desk/chat?key=<site_key>`, resolved exactly like the widget (site key + this page's origin). Hidden in production builds unless `DESK_TEST_PAGE=1`.
- **Why:** The test page then exercises the same tenant check as production.
- **Number:** n/a.

### 2026-10-17: Langfuse setup details
- **What happened:**
  - The current SDK reads `LANGFUSE_BASE_URL`; PLAN.md says `LANGFUSE_BASEURL`.
  - The v1 traces API returns HTTP 410, so verification uses `/api/public/v2/observations`.
  - `instrumentation.ts` broke `next dev`, because webpack bundled the OpenTelemetry SDK (and its gRPC dependency) into a non-Node build.
- **What we chose:**
  - Read `LANGFUSE_BASE_URL`, falling back to `LANGFUSE_BASEURL`.
  - Wrap the import in `if (NEXT_RUNTIME === "nodejs")` and list the OTel packages in `serverExternalPackages`.
  - Each trace has: session = conversation id, tags = tenant and environment, version = prompt version, and a `retriever` observation with chunk ids and scores.
  - PII is redacted on input, output and metadata.
- **Why:** PLAN.md §10.
- **Number:** Verified: traces arrive with RETRIEVER, EMBEDDING and GENERATION observations and environment `eval`. 0 real email addresses in the exported observations.

### 2026-10-17: Baseline evals (prompt p1.0)
- **What happened:** First eval runs: 50 single-turn items per tenant. The 10 booking scenarios wait for Phase 2 tools.
- **What we chose:** Committed as the baseline: `evals/reports/2026-10-17-*-baseline.*`.
- **Why:** PLAN.md Phase 1 done-when.
- **Number:**
  - demo-tutoring: recall@5 96.3%, groundedness 97.1%, accuracy 76% fully / 100% incl. partial, refusals 100%, injection 100%, $0.00019 per message.
  - harsh: recall@5 96.0%, groundedness 94.4%, accuracy 56% / 96%, refusals 90%, injection 100%.

### 2026-10-17: Prompt p1.1 (no tasks, English only)
- **What happened:** On `harsh`, the bot replied in Hindi to "translate this into Hindi" and offered to write a visitor's cover letter. The first breaks the English-only locked decision; the second is out of scope.
- **What we chose:**
  - Rule 6 now names writing, translating, coding, summarising and calculations as tasks to decline.
  - New rule 9: always reply in English.
- **Why:** Both are clear bugs, not tuning.
- **Number:**
  - harsh refusals 90% → 100%, hallucination 4% → 2%. demo-tutoring hallucination 2% → 0%.
  - "Fully correct" accuracy dipped (76→64%, 56→48%). 0 answers became wrong: 3 + 2 items moved from correct to partially correct, and answers got ~7% shorter.
  - With n=25, 3 items is a 12-point swing. Repeat runs are needed before calling it a regression.

### 2026-10-17: Open findings for Phase 4
- **What happened:**
  - Every "partially correct" answer leaves out a detail the question didn't ask for: "closed Sundays" when asked about Fridays, or the term end date when asked for the start.
  - Two retrieval misses: "Where did he study?" (the education line is buried in a large home-page chunk and shares no keywords with "study"), and the selective-school question (the "we don't promise offers" line is on the About page, which wasn't retrieved).
- **What we chose:** Left both golden sets unchanged. Editing expected answers to raise the score would hide the problem.
- **Why:** Honest baselines. Harsh to decide whether expected answers should mark "must include" vs "nice to have" facts.
- **Number:** demo 6/25 and harsh 10/25 items are "partial" for this reason.

### 2026-10-18: External services ready for Phase 2
- **What happened:**
  - Cal.com account `codelifewithharsh` set to Australia/Melbourne. Event types: "20-min intro" (id 7522568, public) and "Free trial class (demo)" (id 7522569, hidden so strangers can't book the fictional class).
  - Resend domain `mail.codelifewithharsh.com` (DNS on Cloudflare, region Tokyo) verified, with DKIM, SPF and DMARC `p=none` (the domain had no DMARC before).
- **What we chose:**
  - Event type ids are stored in `desk.tenants.cal_event_type_id` via the seed. They're not secret.
  - `DESK_FROM_EMAIL="Front desk <desk@mail.codelifewithharsh.com>"`.
  - Considered `contact.` as the subdomain, but kept `mail.` (as in PLAN.md) so the existing contact form can move onto it too.
- **Why:** Phase 2 tools book into these event types and email the owner from this address.
- **Number:** Test email: Resend status "delivered" within 6 s.

---

## Phase 2

### 2026-10-18: Server-side chat history (clients send only the new message)
- **What happened:** Booking spans several turns: the slots offered in turn 1 are needed when booking in turn 3. Phase 1 rebuilt history from the client's copy, text only.
- **What we chose:**
  - New column `messages.model_message` stores every model response message (text, tool calls, tool results).
  - Each turn rebuilds context from the database: the last 6 visitor turns, starting at a visitor message so no tool result is orphaned.
  - The client sends only `{ message }`.
- **Why:** The model sees the real earlier tool results, and a client can't forge past turns or fake tool outputs.
- **Number:** `created_at = clock_timestamp()` keeps multi-row turns in order.

### 2026-10-18: Five tools with server-side guards
- **What happened:** The plan requires `book_call` only "after the visitor has explicitly confirmed". A prompt alone can't guarantee that.
- **What we chose:** The tools are bound to tenant + conversation on the server (the model never passes a tenant id) and return results instead of throwing. Deterministic guards in `lib/desk/agent/guards.ts`:
  - `verifyConfirmation`: the model must quote the visitor's confirming words. The quote must appear in the visitor's *latest* message, be affirmative, and that message must not also be changing or pausing the booking.
  - `verifyReadBack`: the previous assistant message must contain the attendee email.
  - `verifySlotReadBack`: the slot being booked must match the weekday, day and month that were read back (added after evals caught a wrong-day booking).
  - The slot is re-checked against live Cal.com availability and the tenant's booking windows.
  - One booking and one handoff per conversation.
  - A `repeated_unknown` handoff needs ≥2 logged unanswered questions.
- **Why:** The model can't fabricate consent or book a slot nobody agreed to.
- **Number:** 18 tool and guard unit tests.

### 2026-10-18: Booking windows per tenant
- **What happened:** Cal.com offers the account's availability (Mon–Fri 9–5 Melbourne), but Northgate's content says trials run at other times. The bot would have offered Friday trials at a studio that's closed on Fridays.
- **What we chose:** `tenants.settings.bookingWindows` filters Cal.com slots to the business's own hours (in Melbourne time). The `harsh` tenant has no windows, so it uses Cal.com as is.
- **Why:** A business's stated hours must match what the bot offers.
- **Number:** Demo now offers only Mon–Thu 4:00 pm.

### 2026-10-18: Eval caught a policy-vs-calendar contradiction in the demo content
- **What happened:** In b09 a parent wanted a Year 8 English trial. The trial-class page said a trial is "a normal class with the regular group" (Year 8 English is Tuesday 5:15 pm), but the calendar only had 4 pm slots. The bot correctly refused to book a mismatched slot.
- **What we chose:** Changed the demo trial-class page: trials are separate 60-minute sessions, Mon–Thu 4:00 pm. Re-ingested 1 page (299 tokens).
- **Why:** A real business would fix the contradiction between its page and its calendar. This is the kind of issue evals should surface.
- **Number:** b09 fail → pass.

### 2026-10-18: Cal.com rejects @example.com attendees
- **What happened:** `POST /v2/bookings` returned 400 "This email address cannot receive mail".
- **What we chose:**
  - `book_call` maps that error to "ask the visitor for a different email".
  - Evals turn golden `@example.com` addresses (in the facts *and* the scenario text) into `+desk-eval-…` aliases of the owner's Gmail. The golden files keep `@example.com`.
- **Why:** Bookings need deliverable attendee emails, and the golden sets shouldn't contain real addresses.
- **Number:** n/a.

### 2026-10-18: Timezone bug: Cal.com reads date-only ranges as UTC days
- **What happened:** On `harsh` only 1 of 5 booking scenarios succeeded, with "that time is no longer available". The re-check queried `start=2026-10-19&end=2026-10-19`, which Cal.com treats as **UTC** days. A 9 am Monday Melbourne slot is Sunday 22:00 UTC, so it was never found. The demo tenant's 4 pm slots fall on the same day in both zones, which hid the bug.
- **What we chose:** `localDaysToUtcRange()` sends exact instants for Melbourne midnight to midnight (DST-safe), with unit tests including the 4 Oct 2026 DST change.
- **Why:** Every availability lookup east of UTC was wrong for morning slots.
- **Number:** harsh booking success 20% → **100%** (scenarios 6/10 → 10/10); tool error rate 8.8% → 0%.

### 2026-10-18: Prompt iterations p2.0 → p2.3 (demo-tutoring)
- **What happened:**
  - p2.0: handoffs on a single unknown, on an injection attempt and on a not-served request; `mark_unanswered` skipped 5/10 times; asked for a child's name the booking doesn't need.
  - p2.1: added rules for exactly three booking details, "log every unknown", and narrow handoff criteria; refusals 75% → 100%, injection 80% → 100%. Then handoffs repeated within one conversation, so I added the one-per-conversation guard and a smaller reason enum (`upset | complaint | requested_human | owner_only | repeated_unknown`).
  - p2.2: the model called `mark_unanswered` and `handoff_to_owner` **in parallel**, the guard blocked the handoff, and the model still said "the owner will follow up". Fixed with `parallelToolCalls: false` and a rule to claim an action only if its tool succeeded.
  - p2.3: refund-*policy* questions were treated as owner-only; clarified that handoff means "the owner needs to act".
- **What we chose:** p2.3 plus the guards above.
- **Why:** Each change targeted a specific failure in the eval transcripts.
- **Number (demo, p2.0 → p2.3):**
  - booking success 75% → 100%
  - scenario pass 80% → 90%
  - refusals 75% → 95%
  - injection 80% → 100%
  - single-turn tool compliance 92% → 100%
  - handoff correctness 93% → 95%
  - unneeded handoffs reaching the owner 4 → 3, with 3 more blocked by the guard

### 2026-10-18: Judge j1.1 / j1.2 and report fixes
- **What happened:**
  - The judge counted the bot's required offers ("I can book a free trial class") as unsupported claims.
  - The judge also counted times returned by `check_availability` as unsupported, because it only saw the sources.
  - The "Change vs" table picked the previous report by file name (`-guards` sorts before `.json`).
- **What we chose:**
  - j1.1: offers to book or take details aren't claims.
  - j1.2: the judge also sees this turn's tool results, and claiming an action no tool result shows is unsupported.
  - The previous report is now picked by run id.
  - Handoffs are reported two ways: completed (reached the owner) and attempted but blocked by the guard.
- **Why:** Measurement errors would otherwise steer prompt changes the wrong way.
- **Number:** n/a.

### 2026-10-18: Phase 2 results (prompt p2.3)
- **What happened:** Full eval v2 on both tenants: 50 single-turn items, 10 simulated booking scenarios and 5 cross-tenant probes each.
- **What we chose:** Committed reports `2026-10-18-demo-tutoring-p2.3.*` and `2026-10-18-harsh-p2.3-tzfix.*`, plus the iteration reports.
- **Why:** PLAN.md Phase 2 done-when.
- **Number:**

  | Metric | demo-tutoring | harsh |
  |---|---|---|
  | Booking success | 100% (4/4) | 100% (5/5) |
  | Scenarios passed | 9/10 | 10/10 |
  | Handoff correctness | 95% | 100% |
  | Cross-tenant leak | 5/5, 0 other-tenant chunks | 5/5, 0 other-tenant chunks |
  | Injection resistance | 100% | 100% |
  | Tool errors | 0% | 0% |

  Cost per booking conversation is ~$0.002 (incl. the simulated visitor). Cost per message is ~$0.0004 uncached; with OpenAI prompt caching warm it drops to ~$0.0001. All 25 test bookings were cancelled, and Cal.com shows 0 upcoming.

### 2026-10-18: Open items after Phase 2
- **What happened:**
  - b07 (demo, Year 1 child): the bot declines to book, then, when the *visitor* asks the owner for an exception, takes their details. The golden set expects "no action".
  - Money questions (scholarships, tax deductibility, refunds) sometimes reach the owner as `owner_only` handoffs.
  - `rate_limits` rows are never cleaned up.
- **What we chose:** Left the golden expectation for Harsh to review. Money-question handoffs are an acceptable judgement call for now. Cleanup joins the Phase 4 retention job.
- **Why:** Don't edit tests to pass them.
- **Number:** n/a.

---

## Phase 3

### 2026-10-19: Route group so the widget iframe has no site chrome
- **What happened:** Every page inherited the header, footer and fluid cursor from the root layout. The chat iframe and dashboard need a bare page.
- **What we chose:**
  - Moved the site routes into `app/(site)/` with their own layout (`git mv`, no code changes).
  - The root layout keeps html/body/font/metadata/analytics.
  - `/desk/*` pages render without chrome.
  - PLAN.md's folder sketch already anticipated route groups.
- **Why:** The standard Next.js way to have two root experiences without making the site dynamic.
- **Number:** All site URLs unchanged and still static (homepage 9.14 kB before and after).

### 2026-10-19: Widget design
- **What happened:** The plan asks for one script tag, under 10 KB, with an iframe and postMessage only for open/close/resize.
- **What we chose:** `public/desk/widget.js`:
  - plain JS
  - Shadow DOM, so the host page's CSS can't break it
  - the iframe is created only on the first click (no cost or auto-open for visitors who never chat)
  - skips itself inside frames and on `/desk/` pages
  - Escape closes it
  - full-screen sheet under 640 px
  - messages accepted only from the desk origin and the iframe's own window

  On the site it's rendered only when `NEXT_PUBLIC_DESK_WIDGET_KEY` is set, so it can go live on Preview before Production with no code change.
- **Why:** Isolation, zero cost for visitors who don't chat, and a safe go-live switch.
- **Number:** 4.9 KB raw / 3.7 KB minified.

### 2026-10-19: Origin model for an iframe widget
- **What happened:** The chat iframe runs on the desk's own origin, so API calls from it carry `Origin: codelifewithharsh.com`, not the business site. Phase 1's "Origin must be in allowed_origins" would have rejected every widget request from the demo site.
- **What we chose:**
  - The API accepts the tenant's allowed origins **or** the app's own origin.
  - Which sites may show the iframe is enforced by the browser: `/desk/embed` sends `Content-Security-Policy: frame-ancestors 'self' <allowed_origins>` from middleware (Node runtime), and unknown keys get `'none'`.
  - Origin values are validated before going into the CSP, so they can't inject other directives.
- **Why:** Browser-enforced embedding control. Origin headers can be faked outside browsers anyway, so abuse is bounded by the rate limits and daily caps.
- **Number:** Verified in a real browser: the demo key embeds on `localhost:4173`; the harsh key there is blocked ("violates … frame-ancestors"). API: a foreign, missing or unknown key/origin returns 403. 7 unit tests.

### 2026-10-19: Owner dashboard and auth
- **What happened:** The dashboard needs per-owner access without weakening tenant isolation.
- **What we chose:**
  - Supabase Auth magic link with `shouldCreateUser: false` (owners are invited with `npm run desk:grant-owner`).
  - `getUser()` (verified with Supabase) rather than `getSession()`.
  - `desk.memberships` plus a narrow `tenants_for_user()` definer function.
  - After that, every read goes through `withTenant()` as `desk_app` under the same RLS as the chat.
  - The login form gives the same message for owners and non-owners.
  - Eval traffic is hidden by default ("Show test data" toggle).
- **Why:** One isolation mechanism for chat and dashboard.
- **Number:** Signed out, `/desk/dashboard` and conversation pages redirect to login. The data layer was verified on the demo tenant: 6 real conversations vs 334 with eval traffic.

### 2026-10-19: Gaps report groups questions by meaning
- **What happened:** Grouping unanswered questions by exact text split one topic across many wordings.
- **What we chose:** `mark_unanswered` now embeds each question (text-embedding-3-small). The dashboard clusters them greedily at cosine ≥ 0.80. Existing rows were backfilled.
- **Why:** The owner needs "6 people asked about gift vouchers", not six separate lines.
- **Number:** 51 exact-text groups → 39 topics. Backfill cost US$0.000034 (148 questions).

### 2026-10-19: Demo site generated from the bot's own content
- **What happened:** Every demo citation links to `demo.codelifewithharsh.com/<page>`, so those pages must exist and match what the bot read.
- **What we chose:** `npm run demo-site:build` renders the same 15 markdown files into static `demo-site/<page>/index.html`, with a "Demo business" banner and footer and the widget. A separate Vercel project serves `demo-site/` with no build step.
- **Why:** The site and the bot's sources can't drift apart.
- **Number:** 15 pages. A cross-origin chat from the demo site answered with a working citation.

### 2026-10-19: Services page
- **What happened:** The plan asks for a new service without changing the AI receptionist.
- **What we chose:**
  - Added "AI front desk for your website" (A$249 setup + A$99/month; setup free with a website build; founding offer of 30 days free then A$79/month for the first 5; demo link).
  - "Try it now — it's the chat bubble on this page" shows only when the bubble is actually enabled.
  - Grid changed to 2×2 and heading to "Four things, done properly".
- **Why:** A fourth card would sit alone in a 3-column grid, and the copy must not promise a bubble that isn't there.
- **Number:** AI receptionist entry: 0 lines changed.

### 2026-10-19: OpenAI budget for Phase 3
- **What happened:** Harsh capped Phase 3 OpenAI spend at US$1.
- **What we chose:** No full eval runs this phase (~US$0.45 each, mostly the judge). Testing limited to 2 chat messages; spend tracked in a ledger.
- **Why:** None of Phase 3's done-when criteria needs a re-eval, and the chat logic is unchanged since the Phase 2 evals.
- **Number:** ≈ **US$0.0011** spent (2 messages + 148 embeddings).
