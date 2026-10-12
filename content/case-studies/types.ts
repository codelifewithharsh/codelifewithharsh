// Case studies follow Problem → What I built → Results → Stack.
// Any string containing "[FILL" is rendered as a visible placeholder.

export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
  meta: string[];
  problem: string[];
  built: string[];
  /** Bulleted highlights under "What I built". */
  highlights?: { title: string; body: string }[];
  /** "{nourish_installs}" is replaced with the live Supabase value. */
  results: string[];
  learned?: string[];
  stack: string[];
  screenshots?: { src: string; alt: string }[];
};
