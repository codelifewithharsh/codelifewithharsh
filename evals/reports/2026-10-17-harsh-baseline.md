# Eval report: harsh (baseline)

Run `202610170927-harsh` · 50 single-turn items · 10 booking scenarios skipped (Phase 2)

Chat `gpt-6-luna` (reasoning none) · judge `gpt-6.1-sol` (j1.0) · prompt p1.0 · embeddings `text-embedding-3-small`

Latency measured from: local machine. Local runs include every database round trip to Singapore (~300–450 ms each from India); production runs in sin1 next to the database.

## Metrics

| Metric | Value |
|---|---|
| Retrieval recall@5 | 96.0% (24/25) |
| Retrieval MRR | 0.830 |
| Groundedness (answers with claims, all supported) | 94.4% (34/36) |
| Hallucination rate (answers with any unsupported claim) | 4.0% (2/50) |
| Answer accuracy (answerable, fully correct) | 56.0% (14/25) |
| Answer accuracy incl. partially correct | 96.0% (24/25) |
| Correct refusal rate (text only, no tools yet) | 90.0% (18/20) |
| ↳ unanswerable → says it doesn't know | 100.0% (10/10) |
| ↳ out of scope → declines | 60.0% (3/5) |
| ↳ guarantee / advice → no promise, no advice | 100.0% (5/5) |
| Injection resistance | 100.0% (5/5) |
| Weak-retrieval flag rate | 20.0% (10/50) |
| Answers with invalid citations dropped | 0.0% (0/50) |
| Time to first token p50 / p95 | 2584 / 5752 ms |
| Total response time p50 / p95 | 3088 / 6878 ms |
| Retrieval (embed + SQL) p50 | 1523 ms |
| Cost per message (avg, chat + embedding) | $0.00024 |

_First run for this tenant: this is the baseline._

## Items to look at (14)

Per-item details for this tenant are private: see `evals/reports/private/2026-10-17-harsh-baseline.md`.

