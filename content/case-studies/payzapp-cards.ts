import type { CaseStudy } from "./types";

export const payzappCards: CaseStudy = {
  slug: "payzapp-cards",
  title: "MyCards, PayZapp",
  summary:
    "Built PayZapp's first Flutter module inside the native iOS and Android apps. PayZapp is HDFC Bank's payments app, used by 10M+ people.",
  theme: "ink",
  figure: { value: "+70%", label: "card additions after launch" },
  facts: [
    { label: "Role", value: "Architecture and most of the Flutter code" },
    { label: "At", value: "Zeta, for HDFC Bank" },
    { label: "Recognition", value: "Mountain Mover award" },
  ],
  problem: [
    "PayZapp is HDFC Bank's payments app, used by more than 10 million people, with native iOS and Android apps.",
    "Before MyCards, adding, viewing and paying cards in PayZapp were spread across different parts of the app. MyCards brought them into one place. It was also PayZapp's first feature built in Flutter, so it had to prove that Flutter could run reliably inside two large native apps used by millions of people.",
  ],
  built: [
    "I owned the architecture and most of the Flutter code for MyCards, built as a module inside PayZapp's existing iOS and Android apps. I built shared UI components so the experience matched the rest of the app, and worked with design and product from the first concept through to release.",
  ],
  results: [
    "70% rise in card additions",
    "27% of all HDFC Bank bill payments now go through it",
    "610% jump in card-management interactions",
    "Zero defects after release",
    "Won Zeta's Mountain Mover award for shipping it at 10M+ scale",
  ],
  stack: ["Flutter", "Dart", "Native iOS", "Native Android"],
};
