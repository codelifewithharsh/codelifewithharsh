// npm run desk:backfill-gaps
// Embeds unanswered questions that don't have an embedding yet (rows logged
// before Phase 3), so the dashboard's gaps report can group them.

import { embedTexts, toVectorLiteral } from "../lib/desk/ingest/embedder";
import { adminDb } from "./lib/admin-db";

async function main() {
  const sql = adminDb();
  try {
    const rows = await sql<{ id: string; question: string }[]>`
      select id, question from desk.unanswered_questions where embedding is null order by created_at
    `;
    if (!rows.length) return console.log("Nothing to backfill.");
    const { embeddings, tokens } = await embedTexts(rows.map((r) => r.question));
    await sql.begin(async (tx) => {
      for (const [i, r] of rows.entries()) {
        await tx`update desk.unanswered_questions set embedding = ${toVectorLiteral(embeddings[i])}::extensions.vector where id = ${r.id}`;
      }
    });
    console.log(`Embedded ${rows.length} questions (${tokens} tokens, ~US$${((tokens / 1e6) * 0.02).toFixed(6)})`);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
