export type Service = {
  id: string;
  title: string;
  shortTitle: string;
  priceFrom: string | null;
  priceUnit?: string;
  /** Second price line, e.g. a monthly fee on top of setup. */
  priceExtra?: string;
  scopeNote?: string;
  /** Starting prices in AUD, used by the estimator. Keep in step with the price text above. */
  estimate: { setup: number; monthly?: number; countable?: string };
  bullets: string[];
  proof?: { label: string; href: string };
  /** Shown only when the site's own chat bubble is live (NEXT_PUBLIC_DESK_WIDGET_KEY). */
  tryNow?: string;
  ctaHref: string;
};

export const servicesHero = {
  title: "Websites, AI receptionists and automation for Australian businesses.",
  sub: "I'm a Melbourne-based software engineer who has shipped fintech software to 10M+ people. I build the same way for small businesses: fixed price, plain English, and it works on day one.",
};

export const audiences = [
  "Cafés and restaurants",
  "Clinics and allied health",
  "Trades and home services",
  "Real estate",
  "Early-stage founders",
];

export const services: Service[] = [
  {
    id: "websites",
    title: "A website that brings in customers",
    shortTitle: "Websites",
    priceFrom: "A$199",
    estimate: { setup: 199 },
    scopeNote:
      "A$199 is a Starter site: one page (up to 5 sections), mobile-first, an enquiry form that lands in your inbox, and basic Google setup (local SEO basics, Google Business Profile link, analytics). You provide the text and photos.",
    bullets: [
      "Multi-page sites, online booking, copywriting and custom animation are quoted on the call",
      "Domain and hosting are in your name; I'll tell you the exact running cost up front",
      "Typical turnaround: about 1 week for a Starter site",
    ],
    proof: { label: "See websites I've built", href: "#proof" },
    ctaHref: "/contact",
  },
  {
    id: "ai-receptionist",
    title: "AI receptionist that never misses a call",
    shortTitle: "AI receptionist",
    priceFrom: "A$499",
    priceUnit: "setup",
    priceExtra: "+ from A$149/month",
    estimate: { setup: 499, monthly: 149 },
    scopeNote:
      "The monthly fee includes call costs up to a fair-use limit, stated in your quote.",
    bullets: [
      "Answers every call 24/7 in a natural voice",
      "Handles your FAQs and books appointments into your calendar",
      "Sends you a summary of every call",
    ],
    proof: {
      label: "See it working",
      href: "https://www.instagram.com/reel/DXMXqN-jzXY/",
    },
    ctaHref: "/contact",
  },
  {
    id: "automation",
    title: "Automation that gives you hours back",
    shortTitle: "Automation",
    priceFrom: "A$299",
    priceUnit: "per workflow",
    estimate: { setup: 299, countable: "workflow" },
    bullets: [
      "Connects tools you already use: forms, Gmail, Google Sheets, your CRM, Xero",
      "Examples: instant lead follow-ups, review requests after a job, invoice reminders",
      "Built on n8n, the same approach as my workflow featured on n8n's official template library",
    ],
    ctaHref: "/contact",
  },
  {
    id: "ai-front-desk",
    title: "AI front desk for your website",
    shortTitle: "AI front desk",
    priceFrom: "A$249",
    priceUnit: "setup",
    priceExtra: "+ A$99/month",
    estimate: { setup: 249, monthly: 99 },
    scopeNote:
      "Setup is free with a website build. Founding offer: the first 5 businesses get 30 days free, then A$79/month.",
    bullets: [
      "Answers visitors from your own content, with links to where each answer came from",
      "Books into your calendar and emails you every lead",
      "A gaps report of the questions it couldn't answer, so your site keeps improving",
    ],
    tryNow: "Try it now. It's the chat bubble on this page.",
    proof: { label: "See the demo site", href: "https://demo.codelifewithharsh.com" },
    ctaHref: "/contact",
  },
];

export const secondaryOffer = {
  title: "For founders and teams",
  items: [
    { label: "MVP mobile or web app (Flutter, React Native, Next.js)", note: "Custom quote", href: "/contact" },
    { label: "AI workshops for your team", note: "See the academy", href: "/academy" },
  ],
};

export const process = [
  { title: "Free 20-min call", body: "Tell me the problem." },
  { title: "Fixed quote within 48 hours", body: "Scope, price, timeline. No hourly surprises." },
  { title: "Build", body: "You see progress every week." },
  { title: "Launch", body: "Plus 30 days of fixes included." },
];

export const whyMe = [
  {
    title: "Built for real stakes.",
    body: "My last code handled payments for 10M+ people. Your booking form gets the same care.",
  },
  { title: "You talk to the engineer.", body: "No agency layers, no account managers." },
  { title: "Fixed price.", body: "You know the cost before I start." },
  { title: "Local.", body: "Melbourne-based, working AEST hours." },
];

export const faqs = [
  { q: "Do you work outside Melbourne?", a: "Yes, anywhere in Australia, remotely." },
  { q: "Who owns the work?", a: "You do. Code, domain and accounts are all in your name." },
  {
    q: "What are the ongoing costs?",
    a: "I'll list them in the quote (hosting, phone/AI usage). No hidden fees.",
  },
  { q: "How do I pay?", a: "By invoice and bank transfer: 50% to start, 50% at launch." },
];

export const servicesFinalCta = {
  heading: "Tell me what's slowing your business down.",
};
