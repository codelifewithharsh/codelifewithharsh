// Case studies follow Problem → What I built → Results → Stack.
// Any string containing "[FILL" is rendered as a visible placeholder.

export type CardTheme = "cobalt" | "ink" | "leaf" | "coral" | "amber";

export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
  theme: CardTheme;
  /** The one number on the project's card. "{nourish_installs}" is live. */
  figure: { value: string; label: string };
  /** Label/value pairs beside the story: role, dates, status. */
  facts: { label: string; value: string }[];
  problem: string[];
  built: string[];
  /** Ordered steps of how the system works, drawn as a flow. */
  flow?: { title: string; steps: { title: string; body: string }[]; note?: string };
  /** Detail blocks under "What I built". */
  highlights?: { title: string; items: { title: string; body: string }[] };
  /** "{nourish_installs}" is replaced with the live Supabase value. */
  results: string[];
  table?: { title: string; intro: string; columns: string[]; rows: string[][]; note?: string };
  learned?: string[];
  stack: string[];
  screenshots?: { src: string; alt: string }[];
  /** A wide screenshot, shown under the summary. */
  hero?: { src: string; alt: string; width: number; height: number };
};
