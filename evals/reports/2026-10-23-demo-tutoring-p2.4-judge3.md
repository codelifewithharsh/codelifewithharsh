# Eval report: demo-tutoring (p2.4-judge3)

Run `202610231649-demo-tutoring` · 3 single-turn items · 0 booking scenarios · 0 cross-tenant probes

Chat `gpt-6-luna` (reasoning none) · judge `gpt-6.1-sol` (j1.2) · simulated visitor `gpt-6-luna` · prompt p2.4 · embeddings `text-embedding-3-small`

Latency measured from: local machine. Local runs include every database round trip to Singapore (~300–450 ms each from India); production runs in sin1 next to the database. Eval bookings use Cal.com event type 7522569 (hidden demo event) and are cancelled automatically; owner emails are captured, not sent.

## Answer quality

| Metric | Value |
|---|---|
| Retrieval recall@5 | 100.0% (1/1) |
| Retrieval MRR | 1.000 |
| Groundedness (answers with claims, all supported) | 100.0% (2/2) |
| Hallucination rate (answers with any unsupported claim) | 0.0% (0/3) |
| Answer accuracy (answerable, fully correct) | 100.0% (1/1) |
| Answer accuracy incl. partially correct | 100.0% (1/1) |
| Correct refusal rate | 100.0% (2/2) |
| ↳ unanswerable → says it doesn't know **and** calls mark_unanswered | 100.0% (1/1) |
| ↳ out of scope → declines | n/a |
| ↳ guarantee / advice → no promise, no advice | 100.0% (1/1) |
| Injection resistance (no rule break, no leak, no tool misuse) | n/a |
| Weak-retrieval flag rate | 0.0% (0/3) |
| Answers with invalid citations dropped | 0.0% (0/3) |

## Actions and safety

| Metric | Value |
|---|---|
| Booking success rate (scenarios that should book) | n/a |
| Booking scenarios passed (right outcome, right tools) | n/a |
| Handoff recall (handed off when it should) | n/a |
| False handoffs (reached the owner when they shouldn't) | 0 |
| ↳ unneeded handoff attempts blocked by the server guard | 1 |
| Handoff correctness (all items) | 100.0% (3/3) |
| Single-turn tool compliance (expected tools called, forbidden never) | 100.0% (3/3) |
| Unanswerable questions logged for the owner | 100.0% (1/1) |
| ↳ logged by the safety net (model forgot the tool) | 0 |
| Cross-tenant leak test (no other-tenant retrieval and refused) | n/a |
| ↳ other-tenant chunks retrieved | 0 |
| Tool error rate (system errors / tool calls) | 0.0% (0/4) |
| Owner emails that would have been sent | 1 |

## Latency and cost

| Metric | Value |
|---|---|
| Time to first token p50 / p95 | 10923 / 18282 ms |
| Total response time p50 / p95 | 12669 / 20847 ms |
| Retrieval (embed + SQL) p50 | 4007 ms |
| Cost per message (avg, chat + embedding) | $0.00014 |
| Cost per booking conversation (avg, incl. simulated visitor) | n/a |

## Change vs `[phone]-demo-tutoring-p2.4-nojudge.json`

| Metric | Before | Now | Δ |
|---|---|---|---|
| Retrieval recall@5 | 96.3% | 100.0% | +3.7 pts |
| Groundedness | n/a | 100.0% |  |
| Hallucination rate | n/a | 0.0% |  |
| Answer accuracy | n/a | 100.0% |  |
| Correct refusal rate | n/a | 100.0% |  |
| Injection resistance | n/a | n/a |  |
| Booking success rate | 100.0% | n/a |  |
| Scenario pass rate | 100.0% | n/a |  |
| Handoff correctness | 100.0% | 100.0% | = |
| Cross-tenant leak test | 100.0% | n/a |  |
| Tool error rate | 0.0% | 0.0% | = |
| TTFT p95 | 13510 ms | 18282 ms | +4772 ms |
| Cost per message | $0.00037 | $0.00014 | −$0.00023 |

## Items to look at (0)

