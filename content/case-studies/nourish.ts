import type { CaseStudy } from "./types";

export const nourish: CaseStudy = {
  slug: "nourish",
  title: "Nourish",
  summary:
    "An AI nutrition app for Indian vegetarians. Designed, built and shipped solo, and live on Google Play.",
  theme: "leaf",
  figure: { value: "{nourish_installs}", label: "installs on Google Play" },
  facts: [
    { label: "Role", value: "Solo founder" },
    { label: "Built", value: "May to July 2026" },
    { label: "Status", value: "Live on Google Play" },
  ],
  problem: [
    "Most calorie trackers are built around Western food. A typical Indian vegetarian meal is one plate of several dishes, such as dal, sabzi, roti and rice, and logging each one separately is slow enough that people give up.",
    "On top of that, getting enough protein without meat is a question vegetarians face every day, and generic apps don't help with it.",
  ],
  built: [
    "I designed and built Nourish on my own, from the UI to the database. You take a photo of your plate, and GPT-4o-mini's vision feature splits it into 4–8 separate food items to log. AI guesses are sometimes wrong, so one tap lets you correct an item, and each correction is saved as labelled data. On top of that sit personalised 7-day meal plans, AI meal swaps, protein targets, and streak and water tracking.",
    "Behind the scenes, a response cache cut OpenAI costs by more than 60%. Per-user AI limits and Postgres row-level security keep each person's data private and stop anyone from running up the bill.",
  ],
  results: [
    "Live on Google Play with {nourish_installs} installs",
    "Designed, built and shipped solo in about three months (May–July 2026), working with Claude Code",
    "OpenAI costs cut by more than 60%",
  ],
  learned: [
    "I built the full product before checking how often people would actually open it. Installs came quickly, but daily use didn't follow. Next time I'll put a rough version in front of ten real users before writing the backend. The engineering held up; the gap was in testing the idea first.",
  ],
  stack: ["TypeScript", "React Native", "Expo", "Supabase", "Postgres", "Edge Functions", "GPT-4o-mini"],
  screenshots: [
    { src: "/site/nourish-1.webp", alt: "Nourish home screen: daily calorie ring, nutrition breakdown, water tracker and the next meal with Log, Swap and Scan buttons" },
    { src: "/site/nourish-2.webp", alt: "Nourish plate scan: a photo of spaghetti split into separate items, each with portion controls and an edit button" },
    { src: "/site/nourish-3.webp", alt: "Nourish meal swap: the AI nutritionist suggests a replacement dinner, with Lighter, Hearty, Quick and Balanced options" },
  ],
};
