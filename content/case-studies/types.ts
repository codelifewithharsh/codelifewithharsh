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
  results: string[];
  stack: string[];
  /** Show the Supabase nourish_installs badge in Results. */
  showInstalls?: boolean;
  screenshots?: { src: string; alt: string }[];
};
