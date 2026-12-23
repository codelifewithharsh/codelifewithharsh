import type { CardTheme } from "@/content/case-studies";

// One colour per project, used on its wallet card, its panel and its case study.
export const themeClass: Record<CardTheme, string> = {
  cobalt: "on-dark bg-cobalt text-white",
  ink: "on-dark bg-ink text-white",
  leaf: "on-dark bg-leaf text-white",
  coral: "bg-coral text-ink",
  amber: "bg-amber text-ink",
};
