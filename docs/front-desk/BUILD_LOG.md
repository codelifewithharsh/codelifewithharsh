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
