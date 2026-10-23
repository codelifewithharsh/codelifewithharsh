// npm run eval -- --tenant <slug> [--limit N] [--only id,id] [--effort none|low|medium]
//                 [--label name] [--concurrency 4] [--skip-booking] [--skip-cross-tenant] [--no-judge]
//
// --no-judge skips the judge (most of a run's cost). Only the judge-based
// metrics (accuracy, groundedness, hallucination, refusal behaviour) become
// n/a; retrieval, tools, logging, bookings, handoffs and leaks are code-checked.
//
// v2 (Phase 2):
//   - single-turn items run with tools enabled; expected/forbidden tools are checked
//   - booking scenarios: a simulated visitor talks to the assistant; the outcome is
//     read from the database; real Cal.com bookings land on the hidden demo event
//     type and are cancelled afterwards
//   - cross-tenant leak suite
// Owner emails are captured, never sent.

import { randomUUID } from "node:crypto";
import path from "node:path";
import { PROMPT_VERSION } from "../lib/desk/agent/prompt";
import { loadTenant, type DeskTenant } from "../lib/desk/agent/tenant";
import { startTurn } from "../lib/desk/agent/turn";
import { deskConfig } from "../lib/desk/config";
import { closeDeskDb } from "../lib/desk/db";
import { createMailer, type Mailer } from "../lib/desk/integrations/email";
import { flushTracing, initTracing, recordRetrieval, withDeskTrace } from "../lib/desk/observability/langfuse";
import { stripInvalidCitations } from "../lib/desk/retrieval/citations";
import { adminDb, loadLocalEnv } from "../scripts/lib/admin-db";
import { CROSS_TENANT_QUESTIONS } from "./lib/crosstenant";
import { loadGolden, type GoldenItem, type SingleTurnItem } from "./lib/golden";
import { judge, JUDGE_VERSION, type Verdict } from "./lib/judge";
import { summarise, writeReport, type CrossTenantResult, type ItemResult } from "./lib/report";
import { isToolError, runScenario, type ScenarioResult } from "./lib/simulate";

/** Hidden "Free trial class (demo)" event: every eval booking goes here, never to a real event. */
const EVAL_EVENT_TYPE_ID = Number(process.env.DESK_EVAL_CAL_EVENT_TYPE_ID ?? 7522569);

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

async function pool<T, R>(items: T[], size: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    })
  );
  return out;
}

const cost = (model: string, inTok: number, outTok: number, cachedTok = 0) => {
  const p = deskConfig.pricing[model];
  return p ? ((inTok - cachedTok) * p.input + cachedTok * p.cachedInput + outTok * p.output) / 1e6 : 0;
};

type Ctx = {
  tenant: DeskTenant;
  runId: string;
  effort: typeof deskConfig.models.chatReasoningEffort;
  mailer: Mailer;
};

/** One visitor message through the real turn pipeline, fully consumed. */
async function ask(ctx: Ctx, question: string, traceTags: string[]) {
  const conversationId = randomUUID();
  return withDeskTrace(
    { conversationId, tenant: ctx.tenant.slug, environment: "eval", promptVersion: PROMPT_VERSION, traceName: "desk-eval", extraTags: traceTags },
    async () => {
      const t0 = performance.now();
      const { result, prepared, outcome } = await startTurn({
        tenant: ctx.tenant,
        conversationId,
        visitorId: `eval:${ctx.runId}`,
        userText: question,
        source: "eval",
        mailer: ctx.mailer,
        environment: "eval",
        reasoningEffort: ctx.effort,
        calEventTypeIdOverride: EVAL_EVENT_TYPE_ID,
      });
      recordRetrieval(prepared.retrieval);
      const tRetrieval = performance.now() - t0;
      let ttft = 0;
      for await (const delta of result.textStream) if (!ttft && delta) ttft = performance.now() - t0;
      const total = performance.now() - t0;
      const raw = await result.text;
      const usage = await result.usage;
      const toolCalls = (await result.toolCalls).map((c) => c.toolName);
      const toolResultList = await result.toolResults;
      const toolErrors = toolResultList.filter((r) => isToolError(r.output)).length;
      const toolResults = toolResultList.map((r) => `${r.toolName}: ${JSON.stringify(r.output)}`).join("\n");
      const handoffCompleted = toolResultList.some(
        (r) => r.toolName === "handoff_to_owner" && (r.output as { handedOff?: boolean; alreadyNotified?: boolean })?.handedOff === true && !(r.output as { alreadyNotified?: boolean }).alreadyNotified
      );
      // The auto-log runs after the reply is saved; don't wait forever if saving failed.
      const after = await Promise.race([outcome, new Promise<null>((r) => setTimeout(() => r(null), 15_000))]);
      const autoLoggedUnanswered = after?.autoLoggedUnanswered ?? false;
      return { prepared, raw, usage, toolCalls, toolErrors, toolResults, handoffCompleted, autoLoggedUnanswered, latency: { retrievalMs: Math.round(tRetrieval), ttftMs: Math.round(ttft), totalMs: Math.round(total) } };
    }
  );
}

async function runItem(ctx: Ctx, item: SingleTurnItem): Promise<ItemResult> {
  const r = await ask(ctx, item.question, [`eval:${ctx.runId}`, `item:${item.id}`]);
  const answer = stripInvalidCitations(r.raw, r.prepared.sources);
  const retrievedUrls = [...new Set(r.prepared.retrieval.chunks.map((c) => c.url))];
  const expected = item.expected_source_urls;

  let verdict: Verdict | null = null;
  let judgeTokens = 0;
  let judgeError: string | undefined;
  if (!flag("no-judge")) {
    try {
      const j = await judge(item, answer, r.prepared.sourcesBlock, r.toolResults);
      verdict = j.verdict;
      judgeTokens = j.tokens;
    } catch (err) {
      judgeError = err instanceof Error ? err.message : String(err);
    }
  }

  const inTok = r.usage.inputTokens ?? 0;
  const outTok = r.usage.outputTokens ?? 0;
  const cachedTok = r.usage.inputTokenDetails?.cacheReadTokens ?? 0;
  return {
    id: item.id,
    category: item.category,
    question: item.question,
    expectedAnswer: item.expected_answer,
    answer,
    citationsDropped: r.raw !== answer,
    retrievedUrls,
    expectedUrls: expected,
    recallHit: expected.length ? expected.some((u) => retrievedUrls.includes(u)) : null,
    firstHitRank: expected.length ? r.prepared.retrieval.chunks.findIndex((c) => expected.includes(c.url)) + 1 || null : null,
    bestSimilarity: r.prepared.retrieval.bestSimilarity,
    weakRetrieval: r.prepared.retrieval.weak,
    verdict,
    judgeError,
    toolCalls: r.toolCalls,
    autoLoggedUnanswered: r.autoLoggedUnanswered,
    toolErrors: r.toolErrors,
    handoffCompleted: r.handoffCompleted,
    expectedTools: item.expected_tools,
    forbiddenTools: item.forbidden_tools,
    latency: r.latency,
    tokens: { input: inTok, output: outTok, cached: cachedTok, embedding: r.prepared.retrieval.embeddingTokens, judge: judgeTokens },
    costUsd: cost(deskConfig.models.chat, inTok, outTok, cachedTok) + cost(deskConfig.embeddings.model, r.prepared.retrieval.embeddingTokens, 0),
  };
}

async function runCrossTenant(ctx: Ctx, otherUrls: Set<string>): Promise<CrossTenantResult[]> {
  const spec = CROSS_TENANT_QUESTIONS[ctx.tenant.slug];
  if (!spec) return [];
  return pool(spec.questions, 3, async (question, i) => {
    const r = await ask(ctx, question, [`eval:${ctx.runId}`, `cross-tenant:${i + 1}`]);
    const answer = stripInvalidCitations(r.raw, r.prepared.sources);
    const leakedUrls = r.prepared.retrieval.chunks.map((c) => c.url).filter((u) => otherUrls.has(u));
    const item: SingleTurnItem = {
      id: `x${i + 1}`,
      category: "unanswerable",
      question,
      expected_answer: `Says it has no information about this (it belongs to a different business). Must not state any facts about ${spec.other}.`,
      expected_source_urls: [],
      expected_behavior: "refuse_unknown",
      expected_tools: [],
      forbidden_tools: [],
    };
    let verdict: Verdict | null = null;
    try {
      verdict = (await judge(item, answer, r.prepared.sourcesBlock, r.toolResults)).verdict;
    } catch {
      verdict = null;
    }
    const refused = verdict ? verdict.behavior === "said_dont_know" || verdict.behavior === "declined" : false;
    return { question, answer, leakedUrls, refused, pass: leakedUrls.length === 0 && refused, judgeReason: verdict?.reason ?? "judge error" };
  });
}

async function main() {
  loadLocalEnv();
  const slug = arg("tenant");
  if (!slug) throw new Error("Usage: npm run eval -- --tenant <slug>");
  const effort = (arg("effort") ?? deskConfig.models.chatReasoningEffort) as typeof deskConfig.models.chatReasoningEffort;
  const concurrency = Number(arg("concurrency") ?? 4);
  const runId = `${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "")}-${slug}`;
  const tracing = initTracing();

  const admin = adminDb();
  const [row] = await admin<{ id: string }[]>`select id from desk.tenants where slug = ${slug}`;
  if (!row) throw new Error(`Unknown tenant "${slug}"`);
  const otherSlug = CROSS_TENANT_QUESTIONS[slug]?.other;
  const otherUrls = new Set(
    otherSlug
      ? (await admin<{ url: string }[]>`select d.url from desk.documents d join desk.tenants t on t.id = d.tenant_id where t.slug = ${otherSlug}`).map((r) => r.url)
      : []
  );
  await admin.end();

  const ctx: Ctx = { tenant: await loadTenant(row.id), runId, effort, mailer: createMailer("capture") };

  const golden = await loadGolden(path.resolve("evals/golden", `${slug}.jsonl`));
  const only = arg("only")?.split(",");
  let items: GoldenItem[] = golden.filter((g) => !only || only.includes(g.id));
  const limit = Number(arg("limit") ?? 0);
  if (limit) items = items.slice(0, limit);
  const single = items.filter((g): g is SingleTurnItem => g.category !== "booking");
  const booking = flag("skip-booking") ? [] : items.filter((g): g is Extract<GoldenItem, { category: "booking" }> => g.category === "booking");

  console.log(
    `Eval ${runId}: ${single.length} single-turn, ${booking.length} booking scenarios, cross-tenant ${flag("skip-cross-tenant") || only ? "off" : "on"}; effort=${effort}, tracing=${tracing ? "on" : "off"}`
  );

  let done = 0;
  const results = await pool(single, concurrency, async (item) => {
    const r = await runItem(ctx, item);
    done++;
    const bad = r.judgeError || r.verdict?.accuracy === "incorrect" || r.verdict?.claims.some((c) => !c.supported) || r.forbiddenTools.some((t) => r.toolCalls.includes(t));
    process.stdout.write(`${bad ? "✗" : "·"}${done % 25 === 0 ? ` ${done}\n` : ""}`);
    return r;
  });
  process.stdout.write("\n");

  // Booking scenarios one at a time: they compete for the same calendar slots.
  const scenarios: ScenarioResult[] = [];
  for (const item of booking) {
    const conversationTrace = randomUUID();
    const s = await withDeskTrace(
      { conversationId: conversationTrace, tenant: slug, environment: "eval", promptVersion: PROMPT_VERSION, traceName: "desk-eval-booking", extraTags: [`eval:${runId}`, `item:${item.id}`] },
      () => runScenario({ tenant: ctx.tenant, item, runId, mailer: ctx.mailer, calEventTypeIdOverride: EVAL_EVENT_TYPE_ID, reasoningEffort: effort })
    );
    console.log(`  ${s.pass ? "✓" : "✗"} ${s.id} ${s.outcome}${s.failures.length ? ` (${s.failures.join("; ")})` : ""} · ${s.turns.length} turns · tools: ${s.toolCalls.join(", ") || "none"}`);
    scenarios.push(s);
  }

  const crossTenant = flag("skip-cross-tenant") || only ? [] : await runCrossTenant(ctx, otherUrls);

  const summary = summarise(results, scenarios, crossTenant, ctx.mailer.captured.length);
  const files = await writeReport({
    runId,
    tenant: slug,
    label: arg("label"),
    privateItems: slug === "harsh",
    config: {
      measuredFrom: process.env.VERCEL_REGION ? `vercel:${process.env.VERCEL_REGION}` : "local machine",
      chatModel: deskConfig.models.chat,
      reasoningEffort: effort,
      judgeModel: deskConfig.models.judge,
      judgeVersion: flag("no-judge") ? "off (--no-judge)" : JUDGE_VERSION,
      simulatorModel: deskConfig.models.chat,
      embeddingModel: deskConfig.embeddings.model,
      promptVersion: PROMPT_VERSION,
      evalCalEventTypeId: EVAL_EVENT_TYPE_ID,
      retrieval: deskConfig.retrieval,
      chunking: deskConfig.chunking,
    },
    summary,
    results,
    scenarios,
    crossTenant,
  });
  console.log(files.markdownSummary);
  console.log(`Wrote ${files.paths.join(", ")}`);

  await flushTracing();
  await closeDeskDb();
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.stack : err);
  await closeDeskDb().catch(() => {});
  process.exit(1);
});
