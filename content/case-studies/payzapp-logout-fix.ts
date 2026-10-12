// DRAFT — Harsh to review
import type { CaseStudy } from "./types";

export const payzappLogoutFix: CaseStudy = {
  slug: "payzapp-logout-fix",
  title: "Fixing PayZapp's forced logouts",
  summary:
    "As primary on-call, tracked down the bug logging users out unexpectedly; forced logouts fell from 56,941 to 454 — a 99.2% drop.",
  meta: ["Zeta", "Primary on-call"],
  problem: [
    "PayZapp users were being logged out unexpectedly. Forced logouts had reached 56,941.",
  ],
  built: [
    "As primary on-call, I tracked down the bug behind the forced logouts.",
    // TODO(harsh): [FILL] root cause in one public-safe sentence.
    "[FILL: root cause in one public-safe sentence]",
  ],
  results: ["Forced logouts fell from 56,941 to 454", "A 99.2% drop"],
  // TODO(harsh): [FILL] confirm the stack for this fix.
  stack: ["[FILL: stack]"],
};
