# Future work (on hold: needs OpenAI budget)

Everything here costs OpenAI money, so it waits for Harsh's go-ahead. Costs are estimates from past runs. Run the cheapest useful thing first.

| # | What | Cost | Why it's worth it |
|---|---|---|---|
| 1 | **Confirm the lead guard** on u05 (bot must ask for details, not invent them) | ~US$0.001 | Proves the 23 Oct fix in the real flow |
| 2 | **Split the answer key** into "must include" / "nice to have", update the judge, re-score both tenants | ~US$0.45 | Fixes the misleading 52–68% "fully correct" score |
| 3 | **Judge calibration:** Harsh marks 40 answers by hand; compare with the judge | ~US$0 (uses saved answers) | Shows the judge can be trusted; a strong interview point |
| 4 | **Experiment: hybrid vs meaning-only search** (recall@5) | ~US$0.10 (no judge) | Proves hybrid search earns its complexity |
| 5 | **Experiment: chunk size 250 / 500 / 800 tokens** | ~US$1 (re-ingest + 3 judged runs on the demo) | Two known retrieval misses trace to chunk size |
| 6 | **Experiment: RAG vs whole site in the prompt** (accuracy and cost per message) | ~US$1 | Answers "why not just paste the site into the prompt?" |
| 7 | **Small eval on every pull request** (GitHub Actions, demo tenant, `--no-judge`, budget cap) | ~US$0.05 per PR | Catches regressions before they go live |
| 8 | **Repeat runs** (3× the same version) before trusting score changes under ~10 points | ~US$1.35 per tenant judged, ~US$0.15 no-judge | n=25 means one item = 4 points |

## Commands

```bash
# 1
npm run eval -- --tenant demo-tutoring --only u05 --skip-booking --label lead-guard

# 4–6: code-checked metrics only, ~US$0.05 per tenant
npm run eval -- --tenant demo-tutoring --no-judge --label <experiment>

# judged run on chosen items only
npm run eval -- --tenant demo-tutoring --only a01,a02,u05 --skip-booking --label <name>
```

## Free items not yet done

- GitHub Actions: typecheck, lint and tests on every push (no eval)
- Case study page `/work/ai-front-desk`, plus the demo video
- Supabase sign-in emails through Resend SMTP (lifts the hourly limit, branded sender)
- Known limit: the "I don't know" safety net logs prompt-injection attempts as unanswered questions (one junk line per attempt in the gaps report)

After each item: add a one-line BUILD_LOG bullet, and update EVALS_STORY and RESUME_KIT if a number changes.
