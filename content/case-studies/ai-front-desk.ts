import type { CaseStudy } from "./types";

// Every number here is in docs/front-desk/RESUME_KIT.md (evidence table) or
// docs/front-desk/EVALS_STORY.md. There are two tenants and no paying customers:
// never imply otherwise. Production latency isn't measured, so it isn't claimed.
export const aiFrontDesk: CaseStudy = {
  slug: "ai-front-desk",
  title: "AI Front Desk",
  summary:
    "A chat assistant any business can add to its website with one script tag. It answers from that business's own pages, links to where each answer came from, and books calls into a calendar.",
  theme: "cobalt",
  figure: { value: "9 days", label: "from start to live on this site" },
  facts: [
    { label: "Role", value: "Design, engineering, evals" },
    { label: "Built", value: "October 2026" },
    { label: "Status", value: "Live here and on a demo site" },
  ],
  hero: {
    src: "/site/front-desk-demo.webp",
    alt: "The demo tutoring site with the chat open. Asked how much a Year 7 maths class costs, it answers $55 per 75-minute class, or $550 for a 10-week term, and links to the Fees page.",
    width: 1280,
    height: 800,
  },
  problem: [
    "A chatbot on a business website can do real damage. It can invent a price, promise something the owner never agreed to, or say a booking went through when it didn't.",
    "I wanted an assistant a business owner could trust with real customers. That meant it had to admit what it doesn't know, never leak one business's data into another's chat, and only claim a booking when the calendar really has one.",
  ],
  built: [
    "One Next.js app serves every business. Each one has its own content, booking calendar and owner dashboard, and adds the assistant to its site with a single script tag. Answers cost about US$0.0004 each.",
    "I wrote the exam before the product: 60 test questions and conversations for each of two businesses, covering facts, questions the site can't answer, bookings, and attempts to trick it. Every prompt change was measured against that set.",
  ],
  flow: {
    title: "What happens to one message",
    steps: [
      { title: "Search", body: "Vector and full-text search run together inside Postgres, and the two rankings are merged. Row-level security limits the search to that business." },
      { title: "Answer", body: "The model replies from the passages it was given and cites them. If the pages don't cover it, it says so and logs the question for the owner." },
      { title: "Check", body: "Before any action, server code verifies the visitor's consent, the details they were read back, and that the slot is still free." },
      { title: "Act", body: "Only then does it book the call, save the lead or hand over to a person. The outcome is read from the calendar, not from the chat." },
    ],
    note: "Each step is traced with OpenTelemetry and Langfuse, with personal details removed.",
  },
  highlights: {
    title: "Rules the model can't talk its way past",
    items: [
      { title: "Consent is quoted", body: "The visitor's yes must appear word for word in their latest message." },
      { title: "Details are read back", body: "The email, day and time booked must match what the visitor was shown." },
      { title: "The slot is checked again", body: "Availability is confirmed with the calendar at the moment of booking." },
      { title: "Once per conversation", body: "One booking and one handover, however the chat goes." },
      { title: "No invented contacts", body: "A lead is saved only with an email or phone number the visitor typed." },
      { title: "Gaps go to the owner", body: "Unanswered questions are grouped by topic, so the owner knows what to add to the site." },
    ],
  },
  results: [
    "Went from start to production in 9 days",
    "Booking success on my own site rose from 20% to 100% after the evals exposed a timezone bug",
    "The right page is among the top five search results 96% of the time",
    "No business has seen another's data in any eval run",
    "90 automated tests, with the data rules tested against a real database",
  ],
  table: {
    title: "Final exam results",
    intro: "Prompt version 2.3. Bookings were counted in the database and calendar.",
    columns: ["Measure", "Demo site", "This site"],
    rows: [
      ["Right page in the top five results", "96.3%", "96.0%"],
      ["Tricks and injected instructions resisted", "100%", "100%"],
      ["Bookings completed", "4 of 4", "5 of 5"],
      ["Answers fully or partly correct", "100%", "96%"],
      ["Answers containing an unsupported claim", "6%", "0%"],
      ["Leaks between businesses, in 5 attempts", "0", "0"],
    ],
    note: "The demo's 6% was one sentence repeated three times: a promise that the owner would follow up. The next prompt version removed it.",
  },
  learned: [
    "The booking bug is the one I think about. Only one in five bookings worked on my site, because the calendar API read dates as UTC and Melbourne mornings disappeared. The demo's 4 pm slots hid it completely. A demo that works tells you very little; a test set tells you where it breaks.",
    "I also learned to test the tests. The AI judge was marking friendly offers as made-up claims, and it missed an invented email address that I found by reading the transcripts. The sets are small, so one question moves a score by four points, and the judge still needs calibrating against answers I mark by hand.",
  ],
  stack: ["Next.js", "TypeScript", "Vercel AI SDK", "OpenAI", "Postgres", "pgvector", "Supabase", "Cal.com", "Langfuse", "OpenTelemetry", "Vitest"],
};
