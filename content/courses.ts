export type CourseStatus = "completed" | "not-running";

export type Course = {
  id: string;
  title: string;
  audience: string;
  format: string;
  duration: string;
  status: CourseStatus;
  summary: string;
  curriculum: string[];
  /** Optional callout shown above the CTA. */
  callout?: string;
  cta: { label: string; mailSubject: string };
  links: { attendeesReel?: string };
};

export const academyHeader = {
  title: "AI Academy",
  sub: "Live workshops on using AI properly at work — taught by an engineer who uses it in production every day.",
  statusTitle: "No public batches are running right now.",
  statusBody: "Interested in a future batch, or want a private workshop for your team?",
};

export const courses: Course[] = [
  {
    id: "ai-pm-workshop",
    title: "AI Workshop for Product Managers",
    audience:
      "Product managers who want to read code, prototype and speak engineering's language — no coding needed.",
    format: "One live session, Q&A included",
    duration: "2.5 hours",
    status: "completed",
    summary:
      "The AI terms PMs nod along to, explained properly — then hands-on with a real codebase: ask it questions, read a PR, ship a change.",
    curriculum: [
      "Why PMs got left behind",
      "RAG, MCP, evals, agents and embeddings in plain English",
      "Claude properly — Projects, Artifacts, Skills, scheduled routines",
      "Open a real codebase: ask it questions, read a PR, ship a change, build and deploy a site",
      "What an AI PM actually does",
      "How companies run AI agents in production",
      "Live Q&A",
    ],
    callout: "This masterclass has finished. Want the recording? Get in touch.",
    cta: { label: "Request the recording", mailSubject: "PM Masterclass recording" },
    links: { attendeesReel: "https://www.instagram.com/reel/DcY_KDBveML/" },
  },
  {
    id: "ai-basics-professionals",
    title: "AI Basics for Working Professionals",
    audience: "Non-technical and semi-technical professionals told to \"get AI-ready\".",
    format: "Two live sessions",
    duration: "4 hours total",
    // TODO(harsh): [CONFIRM] did a batch run? If yes, change to "completed".
    status: "not-running",
    summary:
      "How AI actually works, how to prompt it well, and how to use it safely — with live builds you can copy at work.",
    curriculum: [
      "Session 1 — How AI works (only the parts that matter), why it makes things up, picking tools by profession, Claude in depth, what to do if your company blocks AI",
      "Session 2 — Prompting (role, examples, format), context engineering, choosing models and controlling cost, data safety, automation vs workflow vs agent, live builds",
    ],
    cta: { label: "Register interest", mailSubject: "Register interest: AI Basics for Working Professionals" },
    links: {},
  },
  {
    id: "ai-basics-graduates",
    title: "AI Basics for Recent Graduates",
    audience: "Final-year students and recent grads about to start their first job.",
    format: "Two live sessions",
    duration: "4 hours total",
    // TODO(harsh): [CONFIRM] did a batch run? If yes, change to "completed".
    status: "not-running",
    summary:
      "The same backbone as the professionals' course, tuned for job search, interviews and the first 90 days.",
    curriculum: [
      "Session 1 — How AI works, why it makes things up, picking the right tools, Claude in depth",
      "Session 2 — Prompting, context engineering, choosing models, data safety, automation vs workflow vs agent, live builds",
      "Throughout — using AI for job search, interviews and your first 90 days",
    ],
    cta: { label: "Register interest", mailSubject: "Register interest: AI Basics for Recent Graduates" },
    links: {},
  },
  {
    id: "ai-unlocked",
    title: "AI Unlocked (ages 12–15)",
    audience: "Students in Years 7–10.",
    format: "Five live sessions, six hands-on projects",
    duration: "5 × 1.5 hours",
    // TODO(harsh): [CONFIRM] "completed" if the June 2026 batch ran, else keep "not-running".
    status: "not-running",
    summary:
      "Students build six real things with AI and learn how it works along the way.",
    curriculum: [
      "A personal AI chatbot",
      "An AI-generated song",
      "A trained image-recognition model",
      "A study podcast from their textbook",
      "An AI avatar",
      "An AI-built presentation",
    ],
    cta: { label: "Register interest", mailSubject: "Register interest: AI Unlocked (ages 12–15)" },
    links: {},
  },
];

export const statusLabel: Record<CourseStatus, string> = {
  completed: "Completed",
  "not-running": "Not currently running",
};

export const academyInstructor =
  "Harsh Goyal — software engineer, ex-SDE-2 at Zeta, BITS Pilani '24. Ran internal AI training for engineers at Zeta and spoke at Tech Conclave 2025.";

export const academyBottomCta = {
  heading: "Want a workshop for your team?",
  body: "Private sessions tailored to your tools and your work.",
};
