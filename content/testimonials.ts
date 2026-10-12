// Quotes are used exactly as given — trim with "…", never reword.
// These are colleagues and workshop attendees, NOT clients. Never label them as client reviews.

export type WorkshopTestimonial = {
  kind: "workshop";
  name: string;
  role: string;
  course?: string;
  quote: string;
  outcome?: { label: string; url: string };
  sourceLabel: string;
  sourceUrl: string | null;
  videoUrl?: string | null;
  avatarUrl?: string | null;
};

// Farewell notes from my last day at Zeta. Verbatim — keep the exact wording,
// lowercase and punctuation. In the UI these are "notes", never
// "testimonials", "reviews" or "recommendations".
export type FarewellNote = {
  kind: "farewell";
  name: string;
  role: string;
  featured?: boolean;
  /** Shown under the featured pull quote, e.g. "my manager at Zeta". */
  attribution?: string;
  /** Small chip, e.g. "MyCards — PayZapp". */
  context?: string;
  /** Featured card only. */
  pullQuote?: string;
  /** A single message. */
  note?: string;
  /** Several consecutive messages. */
  noteBubbles?: string[];
  /** Only published entries render. */
  published: boolean;
};

export const workshopTestimonials: WorkshopTestimonial[] = [
  // TODO(harsh): confirm Leo has given permission to publish this message.
  {
    kind: "workshop",
    name: "Leo Varughese",
    role: "Product Manager",
    course: "AI Workshop for Product Managers",
    quote:
      "My fears and apprehensions about how to take the first steps, and where and what to look for when working with AI, were resolved with your session. I started and went live with this personal project of mine in 5 days straight… I am now more confident about my professional project, all thanks to you.",
    outcome: {
      label: "Built and launched in 5 days after the workshop",
      url: "https://thetwowheeljourneys.com",
    },
    sourceLabel: "LinkedIn message",
    sourceUrl: null, // private message — no public link
    // TODO(harsh): [CONFIRM] is https://www.instagram.com/reel/DcY_KDBveML/ Leo's video? If yes, put it here.
    videoUrl: null,
    avatarUrl: null,
  },
];

export const farewellSection = {
  eyebrow: "Last day at Zeta · 30 Sep 2026",
  heading: "Notes from my team",
  sub: "What my manager and teammates said when I left.",
  linkedinPostUrl:
    "https://www.linkedin.com/posts/code-life-with-harsh_postcards-from-zeta-ugcPost-7510945213066981376-OEw0/",
  linkedinPostLabel: "Read my farewell post on LinkedIn ↗",
};

// TODO(harsh): set `published: true` on each note once you're happy to show it.
export const farewellNotes: FarewellNote[] = [
  {
    kind: "farewell",
    name: "Vikram Bhati",
    role: "Senior Engineering Manager, Zeta — my manager on PayZapp",
    attribution: "my manager at Zeta",
    featured: true,
    context: "PayZapp (PZ)",
    pullQuote: "will miss the energy and positive outlook you brought in the team",
    noteBubbles: [
      "great time working with you",
      "and thanks a lot for all the contributions in PZ and Zeta",
      "will miss the energy and positive outlook you brought in the team",
      "All the best for future endeavours",
    ],
    published: false,
  },
  {
    kind: "farewell",
    name: "Prishita Jain",
    role: "Product Designer II, Zeta",
    note: "Lovely working with you Harsh Goyal. All the best for future endeavours!",
    published: false,
  },
  {
    kind: "farewell",
    name: "Sarvesh Pande",
    role: "Product, Zeta",
    note: "Lovely working with you Harsh, best of luck!",
    published: false,
  },
  {
    kind: "farewell",
    name: "Janith U",
    role: "QA, Zeta",
    context: "MyCards — PayZapp",
    note: "All the very best bro. Thanks for all the help during the testing phase for cards. Enjoy!",
    published: false,
  },
];

export const publishedFarewellNotes = farewellNotes.filter((n) => n.published);
