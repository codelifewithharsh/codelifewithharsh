import { countTokens } from "gpt-tokenizer";
import { describe, expect, it } from "vitest";
import { chunkDocument, splitSections } from "../ingest/chunker";
import { parseDocument } from "../ingest/loader";

const para = (words: number, seed = "word") =>
  Array.from({ length: words }, (_, i) => `${seed}${i}`).join(" ") + ".";

describe("splitSections", () => {
  it("tracks nested heading paths and resets on a shallower heading", () => {
    const body = ["Intro text.", "## Fees", "Fee text.", "### Discounts", "Discount text.", "## Location", "Address."].join("\n\n");
    const sections = splitSections(body);
    expect(sections.map((s) => s.path.join(" > "))).toEqual(["", "Fees", "Fees > Discounts", "Location"]);
  });

  it("ignores headings inside code fences", () => {
    const body = ["## Real", "```", "## not a heading", "```"].join("\n");
    expect(splitSections(body).map((s) => s.path.join(" > "))).toEqual(["Real"]);
  });

  it("drops headings with no body", () => {
    expect(splitSections("## Empty\n\n## Full\n\nText.").map((s) => s.path[0])).toEqual(["Full"]);
  });
});

describe("chunkDocument", () => {
  it("keeps a small page as one chunk, prefixed with title and heading path", () => {
    const chunks = chunkDocument("Fees", "## Term fees\n\n$45 per class.\n\n## Discounts\n\n10% sibling discount.");
    expect(chunks).toHaveLength(1);
    expect(chunks[0].content.startsWith("Fees > Term fees | Discounts\n\n")).toBe(true);
    expect(chunks[0].headingPath).toBe("Term fees | Discounts");
  });

  it("keeps each sub-heading inline with its own text when sections merge", () => {
    const [chunk] = chunkDocument("FAQ", "## Is there homework?\n\nYes, about 30 minutes.\n\n## Online?\n\nNo.");
    expect(chunk.content).toMatch(/## Is there homework\?\n\nYes, about 30 minutes\./);
    expect(chunk.content).toMatch(/## Online\?\n\nNo\./);
  });

  it("never exceeds maxTokens and splits long sections with overlap", () => {
    const body = "## Long\n\n" + Array.from({ length: 12 }, (_, i) => para(40, `p${i}w`)).join("\n\n");
    const chunks = chunkDocument("Page", body, { maxTokens: 200, overlapTokens: 60 });
    expect(chunks.length).toBeGreaterThan(1);
    for (const c of chunks) {
      expect(c.tokenCount).toBeLessThanOrEqual(200);
      expect(c.content.startsWith("Page > Long\n\n")).toBe(true);
      expect(c.tokenCount).toBe(countTokens(c.content));
    }
    // Overlap: each window after the first opens with text from the end of the previous one.
    for (let i = 1; i < chunks.length; i++) {
      const firstBody = chunks[i].content.split("\n\n")[1];
      expect(countTokens(firstBody)).toBeLessThanOrEqual(60);
      expect(chunks[i - 1].content.endsWith(firstBody)).toBe(true);
    }
  });

  it("hard-splits a single paragraph larger than the budget", () => {
    const chunks = chunkDocument("Page", para(600), { maxTokens: 150, overlapTokens: 20 });
    expect(chunks.length).toBeGreaterThan(3);
    chunks.forEach((c) => expect(c.tokenCount).toBeLessThanOrEqual(150));
  });

  it("numbers chunks from 0", () => {
    const body = Array.from({ length: 6 }, (_, i) => `## S${i}\n\n${para(80)}`).join("\n\n");
    const chunks = chunkDocument("Page", body, { maxTokens: 200, overlapTokens: 0 });
    expect(chunks.map((c) => c.index)).toEqual(chunks.map((_, i) => i));
  });
});

describe("parseDocument", () => {
  it("requires a title and an absolute url", () => {
    expect(() => parseDocument("a.md", "---\ntitle: A\n---\nBody")).toThrow(/url/);
    expect(() => parseDocument("a.md", "---\ntitle: A\nurl: /relative\n---\nBody")).toThrow(/url/);
    expect(() => parseDocument("a.md", "---\nurl: https://x.test/a\n---\nBody")).toThrow(/title/);
  });

  it("hashes title, url and body so any change triggers re-ingest", () => {
    const a = parseDocument("a.md", "---\ntitle: A\nurl: https://x.test/a\n---\nBody");
    const b = parseDocument("a.md", "---\ntitle: A\nurl: https://x.test/a\n---\nBody!");
    const c = parseDocument("a.md", "---\ntitle: B\nurl: https://x.test/a\n---\nBody");
    expect(new Set([a.contentHash, b.contentHash, c.contentHash]).size).toBe(3);
  });
});
