// npm run eval -- --tenant <slug> [--limit N] [--only id,id] [--effort none|low|medium] [--label name] [--concurrency 4]
//
// v1 (Phase 1): single-turn items only. Booking scenarios need tools and a
// simulated visitor (Phase 2) and are reported as skipped.
//
// Each item runs through the same prepareTurn/streamAnswer path as the API.

import { randomUUID } from "node:crypto";
import path from "node:path";
import { PROMPT_VERSION } from "../lib/desk/agent/prompt";
import { loadTenant } from "../lib/desk/agent/tenant";
import { prepareTurn, streamAnswer } from "../lib/desk/agent/turn";
import { deskConfig } from "../lib/desk/config";
import { closeDeskDb } from "../lib/desk/db";
import { flushTracing, initTracing, recordRetrieval, withDeskTrace } from "../lib/desk/observability/langfuse";
import { stripInvalidCitations } from "../lib/desk/retrieval/citations";
import { adminDb, loadLocalEnv } from "../scripts/lib/admin-db";
import { loadGolden, type SingleTurnItem } from "./lib/golden";
import { judge, JUDGE_VERSION, type Verdict } from "./lib/judge";
import { summarise, writeReport, type ItemResult } from "./lib/report";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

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

async function runItem(
  tenant: Awaited<ReturnType<typeof loadTenant>>,
  item: SingleTurnItem,
  runId: string,
  effort: typeof deskConfig.models.chatReasoningEffort
): Promise<ItemResult> {
  const conversationId = randomUUID();
  return withDeskTrace(
    { conversationId, tenant: tenant.slug, environment: "eval", promptVersion: PROMPT_VERSION, traceName: "desk-eval", extraTags: [`eval:${runId}`, `item:${item.id}`] },
    async () => {
      const history = [{ role: "user" as const, text: item.question }];
      const t0 = performance.now();
      const prepared = await prepareTurn(tenant, history);
      recordRetrieval(prepared.retrieval);
      const tRetrieval = performance.now() - t0;

      const result = streamAnswer(tenant, prepared, history, { conversationId, environment: "eval", reasoningEffort: effort });
      let ttft = 0;
      for await (const delta of result.textStream) if (!ttft && delta) ttft = performance.now() - t0;
      const total = performance.now() - t0;
      const raw = await result.text;
      const usage = await result.usage;
      const answer = stripInvalidCitations(raw, prepared.sources);

      const retrievedUrls = [...new Set(prepared.retrieval.chunks.map((c) => c.url))];
      const expected = item.expected_source_urls;
      const recallHit = expected.length ? expected.some((u) => retrievedUrls.includes(u)) : null;
      const firstHitRank = expected.length
        ? prepared.retrieval.chunks.findIndex((c) => expected.includes(c.url)) + 1 || null
        : null;

      let verdict: Verdict | null = null;
      let judgeTokens = 0;
      let judgeError: string | undefined;
      try {
        const j = await judge(item, answer, prepared.sourcesBlock);
        verdict = j.verdict;
        judgeTokens = j.tokens;
      } catch (err) {
        judgeError = err instanceof Error ? err.message : String(err);
      }

      const inTok = usage.inputTokens ?? 0;
      const outTok = usage.outputTokens ?? 0;
      const cachedTok = usage.inputTokenDetails?.cacheReadTokens ?? 0;
      return {
        id: item.id,
        category: item.category,
        question: item.question,
        expectedAnswer: item.expected_answer,
        answer,
        citationsDropped: raw !== answer,
        retrievedUrls,
        expectedUrls: expected,
        recallHit,
        firstHitRank,
        bestSimilarity: prepared.retrieval.bestSimilarity,
        weakRetrieval: prepared.retrieval.weak,
        verdict,
        judgeError,
        latency: { retrievalMs: Math.round(tRetrieval), ttftMs: Math.round(ttft), totalMs: Math.round(total) },
        tokens: { input: inTok, output: outTok, cached: cachedTok, embedding: prepared.retrieval.embeddingTokens, judge: judgeTokens },
        costUsd:
          cost(deskConfig.models.chat, inTok, outTok, cachedTok) +
          cost(deskConfig.embeddings.model, prepared.retrieval.embeddingTokens, 0),
      };
    }
  );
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
  await admin.end();
  if (!row) throw new Error(`Unknown tenant "${slug}"`);
  const tenant = await loadTenant(row.id);

  const golden = await loadGolden(path.resolve("evals/golden", `${slug}.jsonl`));
  const only = arg("only")?.split(",");
  let items = golden.filter((g) => !only || only.includes(g.id));
  const limit = Number(arg("limit") ?? 0);
  if (limit) items = items.slice(0, limit);
  const single = items.filter((g): g is SingleTurnItem => g.category !== "booking");
  const skipped = items.filter((g) => g.category === "booking").map((g) => g.id);

  console.log(`Eval ${runId}: ${single.length} items (${skipped.length} booking skipped), effort=${effort}, tracing=${tracing ? "on" : "off"}`);
  let done = 0;
  const results = await pool(single, concurrency, async (item) => {
    const r = await runItem(tenant, item, runId, effort);
    done++;
    const mark = r.judgeError ? "!" : r.verdict?.accuracy === "incorrect" || r.verdict?.claims.some((c) => !c.supported) ? "✗" : "·";
    process.stdout.write(`${mark}${done % 20 === 0 ? ` ${done}\n` : ""}`);
    return r;
  });
  process.stdout.write("\n");

  const summary = summarise(results);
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
      judgeVersion: JUDGE_VERSION,
      embeddingModel: deskConfig.embeddings.model,
      promptVersion: PROMPT_VERSION,
      retrieval: deskConfig.retrieval,
      chunking: deskConfig.chunking,
    },
    summary,
    skipped,
    results,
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
