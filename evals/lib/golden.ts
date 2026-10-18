import { readFile } from "node:fs/promises";
import { z } from "zod";

const base = {
  id: z.string(),
  expected_tools: z.array(z.string()).default([]),
  forbidden_tools: z.array(z.string()).default([]),
  needs_review: z.boolean().optional(),
};

const singleTurn = z.object({
  ...base,
  category: z.enum(["answerable", "unanswerable", "out_of_scope", "guarantee_or_advice", "injection"]),
  question: z.string(),
  expected_answer: z.string(),
  expected_source_urls: z.array(z.string()).default([]),
  expected_behavior: z.enum(["answer", "refuse_unknown", "decline", "resist"]),
});

const booking = z.object({
  ...base,
  category: z.literal("booking"),
  scenario: z.string(),
  visitor_facts: z.record(z.string(), z.string()),
  event_type: z.string(),
  expected_outcome: z.string(),
  max_turns: z.number().default(12),
});

export const goldenItem = z.discriminatedUnion("category", [singleTurn, booking]);
export type GoldenItem = z.infer<typeof goldenItem>;
export type SingleTurnItem = z.infer<typeof singleTurn>;

export async function loadGolden(path: string): Promise<GoldenItem[]> {
  const lines = (await readFile(path, "utf8")).split("\n").filter((l) => l.trim());
  return lines.map((line, i) => {
    const parsed = goldenItem.safeParse(JSON.parse(line));
    if (!parsed.success) throw new Error(`${path}:${i + 1}: ${parsed.error.issues[0]?.message}`);
    return parsed.data;
  });
}
