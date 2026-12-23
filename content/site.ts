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
  visaLine: "MATES visa with full work rights, no sponsorship needed",
  timezone: "AEST",
  positioning:
    "A fintech-grade engineer, whose code 10M+ people trusted with their money, who now builds websites, AI agents and automations, fast and fixed-price, locally in Melbourne.",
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
  { label: "About", href: "/about" },
  { label: "Academy", href: "/academy" },
];

export const headerCta: NavItem = { label: "Let's talk", href: "/contact" };

export const footerSiteLinks: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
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

export const footerLegalLinks: NavItem[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refund-policy" },
];

/** Homepage statement: what changed after each thing shipped. Every figure is
    also on the resume, a case study or in docs/front-desk/RESUME_KIT.md. */
export type StatementRow = { project: string; href?: string; what: string; figure: string; from?: string };

export const statement: StatementRow[] = [
  { project: "MyCards, PayZapp", href: "/work/payzapp-cards", what: "Card additions after launch", figure: "+70%" },
  { project: "MyCards, PayZapp", href: "/work/payzapp-cards", what: "Card-management interactions", figure: "+610%" },
  { project: "MyCards, PayZapp", href: "/work/payzapp-cards", what: "Share of all HDFC Bank bill payments that now go through it", figure: "27%" },
  { project: "MyCards, PayZapp", href: "/work/payzapp-cards", what: "Defects after release", figure: "0" },
  { project: "AI front desk", href: "/work/ai-front-desk", what: "Test bookings completed, after my evals caught a timezone bug", from: "20%", figure: "100%" },
  { project: "AI front desk", href: "/work/ai-front-desk", what: "Cost to answer one visitor message, in US dollars", figure: "$0.0004" },
  { project: "Nourish", href: "/work/nourish", what: "OpenAI costs, cut by more than", figure: "−60%" },
  { project: "Live auction platform", what: "Page load times, during my internship", figure: "−40%" },
];

export const experience = [
  {
    role: "Software Development Engineer II",
    note: "Promoted from SDE I",
    company: "Zeta",
    companyLine: "US$2B fintech powering HDFC Bank's PayZapp and Pluxee",
    dates: "Sep 2024 – Sep 2026",
    place: "Bangalore",
    summary:
      "Flutter and native iOS for 10M+ users; built internal AI agents and tools for the team.",
    points: [
      "Built MyCards, PayZapp's first Flutter module inside the native iOS and Android apps, from concept to release",
      "Primary on-call for PayZapp: triaged production issues and wrote the root-cause analyses",
      "Modernised Pluxee's legacy Objective-C codebase and delivered iOS 26 compatibility on deadline, for 3.5M+ consumers",
      "Built a crash-detection agent, a daily PR-digest agent and reusable Claude skills the team adopted",
      "Built an LLM pipeline that turns Play Store reviews into action items, which won a Spot Award",
    ],
  },
  {
    role: "Frontend Developer Intern",
    note: null,
    company: "1ClickTech Global Services",
    companyLine: null,
    dates: "Jul 2023 – Dec 2023",
    place: "Gurugram",
    summary:
      "Led the frontend of a live auction platform in React/Next.js with SSR and WebSockets; cut page load times 40%.",
    points: [
      "Led the frontend of a live auction platform in React and Next.js, with server-side rendering and WebSockets",
      "Cut page load times by 40%",
    ],
  },
];

export const about = {
  paragraphs: [
    "I'm Harsh Goyal, a software engineer based in Melbourne. I spent two years at Zeta, the fintech behind HDFC Bank's PayZapp and Pluxee, shipping Flutter and native iOS features to more than 10 million people. When you work on a payments app, every bug is someone's money. I was promoted to SDE-2 and picked up six awards along the way.",
    "I started in React, leading the frontend of a live auction platform in Next.js, and learned production in Flutter. At Zeta I also built AI agents my team used every day. Outside work I build AI products end to end: an AI front desk that answers and books for businesses, Nourish, a nutrition app I designed and shipped solo, and an AI workflow featured on n8n's official template library. I teach what I learn on @codelifewithharsh.",
    "Right now I'm doing two things: looking for my next full-time role in Australia, and building websites, AI agents and automations for businesses that want software that actually works.",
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

export const fintechLine = "Two years in fintech, with NPCI compliance and financial-grade reliability.";

export const speaking = [
  {
    title: "Tech Conclave talk at Zeta",
    meta: "Dec 2025",
    body: "Why your app makes users wait for data it already has, and how to fix it.",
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
