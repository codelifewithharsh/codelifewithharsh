// DRAFT — Harsh to review
import type { CaseStudy } from "./types";

export const nourish: CaseStudy = {
  slug: "nourish",
  title: "Nourish",
  summary:
    "An AI nutrition app for Indian vegetarians — designed, built and shipped solo, live on Google Play.",
  meta: ["Solo founder", "Built May–July 2026", "Live on Google Play"],
  problem: [
    "Nourish is a nutrition app for Indian vegetarians.",
    // TODO(harsh): [FILL] why Nourish — the problem it solves.
    "[FILL: the problem Nourish solves for Indian vegetarians, in one or two sentences]",
  ],
  built: [
    "I designed, built and shipped Nourish solo between May and July 2026, using Claude Code. The backend runs end to end on Supabase.",
    "It offers personalised 7-day meal plans, AI meal swaps, plain-text meal logging, protein targets, streaks and water tracking.",
  ],
  highlights: [
    {
      title: "Multimodal AI",
      body: "GPT-4o-mini vision splits a photo of a multi-dish plate into 4–8 tracked food items.",
    },
    {
      title: "UX for AI errors",
      body: "An edit-and-confirm flow lets users fix a wrong AI guess in one tap; corrections are saved as labelled data.",
    },
    {
      title: "Cost control",
      body: "Cut OpenAI costs 60%+ with a profile-bucketed response cache.",
    },
    {
      title: "Guardrails & security",
      body: "Per-user AI quotas in SECURITY DEFINER RPCs, Postgres row-level security, Edge Functions.",
    },
  ],
  results: ["Live on Google Play", "OpenAI costs cut by 60%+"],
  showInstalls: true,
  stack: ["TypeScript", "React Native", "Expo", "Supabase", "Postgres", "GPT-4o-mini", "NativeWind"],
  // TODO(harsh): [FILL] add 3–4 screenshots, e.g. { src: "/nourish/plan.png", alt: "…" }.
  screenshots: [],
};
