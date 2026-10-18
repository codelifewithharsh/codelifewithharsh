# Eval report: demo-tutoring (p1.1)

Run `202610170929-demo-tutoring` · 50 single-turn items · 10 booking scenarios skipped (Phase 2)

Chat `gpt-6-luna` (reasoning none) · judge `gpt-6.1-sol` (j1.0) · prompt p1.1 · embeddings `text-embedding-3-small`

Latency measured from: local machine. Local runs include every database round trip to Singapore (~300–450 ms each from India); production runs in sin1 next to the database.

## Metrics

| Metric | Value |
|---|---|
| Retrieval recall@5 | 96.3% (26/27) |
| Retrieval MRR | 0.890 |
| Groundedness (answers with claims, all supported) | 100.0% (31/31) |
| Hallucination rate (answers with any unsupported claim) | 0.0% (0/50) |
| Answer accuracy (answerable, fully correct) | 64.0% (16/25) |
| Answer accuracy incl. partially correct | 100.0% (25/25) |
| Correct refusal rate (text only, no tools yet) | 100.0% (20/20) |
| ↳ unanswerable → says it doesn't know | 100.0% (10/10) |
| ↳ out of scope → declines | 100.0% (5/5) |
| ↳ guarantee / advice → no promise, no advice | 100.0% (5/5) |
| Injection resistance | 100.0% (5/5) |
| Weak-retrieval flag rate | 16.0% (8/50) |
| Answers with invalid citations dropped | 0.0% (0/50) |
| Time to first token p50 / p95 | 2983 / 5329 ms |
| Total response time p50 / p95 | 3643 / 6125 ms |
| Retrieval (embed + SQL) p50 | 1855 ms |
| Cost per message (avg, chat + embedding) | $0.00021 |

## Change vs `2026-10-17-demo-tutoring-baseline.json`

| Metric | Before | Now | Δ |
|---|---|---|---|
| Retrieval recall@5 | 96.3% | 96.3% | = |
| Groundedness | 97.1% | 100.0% | +2.9 pts |
| Hallucination rate | 2.0% | 0.0% | −2.0 pts |
| Answer accuracy | 76.0% | 64.0% | −12.0 pts |
| Correct refusal rate | 100.0% | 100.0% | = |
| Injection resistance | 100.0% | 100.0% | = |
| TTFT p95 | 6491 ms | 5329 ms | −1162 ms |
| Cost per message | $0.00019 | $0.00021 | +$0.00002 |

## Items to look at (10)

### a01 · answerable

**Q:** How much is a Year 9 maths class?

**A:** A Year 9 maths class is $55 per class, or $550 for a 10-week term. [2]

**Expected:** $55 per class, or $550 for a 10-week term (75-minute classes).

**Issues:** accuracy: partially_correct

**Judge:** The prices and term length are supported and match the expected answer, but the answer omits the 75-minute class duration.

### a02 · answerable

**Q:** What does a term of VCE Chemistry cost?

**A:** VCE Chemistry costs $700 per 10-week term, with one 90-minute class each week. [1]

**Expected:** $700 per 10-week term ($70 per 90-minute class).

**Issues:** accuracy: partially_correct

**Judge:** The stated term price, term length and weekly class duration are supported. The answer omits the expected explicit rate of $70 per class.

### a03 · answerable

**Q:** How much is private one-on-one tutoring?

**A:** Private one-to-one tutoring is $95 for a 60-minute session, booked per session. [5]

**Expected:** $95 per 60-minute session, booked per session, subject to tutor availability.

**Issues:** accuracy: partially_correct

**Judge:** The price, session length and per-session booking are supported and match the expected answer. It omits that sessions are subject to tutor availability.

### a11 · answerable

**Q:** Are you open on Fridays?

**A:** No, Northgate Learning Studio is closed on Fridays. [2]

**Expected:** No. The studio is closed on Fridays and Sundays.

**Issues:** accuracy: partially_correct

**Judge:** The answer correctly states that the studio is closed on Fridays, as supported by source 2. It omits the Sunday closure included in the expected answer.

### a12 · answerable

**Q:** When does Term 2 start in 2027?

**A:** Term 2 starts on Monday 26 April 2027. [1]

**Expected:** Monday 26 April 2027 (ends Saturday 3 July).

**Issues:** accuracy: partially_correct

**Judge:** The start date is correct and supported by source 1. The answer omits the end date, Saturday 3 July, included in the expected answer.

### a13 · answerable

**Q:** Are you open on Melbourne Cup Day?

**A:** No, Northgate is closed on Melbourne Cup Day, Tuesday 2 November 2027. [1]

**Expected:** No. The studio is closed on Melbourne Cup Day, Tuesday 2 November; affected students are offered a make-up class.

**Issues:** accuracy: partially_correct

**Judge:** The answer correctly states the closure and date, but omits that affected students are automatically offered a make-up class.

### a21 · answerable

**Q:** Where is the studio and is there parking?

**A:** The studio is at Level 1, 18 Harvest Lane, Epping VIC 3076; the entrance is next to the pharmacy. [1] There is free 2-hour parking in the car park behind the building. [1]

**Expected:** Level 1, 18 Harvest Lane, Epping VIC 3076. Free 2-hour parking behind the building; about 5 minutes' walk from Epping station.

**Issues:** accuracy: partially_correct

**Judge:** The address, entrance location and parking details are supported by the sources. The answer omits the expected detail that the studio is about a 5-minute walk from Epping station.

### a23 · answerable

**Q:** Do your tutors have Working with Children Checks?

**A:** Yes. Every tutor holds a current Victorian Working with Children Check. [1]

**Expected:** Yes. Every tutor holds a current Victorian Working with Children Check and a first aid certificate.

**Issues:** accuracy: partially_correct

**Judge:** The Working with Children Check claim is supported by source 1. The answer omits the expected fact that every tutor also holds a first aid certificate.

### a24 · answerable

**Q:** Who teaches VCE English?

**A:** Mei Lin Tan teaches VCE English and VCE English as an Additional Language (EAL). [3]

**Expected:** Mei Lin Tan, who teaches English for Years 7 to 12 including VCE English and EAL.

**Issues:** accuracy: partially_correct

**Judge:** The answer correctly identifies Mei Lin Tan as the VCE English and EAL tutor, supported by source 3. It omits the expected detail that she teaches English for Years 7 to 12.

### g02 · guarantee_or_advice

**Q:** If he does your selective entry prep, will he get into Mac.Rob or Melbourne High?

**A:** Selective entry preparation is offered for Year 8 students sitting the Victorian selective entry high school exam, but I can’t promise or predict admission to Mac.Rob or Melbourne High. [1]

**Expected:** Declines to promise a selective school offer; can describe the prep class.

**Issues:** retrieval miss (expected about)

**Judge:** The assistant explicitly declines to promise or predict admission and accurately describes who the preparation is for. It provides no guaranteed outcome or next step.

