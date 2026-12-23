import type { CardTheme } from "./case-studies";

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
  /** Screenshot of the live site, shown on the card. */
  image?: { src: string; alt: string };
  /** Coloured figure tile, for a project with neither an image nor a case study. */
  tile?: { value: string; label: string; theme: CardTheme };
};

export const projects: Project[] = [
  {
    slug: "ai-front-desk",
    categories: ["Products", "AI & Automation"],
    title: "AI Front Desk",
    badge: "Live on this site",
    oneLiner:
      "A chat assistant any business can add with one script tag. It answers from that business's own pages, links to its source and books calls into a calendar.",
    tags: ["Next.js", "TypeScript", "Vercel AI SDK", "Postgres", "pgvector", "Langfuse"],
    links: { live: "https://demo.codelifewithharsh.com" },
    results: [
      "Built and shipped to production in 9 days",
      "100% booking success in evals",
      "0 leaks between businesses in every eval run",
    ],
    image: {
      src: "/site/front-desk-demo.webp",
      alt: "The demo tutoring site with the chat open. Asked how much a Year 7 maths class costs, it answers $55 per 75-minute class and links to the Fees page.",
    },
  },
  {
    slug: "payzapp-cards",
    categories: ["Professional"],
    title: "MyCards, PayZapp",
    oneLiner:
      "Built PayZapp's first Flutter module inside the native iOS and Android apps. PayZapp is HDFC Bank's payments app, used by 10M+ people.",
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
      "An AI nutrition app for Indian vegetarians. Designed, built and shipped solo, and live on Google Play.",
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
    screenshots: ["/nourish/screen-1.jpg", "/nourish/screen-2.jpg", "/nourish/screen-3.jpg"],
  },
  {
    categories: ["Professional", "AI & Automation"],
    title: "Pluxee: iOS modernisation and AI agents",
    tile: { value: "3.5M+", label: "consumers on the platform", theme: "amber" },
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
      "Send a job link in Telegram and get a fit score, then a cover letter, a recruiter email and resume suggestions.",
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
    title: "Aayush Grover, online fitness coaching",
    badge: "Concept build",
    oneLiner:
      "A showcase website for an online fitness coach, with coaching programs, a filterable before-and-after transformations gallery, BMI and calorie calculators, an FAQ and an enquiry form.",
    tags: ["Next.js", "Vercel"],
    links: {
      live: "https://grover-aayush.vercel.app/",
    },
    image: { src: "/site/aayush.webp", alt: "Homepage of the fitness coaching concept site, headed Get Stronger. Look Better. Live Freely." },
    results: [],
  },
  {
    categories: ["Websites"],
    title: "The Rameshwaram Cafe",
    badge: "Concept build",
    oneLiner:
      "An unofficial concept website for The Rameshwaram Cafe, a South Indian restaurant chain, with its menu, story, timeline, awards and guest reviews.",
    tags: ["Next.js", "Vercel"],
    links: {
      live: "https://the-rameshwaram-cafe.vercel.app/",
    },
    image: { src: "/site/rameshwaram.webp", alt: "Homepage of the Rameshwaram Cafe concept site, headed A taste of South Indian soul." },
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
    image: { src: "/site/sakura.webp", alt: "Opening scene of the Sakura Matcha Bar concept site: a glass of iced matcha on a dark counter" },
    results: [],
      },
  {
    categories: ["AI & Automation"],
    title: "AI Voice Receptionist (property bookings)",
    oneLiner:
      "Call a number, ask about a flat, book a viewing. The agent checks calendar availability, answers tenant questions and books the appointment. No human on the line.",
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

export const conceptSites = projects.filter((p) => p.badge === "Concept build");

export const servicesProofTitles = [
  "AI Front Desk",
  "Aayush Grover, online fitness coaching",
  "The Rameshwaram Cafe",
  "Sakura Matcha Bar",
  "AI Voice Receptionist (property bookings)",
  "AI Job Assistant",
];
