// Static site facts. Anything that changes often (email, phone, cal link,
// resume, ABN, availability, Nourish installs) lives in Supabase — see lib/settings.ts.

export const site = {
  name: "Harsh Goyal",
  handle: "codelifewithharsh",
  url: "https://www.codelifewithharsh.com",
  title: "Software Engineer",
  location: "Melbourne, VIC",
  locality: "Melbourne",
  region: "VIC",
  country: "AU",
  workRights: "Full Australian work rights",
  visaLine: "MATES visa — full work rights, no sponsorship needed",
  timezone: "AEST",
  positioning:
    "A fintech-grade engineer — code that 10M+ people trusted with their money — who now builds websites, AI agents and automations, fast and fixed-price, locally in Melbourne.",
  introVideoId: "x73YM9j5faQ",
  education: {
    degree: "B.E. Electrical and Electronics Engineering",
    school: "BITS Pilani",
    year: "2024",
  },
} as const;

export const socials = {
  linkedin: "https://www.linkedin.com/in/code-life-with-harsh/",
  linkedinRecommendations:
    "https://www.linkedin.com/in/code-life-with-harsh/details/recommendations/",
  github: "https://github.com/codelifewithharsh",
  instagram: "https://www.instagram.com/codelifewithharsh",
  youtube: "https://youtube.com/@codelifewithharsh",
} as const;

export type NavItem = { label: string; href: string };

export const headerNav: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/#about" },
  { label: "Academy", href: "/academy" },
];

export const headerCta: NavItem = { label: "Let's talk", href: "/#contact" };

export const footerSiteLinks: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Academy", href: "/academy" },
  { label: "Free resources", href: "/toolkit" },
  { label: "Wedding invitations", href: "/weddings" },
  { label: "Resume", href: "/resume" },
];

export const footerElsewhereLinks: NavItem[] = [
  { label: "LinkedIn", href: socials.linkedin },
  { label: "GitHub", href: socials.github },
  { label: "Instagram", href: socials.instagram },
  { label: "YouTube", href: socials.youtube },
];

export const proofStrip = [
  { value: 10, decimals: 0, suffix: "M+", label: "people use PayZapp, where I built the cards module" },
  { value: 70, decimals: 0, suffix: "%", label: "rise in card additions after launch" },
  { value: 6, decimals: 0, suffix: "", label: "awards at Zeta, including The Shining Star (twice)" },
  { value: 1, decimals: 0, suffix: "M+", label: "views on my AI content on Instagram" },
];

export const experience = [
  {
    role: "Software Development Engineer II (promoted from SDE I)",
    company: "Zeta — US$2B fintech powering HDFC Bank's PayZapp and Pluxee",
    dates: "Sep 2024 – Sep 2026",
    place: "Bangalore",
    summary:
      "Flutter and native iOS for 10M+ users; built internal AI agents and tools for the team.",
  },
  {
    role: "Frontend Developer Intern",
    company: "1ClickTech Global Services",
    dates: "Jul 2023 – Dec 2023",
    place: "Gurugram",
    summary:
      "Led the frontend of a live auction platform in React/Next.js with SSR and WebSockets; cut page load times 40%.",
  },
];

export const about = {
  paragraphs: [
    "I'm Harsh Goyal, a software engineer based in Melbourne. I spent two years at Zeta — the fintech behind HDFC Bank's PayZapp and Pluxee — shipping Flutter and native iOS features to more than 10 million people, where a bug isn't an inconvenience, it's someone's money. I was promoted to SDE-2 and picked up six awards along the way.",
    "React was my first language — I led the frontend of a live auction platform in Next.js before Zeta; Flutter is where I learned production. At Zeta I also built AI agents my team used every day. Outside work I build AI products end to end — Nourish, an AI nutrition app I designed and shipped solo, and an AI workflow featured on n8n's official template library — and I teach what I learn on @codelifewithharsh.",
    "Right now I'm doing two things: looking for my next full-time role in Australia, and building websites, AI agents and automations for businesses that want software that actually works.",
  ],
  quickFacts: [
    "BITS Pilani '24 (B.E. EEE)",
    "Ex-SDE-2, Zeta",
    "Tech Conclave speaker",
    "Solo founder, Nourish",
  ],
};

export const skills = [
  {
    title: "AI & LLM",
    items: [
      "RAG (hybrid search)",
      "LLM evals (LLM-as-judge)",
      "Tool calling & guardrails",
      "Vercel AI SDK",
      "OpenAI APIs",
      "Claude",
      "Prompt engineering",
      "Embeddings",
      "pgvector",
      "Pinecone",
      "Agents",
      "n8n",
      "Vapi (voice agents)",
    ],
  },
  {
    title: "AI dev tools",
    items: ["Claude Code", "Codex", "GitHub Copilot", "Context engineering", "Claude Skills & agents"],
  },
  {
    title: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "Dart", "Swift", "Objective-C"],
  },
  {
    title: "Frameworks",
    items: ["React", "Next.js", "React Native", "Expo", "Flutter", "Node.js", "Tailwind CSS", "Framer Motion"],
  },
  {
    title: "Backend & data",
    items: ["Supabase", "Postgres", "Row-level security", "Edge Functions", "Serverless", "Vercel", "Firebase", "PostHog", "Git"],
  },
  {
    title: "Ways of working",
    items: ["Eval-driven development", "LLM observability (Langfuse)", "Agile sprints", "Unit & integration testing", "Technical docs", "Bitrise CI"],
  },
];

export const fintechLine = "Fintech · NPCI compliance · Financial-grade reliability";

export const speaking = [
  {
    title: "Tech Conclave talk at Zeta",
    meta: "Dec 2025",
    body: "Why your app makes users wait for data it already has — and how to fix it.",
  },
  {
    title: "Internal AI training at Zeta",
    meta: "Four-part series",
    body: "A series for engineers on slash commands, Copilot CLI and AI-in-practice habits.",
  },
  {
    title: "AI masterclass for product managers",
    meta: "2.5 hours · public",
    body: "RAG, MCP, agents and evals for PMs, in plain English.",
    href: "/academy",
  },
];

export const contentLine = "I teach people to build with Claude, Codex and n8n.";
