// Reads a tenant's markdown folder. One file per page or topic; frontmatter
// must have `title` and an absolute `url` (citations link to it).

import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const frontmatterSchema = z.object({
  title: z.string().trim().min(1),
  url: z.url({ protocol: /^https?$/ }),
});

export type SourceDocument = {
  file: string;
  title: string;
  url: string;
  body: string;
  contentHash: string;
};

export function parseDocument(file: string, raw: string): SourceDocument {
  const { data, content } = matter(raw);
  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join(".") || "frontmatter").join(", ");
    throw new Error(`${file}: invalid frontmatter (${fields}). Needs title and an absolute url.`);
  }
  const body = content.trim();
  if (!body) throw new Error(`${file}: empty body`);
  const { title, url } = parsed.data;
  const contentHash = createHash("sha256").update(`${title}\n${url}\n${body}`).digest("hex");
  return { file, title, url, body, contentHash };
}

export async function loadDocuments(dir: string): Promise<SourceDocument[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".md")).sort();
  const docs = await Promise.all(
    files.map(async (f) => parseDocument(f, await readFile(path.join(dir, f), "utf8")))
  );
  const seen = new Map<string, string>();
  for (const d of docs) {
    const prev = seen.get(d.url);
    if (prev) throw new Error(`${d.file} and ${prev} share the url ${d.url}`);
    seen.set(d.url, d.file);
  }
  return docs;
}
