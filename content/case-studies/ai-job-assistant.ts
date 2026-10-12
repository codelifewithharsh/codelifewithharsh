// DRAFT — Harsh to review
import type { CaseStudy } from "./types";

export const aiJobAssistant: CaseStudy = {
  slug: "ai-job-assistant",
  title: "AI Job Assistant",
  summary: "Drop a job link in Telegram; get a fit score, tailored resume and cover letter.",
  meta: ["Personal project", "Featured on n8n's official template library"],
  problem: [
    "Working out whether a job is a good fit, then tailoring a resume and cover letter for it, is slow to do by hand for every link.",
  ],
  built: [
    "An n8n workflow you drive from Telegram. Send it a job link and it scrapes the listing, scores your fit using RAG over vector embeddings in Pinecone, and drafts a tailored resume and cover letter.",
  ],
  results: ["Featured on n8n's official template library", "Open source on GitHub"],
  stack: ["n8n", "OpenAI", "Pinecone", "Apify", "Google Sheets", "RAG"],
};
