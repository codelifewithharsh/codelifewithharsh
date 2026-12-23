import type { CaseStudy } from "./types";
import { aiFrontDesk } from "./ai-front-desk";
import { payzappCards } from "./payzapp-cards";
import { nourish } from "./nourish";
import { aiJobAssistant } from "./ai-job-assistant";

export type { CaseStudy, CardTheme } from "./types";

export const caseStudies: CaseStudy[] = [aiFrontDesk, payzappCards, nourish, aiJobAssistant];

export function getCaseStudy(slug: string) {
  return caseStudies.find((c) => c.slug === slug);
}
