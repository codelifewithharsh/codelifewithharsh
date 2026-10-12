// DRAFT — Harsh to review
import type { CaseStudy } from "./types";

export const payzappCards: CaseStudy = {
  slug: "payzapp-cards",
  title: "MyCards — PayZapp",
  summary:
    "Built PayZapp's first Flutter module inside the native iOS and Android apps — HDFC Bank's payments app, used by 10M+ people.",
  meta: ["Zeta", "Flutter inside native iOS/Android", "Won the Mountain Mover award"],
  problem: [
    "PayZapp is HDFC Bank's payments app, used by more than 10 million people, with native iOS and Android apps.",
    // TODO(harsh): [FILL] the problem MyCards set out to solve.
    "[FILL: what MyCards set out to fix for users, in one or two public-safe sentences]",
  ],
  built: [
    "MyCards was PayZapp's first Flutter module, running inside both the native iOS and Android apps.",
    "I owned the architecture and implementation in Flutter, built the shared UI components, and worked with design and product from concept to release.",
  ],
  results: [
    "70% rise in card additions",
    "27% of all HDFC bill payments",
    "610% jump in card-management interactions",
    "Zero post-release defects",
    "Won the Mountain Mover award",
  ],
  stack: ["Flutter", "Dart", "Native iOS", "Native Android"],
};
