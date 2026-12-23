export const contactTopics = [
  "A full-time role",
  "A project for my business",
  "A workshop for my team",
  "Something else",
] as const;

export type ContactTopic = (typeof contactTopics)[number];

export const contactCopy = {
  heading: "Let's talk",
  sub: "Hiring for a role, or have a project in mind? I reply within one business day, Melbourne time.",
};
