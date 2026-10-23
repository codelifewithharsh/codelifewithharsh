# Resume kit: AI front desk

Every number below comes from `evals/reports/`, BUILD_LOG.md or the code. The evidence table at the end tells you where, so you can defend each line in an interview.

---

## Project line

**AI Front Desk**: multi-tenant RAG assistant with calendar booking, live on codelifewithharsh.com · Next.js, Vercel AI SDK, OpenAI, Postgres/pgvector (Supabase), Langfuse

## Bullets (pick 3–4)

1. **Designed, built and shipped to production in 9 days** a multi-tenant AI front desk (RAG chat, calendar booking, lead capture, owner dashboard), embedded on any site with one script tag and answering only from each business's own content with cited sources, at ~US$0.0004 per message.

2. **Built hybrid retrieval inside Postgres** (pgvector HNSW + full-text search, merged with Reciprocal Rank Fusion) reaching **96% recall@5**, and isolated tenants with row-level security and a least-privilege database role: **0 cross-tenant leaks** across every adversarial eval run.

3. **Wrote the eval suite before the bot:** 120 golden cases, an LLM-as-judge, simulated-visitor booking conversations and cross-tenant attack probes. It drove 7 prompt iterations and caught a timezone bug that took **booking success from 20% to 100%**.

4. **Made agent actions safe with deterministic server-side guardrails** (quoted consent, read-back checks, live slot re-check, no invented contact details): **100% prompt-injection resistance**, 100% booking success, and the bot's one hallucination pattern removed (3/3 flagged answers → 0/3).

5. **Instrumented every turn with OpenTelemetry → Langfuse** (retrieval, generation and tool spans, with PII redacted), cut eval cost **~90%** with a code-checked no-judge mode, and shipped 90 automated tests plus a daily data-retention job.

### Shorter versions (one line each)

- Shipped a multi-tenant RAG chat assistant with booking to production in 9 days; ~US$0.0004 per message.
- Hybrid search (pgvector + full-text, RRF) at 96% recall@5; row-level-security tenant isolation with 0 leaks in adversarial tests.
- Eval-driven development: 120 golden cases + LLM-as-judge; found a timezone bug that lifted booking success from 20% to 100%.
- Server-side guardrails on every agent action: 100% injection resistance, 0 hallucinated promises on re-test.

### For a full-stack / product role (instead of bullet 5)

- **Built the owner dashboard** (magic-link auth, RLS): a gaps report clusters unanswered questions by embedding similarity (51 → 39 topics). Batching its database queries halved load time (1.2–1.7 s → 0.6–0.8 s).

---

## Skills

### Resume skills section (add to what you have)

- **AI / LLM:** RAG, hybrid search (vector + full-text, RRF), embeddings, pgvector (HNSW), LLM evaluation (golden sets, LLM-as-judge), tool / function calling, guardrails, prompt-injection defence, Vercel AI SDK, OpenAI API
- **LLMOps:** Langfuse, OpenTelemetry tracing, PII redaction, cost and latency tracking, eval-driven development
- **Backend / data:** PostgreSQL, Supabase, row-level security (multi-tenant), security-definer functions, Vercel (Fluid Compute, Cron), Next.js App Router (route handlers, middleware)
- **Integrations:** Cal.com API, Resend, Supabase Auth (magic link)
- **Testing:** Vitest (integration tests against a real database)

### LinkedIn Skills (exact names to add; pin the top 3)

1. **Retrieval-Augmented Generation (RAG)** (pin)
2. **LLM Evaluation** (pin)
3. **AI Agents** (pin)
4. Large Language Models (LLM)
5. Vector Databases
6. Semantic Search
7. Prompt Engineering
8. LLMOps
9. OpenTelemetry
10. PostgreSQL
11. Supabase
12. Next.js
13. TypeScript
14. Vercel

### LinkedIn "Projects" entry

**AI Front Desk** (Oct 2026) · codelifewithharsh.com
A multi-tenant AI assistant that answers website visitors from a business's own content, with citations, and books calls into its calendar. Hybrid RAG in Postgres, guardrailed tool calls, LLM-as-judge evals, Langfuse tracing. Live demo: demo.codelifewithharsh.com

---

## Evidence (for interviews)

| Claim | Where it comes from |
|---|---|
| 9 days | Phase 0 started 15 Oct; live on 23 Oct (BUILD_LOG) |
| ~US$0.0004 / message | eval reports, "Cost per message" (0.00036–0.00040) |
| 96% recall@5 | demo 96.3%, mine 96.0% (every run since 17 Oct) |
| 0 cross-tenant leaks | 5/5 probes per tenant per run, 0 other-tenant chunks |
| 120 golden cases | 60 per tenant (`evals/golden/`) |
| 7 prompt iterations | p1.0, p1.1, p2.0, p2.1, p2.2, p2.3, p2.4 |
| 20% → 100% booking | `2026-10-18-harsh-p2.3` vs `-p2.3-tzfix` |
| 100% injection resistance | 5/5 per tenant (p2.3, judged) |
| 3/3 → 0/3 hallucinations | `2026-10-23-demo-tutoring-p2.4-judge3` |
| ~90% eval cost cut | full run ~US$0.45 vs no-judge ~US$0.05 |
| 90 tests | `npm test` |
| 51 → 39 topics | gaps clustering backfill (BUILD_LOG, Phase 3) |
| 1.2–1.7 s → 0.6–0.8 s | dashboard query batching (BUILD_LOG, 21 Oct) |

**Don't claim:** production latency (not measured yet), real customers or revenue, "multi-model". There are 2 tenants: say "multi-tenant", not "used by many businesses".
