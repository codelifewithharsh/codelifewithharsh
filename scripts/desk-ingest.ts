// npm run desk:ingest -- --tenant <slug> [--dir <path>] [--dry-run] [--force]
//
// Idempotent: unchanged documents (same content_hash) are skipped, changed ones
// are re-chunked and re-embedded, and documents whose file was removed are
// deleted along with their chunks. Runs as the local admin role.

import { existsSync } from "node:fs";
import path from "node:path";
import { chunkDocument, type Chunk } from "../lib/desk/ingest/chunker";
import { embedTexts, toVectorLiteral } from "../lib/desk/ingest/embedder";
import { loadDocuments, type SourceDocument } from "../lib/desk/ingest/loader";
import { adminDb, requireEnv } from "./lib/admin-db";

const EMBED_USD_PER_1M_TOKENS = 0.02;

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function resolveDir(slug: string): string {
  const explicit = arg("dir");
  if (explicit) return path.resolve(explicit);
  for (const base of ["desk-data", "desk-data-example"]) {
    const dir = path.resolve(base, slug);
    if (existsSync(dir)) return dir;
  }
  throw new Error(`No content folder for "${slug}" in desk-data/ or desk-data-example/`);
}

async function main() {
  const slug = arg("tenant");
  if (!slug) throw new Error("Usage: npm run desk:ingest -- --tenant <slug>");
  const dryRun = process.argv.includes("--dry-run");
  const force = process.argv.includes("--force");

  const sql = adminDb();
  if (!dryRun) requireEnv("OPENAI_API_KEY");

  try {
    const [tenant] = await sql<{ id: string }[]>`select id from desk.tenants where slug = ${slug}`;
    if (!tenant) throw new Error(`Unknown tenant "${slug}". Run npm run desk:seed first.`);

    const dir = resolveDir(slug);
    const docs = await loadDocuments(dir);
    const existing = await sql<{ id: string; url: string; content_hash: string }[]>`
      select id, url, content_hash from desk.documents where tenant_id = ${tenant.id}
    `;
    const byUrl = new Map(existing.map((d) => [d.url, d]));

    const changed: { doc: SourceDocument; chunks: Chunk[] }[] = [];
    let unchanged = 0;
    for (const doc of docs) {
      if (!force && byUrl.get(doc.url)?.content_hash === doc.contentHash) unchanged++;
      else changed.push({ doc, chunks: chunkDocument(doc.title, doc.body) });
    }
    const currentUrls = new Set(docs.map((d) => d.url));
    const removed = existing.filter((d) => !currentUrls.has(d.url));

    const allChunks = changed.flatMap((c) => c.chunks);
    console.log(`Tenant ${slug} ← ${path.relative(process.cwd(), dir)}`);
    console.log(
      `  documents: ${docs.length} found, ${changed.length} new/changed, ${unchanged} unchanged, ${removed.length} to delete`
    );
    if (allChunks.length) {
      const sizes = allChunks.map((c) => c.tokenCount);
      console.log(
        `  chunks to embed: ${allChunks.length} (tokens min ${Math.min(...sizes)}, max ${Math.max(...sizes)}, total ${sizes.reduce((a, b) => a + b, 0)})`
      );
    }
    if (dryRun) {
      for (const { doc, chunks } of changed) {
        console.log(`  ${doc.file}: ${chunks.map((c) => `${c.tokenCount}t "${c.headingPath || "(intro)"}"`).join(", ")}`);
      }
      console.log("Dry run: nothing written.");
      return;
    }

    const { embeddings, tokens } = await embedTexts(allChunks.map((c) => c.content));
    let e = 0;

    await sql.begin(async (tx) => {
      for (const { doc, chunks } of changed) {
        const [row] = await tx<{ id: string }[]>`
          insert into desk.documents (tenant_id, url, title, content_hash, updated_at)
          values (${tenant.id}, ${doc.url}, ${doc.title}, ${doc.contentHash}, now())
          on conflict (tenant_id, url) do update set
            title = excluded.title, content_hash = excluded.content_hash, updated_at = now()
          returning id
        `;
        await tx`delete from desk.chunks where document_id = ${row.id}`;
        for (const c of chunks) {
          await tx`
            insert into desk.chunks (tenant_id, document_id, chunk_index, content, heading_path, embedding, token_count)
            values (${tenant.id}, ${row.id}, ${c.index}, ${c.content}, ${c.headingPath},
                    ${toVectorLiteral(embeddings[e++])}::extensions.vector, ${c.tokenCount})
          `;
        }
      }
      if (removed.length) {
        await tx`delete from desk.documents where id in ${tx(removed.map((d) => d.id))}`;
      }
    });

    const [totals] = await sql<{ docs: number; chunks: number }[]>`
      select (select count(*)::int from desk.documents where tenant_id = ${tenant.id}) as docs,
             (select count(*)::int from desk.chunks where tenant_id = ${tenant.id}) as chunks
    `;
    console.log(
      `  embedded ${allChunks.length} chunks (${tokens} tokens, ~US$${((tokens / 1e6) * EMBED_USD_PER_1M_TOKENS).toFixed(5)})`
    );
    console.log(`  now stored: ${totals.docs} documents, ${totals.chunks} chunks`);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
