// /toolkit — free resources for people coming from Instagram.
// Only things I made. Any item without a URL doesn't render.

export type ResourceType = "Template" | "Workflow" | "Guide";

export type Resource = {
  title: string;
  /** One line: what you get. */
  whatYouGet: string;
  type: ResourceType;
  url: string | null;
  ctaLabel: string;
  reelUrl?: string;
};

export const resourcesHeader = {
  title: "Free AI resources",
  sub: "Templates, workflows and guides I've built and use myself. Free, no sign-up.",
};

export const resources: Resource[] = [
  {
    title: "100 n8n Workflow Templates",
    whatYouGet: "A hand-picked library of production-ready n8n templates for AI agents and business automation.",
    type: "Template",
    url: "https://github.com/codelifewithharsh/AI-Workflows",
    ctaLabel: "Get it on GitHub",
  },
  {
    title: "AI Job Assistant",
    whatYouGet: "An n8n workflow. Send a job link in Telegram and get a fit score, then a cover letter, a recruiter email and resume suggestions.",
    type: "Workflow",
    url: "https://n8n.io/workflows/14667",
    ctaLabel: "Open in n8n",
    reelUrl: "https://www.instagram.com/reel/DWqYkAeD-Lw/",
  },

  // TODO(harsh): workshop assets — add the URL only once the file exists
  // (host PDFs in Supabase Storage public-files/). Items with url: null are hidden.
  {
    title: "Prompt pack",
    whatYouGet: "The prompts I use every day, ready to copy.",
    type: "Guide",
    url: null,
    ctaLabel: "Download the PDF",
  },
  {
    title: "AI jargon one-pager",
    whatYouGet: "RAG, MCP, agents, evals and embeddings explained on one page.",
    type: "Guide",
    url: null,
    ctaLabel: "Download the PDF",
  },
  {
    title: "What not to paste into AI",
    whatYouGet: "A data-safety checklist for using AI at work.",
    type: "Guide",
    url: null,
    ctaLabel: "Download the PDF",
  },
  {
    title: "Model selection table",
    whatYouGet: "Which model to use for which job, and what it costs.",
    type: "Guide",
    url: null,
    ctaLabel: "Download the PDF",
  },
  {
    title: "Agent blueprint",
    whatYouGet: "A template for planning an AI agent before you build it.",
    type: "Guide",
    url: null,
    ctaLabel: "Download the PDF",
  },
];

export const publishedResources = resources.filter((r) => Boolean(r.url));

export const stack = [
  {
    name: "Claude Code",
    why: "I built Nourish and this site with it. It works across the whole codebase, so I spend my time on decisions instead of boilerplate.",
  },
  {
    name: "Claude",
    why: "Where I plan, write and review before touching code, and where I build reusable Skills.",
  },
  {
    name: "n8n",
    why: "The fastest way I know to wire tools together. My AI Job Assistant is on n8n's official template library.",
  },
  {
    name: "Supabase",
    why: "Postgres, auth, storage and row-level security in one place; it runs Nourish's backend end to end.",
  },
  {
    name: "Vercel",
    why: "Push to GitHub and it's live. It hosts this site and every web project I've shipped.",
  },
];

export const resourcesCta = {
  heading: "Want this built for your business instead?",
  button: "See services",
  href: "/services",
};
