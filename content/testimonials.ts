// Quotes are used exactly as given — trim with "…", never reword.
// These are colleagues and workshop attendees, NOT clients. Never label them as client reviews.

export type Testimonial = {
  kind: "colleague" | "workshop";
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

export const testimonials: Testimonial[] = [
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

  // TODO(harsh): colleague slots — add ex-Zeta LinkedIn recommendations here.
  // { kind: "colleague", name: "", role: "", quote: "", sourceLabel: "LinkedIn recommendation",
  //   sourceUrl: socials.linkedinRecommendations, avatarUrl: null },
];

export const colleagueTestimonials = testimonials.filter((t) => t.kind === "colleague");
export const workshopTestimonials = testimonials.filter((t) => t.kind === "workshop");
