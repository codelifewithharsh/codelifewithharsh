import type { CaseStudy } from "./types";

export const aiJobAssistant: CaseStudy = {
  slug: "ai-job-assistant",
  title: "AI Job Assistant",
  summary: "Send a job link in Telegram and get a fit score, then a cover letter, a recruiter email and resume suggestions.",
  theme: "coral",
  figure: { value: "n8n", label: "featured on the official template library" },
  facts: [
    { label: "Role", value: "Personal project" },
    { label: "Status", value: "Open source" },
    { label: "Recognition", value: "Featured on n8n's official template library" },
  ],
  flow: {
    title: "From link to application",
    steps: [
      { title: "Send a link", body: "You paste a job link into a Telegram chat." },
      { title: "Read the listing", body: "Apify scrapes the job page and the workflow tidies it up." },
      { title: "Score the fit", body: "Your resume is pulled from Pinecone and compared with the listing. A poor fit stops here." },
      { title: "Approve and draft", body: "Once you approve, OpenAI drafts the documents and Google Sheets logs the application." },
    ],
  },
  problem: [
    "Working out whether a job is a good fit, then tailoring a resume and cover letter for it, is slow to do by hand for every link.",
  ],
  built: [
    "An n8n workflow you drive from Telegram. Send it a job link and it scrapes the listing, scores your fit using RAG over vector embeddings in Pinecone, and asks whether you want to apply. If you say yes, it drafts a cover letter and recruiter email and suggests improvements to your resume.",
  ],
  results: ["Featured on n8n's official template library", "Open source on GitHub"],
  stack: ["n8n", "OpenAI", "Pinecone", "Apify", "Google Sheets", "RAG"],
};
