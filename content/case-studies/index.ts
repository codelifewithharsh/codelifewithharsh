import type { CaseStudy } from "./types";
import { payzappCards } from "./payzapp-cards";
import { nourish } from "./nourish";
import { aiJobAssistant } from "./ai-job-assistant";

export type { CaseStudy };

export const caseStudies: CaseStudy[] = [payzappCards, nourish, aiJobAssistant];

export function getCaseStudy(slug: string) {
  return caseStudies.find((c) => c.slug === slug);
}
