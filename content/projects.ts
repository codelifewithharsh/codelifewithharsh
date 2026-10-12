// All projects shown on / and /work. No paying clients yet — never word a
// project as client work.

export type ProjectCategory = "Professional" | "Products" | "AI & Automation" | "Websites";

export const projectCategories: ProjectCategory[] = [
  "Professional",
  "Products",
  "AI & Automation",
  "Websites",
];

export type ProjectLinks = {
  github?: string;
  demo?: string;
  live?: string;
  n8n?: string;
  store?: string;
  appStore?: string;
};

export type Project = {
  /** Set only when a case study exists under content/case-studies. */
  slug?: string;
  categories: ProjectCategory[];
  title: string;
  oneLiner: string;
  tags: string[];
  badge?: string;
  /** Show the Supabase `nourish_installs` value as a badge. */
  showInstalls?: boolean;
  links: ProjectLinks;
  results: string[];
  details?: string[];
  screenshots?: string[];
};

export const projects: Project[] = [
  {
    slug: "payzapp-cards",
    categories: ["Professional"],
    title: "MyCards — PayZapp",
    oneLiner:
      "Built PayZapp's first Flutter module inside the native iOS and Android apps — HDFC Bank's payments app, used by 10M+ people.",
    tags: ["Flutter", "iOS", "Android", "Fintech"],
    links: {
      store: "https://play.google.com/store/apps/details?id=com.hdfcbank.payzapp",
      appStore: "https://apps.apple.com/in/app/payzapp-upi-pixel-credit-card/id6443480917",
    },
    results: [
      "70% rise in card additions",
      "27% of all HDFC bill payments",
      "610% jump in card-management interactions",
      "Zero post-release defects",
      "Won the Mountain Mover award",
    ],
    details: [
      "Architecture and implementation in Flutter",
      "Built shared UI components",
      "Worked with design and product from concept to release",
    ],
  },
  {
    slug: "nourish",
    categories: ["Products"],
    title: "Nourish",
    oneLiner:
      "An AI nutrition app for Indian vegetarians — designed, built and shipped solo, live on Google Play.",
    tags: ["TypeScript", "React Native", "Expo", "Supabase", "Postgres", "GPT-4o-mini", "NativeWind"],
    showInstalls: true,
    links: {
      store: "https://play.google.com/store/apps/details?id=in.nourish.app",
    },
    results: [],
    details: [
      "Personalised 7-day meal plans",
      "AI meal swaps",
      "Plain-text meal logging",
      "Protein targets, streaks and water tracking",
    ],
    // TODO(harsh): [FILL] add 3–4 Nourish screenshots (paths under /public).
    screenshots: [],
  },
  {
    categories: ["Professional", "AI & Automation"],
    title: "Pluxee — iOS modernisation and AI agents",
    oneLiner:
      "Modernised a legacy Objective-C codebase for an employee-benefits platform with 3.5M+ consumers, and delivered iOS 26 compatibility on deadline.",
    tags: ["Swift", "Objective-C", "Claude"],
    links: {
      store: "https://play.google.com/store/apps/details?id=in.zeta.android",
      appStore: "https://apps.apple.com/in/app/pluxee-india/id1034765599",
    },
    results: [],
    details: [
      "Built a crash-detection agent that flags issues before production",
      "Built a daily PR-digest agent for the team",
      "Wrote reusable Claude skills and agents adopted across the team",
      "Rebuilt unit tests with agent-generated test cases",
    ],
  },
  {
    slug: "ai-job-assistant",
    categories: ["AI & Automation"],
    title: "AI Job Assistant",
    badge: "Featured on n8n's official template library",
    oneLiner:
      "Drop a job link in Telegram; get a fit score, tailored resume and cover letter.",
    tags: ["n8n", "OpenAI", "Pinecone", "Apify", "Google Sheets", "RAG"],
    links: {
      github: "https://github.com/codelifewithharsh/AI-Job-Assistant",
      n8n: "https://n8n.io/workflows/14667-evaluate-job-fit-and-generate-application-assets-from-telegram-links-with-openai-pinecone-apify-and-google-sheets/",
      demo: "https://www.instagram.com/reel/DWqYkAeD-Lw/",
    },
    results: [],
  },
  {
    categories: ["Websites"],
    title: "Aayush Grover — Online Fitness Coaching",
    oneLiner:
      "A website for Aayush Grover, an online fitness coach — coaching programs, a filterable before-and-after transformations gallery, BMI and calorie calculators, an FAQ and an enquiry form.",
    tags: ["Next.js", "Vercel"],
    // TODO(harsh): [CONFIRM] was this paid client work? If yes, the "no paying clients" copy rules change.
    links: {
      live: "https://grover-aayush.vercel.app/",
    },
    results: [],
  },
  {
    categories: ["Websites"],
    title: "The Rameshwaram Cafe",
    badge: "Concept build",
    oneLiner:
      "An unofficial concept website for The Rameshwaram Cafe, a South Indian restaurant chain — menu, story, values, timeline, awards and guest reviews.",
    tags: ["Next.js", "Vercel"],
    links: {
      live: "https://the-rameshwaram-cafe.vercel.app/",
    },
    results: [],
  },
  {
    categories: ["Websites"],
    title: "Sakura Matcha Bar",
    badge: "Concept build",
    oneLiner: "A cinematic, scroll-driven website concept for a matcha café.",
    tags: ["Next.js", "Tailwind", "Framer Motion", "Canvas scroll animation (240 frames)"],
    links: {
      live: "https://sakura-match-bar.vercel.app/",
    },
    results: [],
    screenshots: [],
  },
  {
    categories: ["AI & Automation"],
    title: "AI Voice Receptionist (property bookings)",
    oneLiner:
      "Call a number, ask about a flat, book a viewing — the agent checks calendar availability, answers tenant questions and books the appointment. No human on the line.",
    tags: ["Vapi", "Conversational AI", "Calendar integration"],
    links: {
      demo: "https://www.instagram.com/reel/DXMXqN-jzXY/",
    },
    results: [],
  },
  {
    categories: ["Professional", "AI & Automation"],
    title: "AI App Review Analyzer",
    badge: "Self-initiated at Zeta",
    oneLiner:
      "An LLM pipeline that turns Play Store reviews into pain points, severity trends and action items for the team. Won a Spot Award.",
    tags: ["Python", "LLM pipeline"],
    links: {},
    results: [],
    details: [
      "Made output reliable with batching, schema validation and retries",
      "Report metrics computed server-side",
    ],
  },
  {
    categories: ["AI & Automation"],
    title: "100 n8n Workflow Templates",
    oneLiner:
      "A hand-picked library of production-ready n8n templates for AI agents and business automation.",
    tags: ["n8n", "Automation", "AI workflows"],
    links: {
      github: "https://github.com/codelifewithharsh/AI-Workflows",
    },
    results: [],
  },
  {
    categories: ["Professional", "Websites"],
    title: "Live auction platform",
    badge: "Internship · 1ClickTech",
    oneLiner: "Led the frontend of a live auction platform; cut page load times 40%.",
    tags: ["React", "Next.js", "SSR", "WebSockets"],
    links: {},
    results: [],
  },
];

export function getProject(title: string): Project {
  const p = projects.find((x) => x.title === title);
  if (!p) throw new Error(`Unknown project: ${title}`);
  return p;
}

export const featuredProjectTitles = [
  "MyCards — PayZapp",
  "Nourish",
  "Pluxee — iOS modernisation and AI agents",
  "AI Job Assistant",
];

export const servicesProofTitles = [
  "Aayush Grover — Online Fitness Coaching",
  "The Rameshwaram Cafe",
  "Sakura Matcha Bar",
  "AI Voice Receptionist (property bookings)",
  "AI Job Assistant",
  "100 n8n Workflow Templates",
];
