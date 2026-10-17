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
