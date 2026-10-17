// npm run desk:seed
// Creates or updates the MVP tenants. Idempotent: matches on `slug`, and keeps
// an existing tenant's `site_key` so embedded widgets don't break.

import { randomBytes } from "node:crypto";
import type postgres from "postgres";
import { adminDb } from "./lib/admin-db";

type TenantSeed = {
  slug: string;
  name: string;
  ownerEmail: string;
  allowedOrigins: string[];
  settings: Record<string, unknown>;
};

const tenants: TenantSeed[] = [
  {
    slug: "harsh",
    name: "Harsh Goyal",
    ownerEmail: "harshgoyal1415@gmail.com",
    allowedOrigins: [
      "https://www.codelifewithharsh.com",
      "https://codelifewithharsh.com",
      "http://localhost:3000",
    ],
    settings: {
      assistantName: "Harsh's AI assistant",
      businessSummary:
        "Harsh Goyal is a Melbourne-based software engineer (ex-SDE-2 at Zeta) who builds websites, AI agents and automations for businesses, is open to full-time roles in Australia, and runs AI workshops.",
      bookingLabel: "20-min intro call",
      starters: [
        "Hiring? Ask about my experience",
        "Need a website or AI agent?",
        "Academy sessions",
      ],
      noAdviceTopics: ["medical", "legal", "financial", "immigration"],
      dailyMessageCap: 500,
      retentionDays: 90,
    },
  },
  {
    slug: "demo-tutoring",
    name: "Northgate Learning Studio (demo)",
    ownerEmail: "harshgoyal1415@gmail.com",
    allowedOrigins: ["https://demo.codelifewithharsh.com", "http://localhost:3000", "http://localhost:4173"],
    settings: {
      assistantName: "Northgate's AI assistant",
      businessSummary:
        "Northgate Learning Studio is a fictional small-group tutoring centre in Epping VIC for Years 3–12 (demo business).",
      bookingLabel: "Free trial class",
      starters: ["How much are classes?", "Book a free trial class", "What subjects do you teach?"],
      noOutcomePromises: ["test scores", "ATAR", "selective-school offers", "NAPLAN bands"],
      noAdviceTopics: ["medical", "legal", "financial", "immigration"],
      dailyMessageCap: 300,
      retentionDays: 90,
    },
  },
];

function newSiteKey(slug: string): string {
  return `pk_${slug.replace(/-/g, "_")}_${randomBytes(12).toString("hex")}`;
}

async function main() {
  const sql = adminDb();
  try {
    for (const t of tenants) {
      const [row] = await sql<{ id: string; slug: string; site_key: string }[]>`
        insert into desk.tenants (slug, name, site_key, allowed_origins, owner_email, settings)
        values (
          ${t.slug}, ${t.name}, ${newSiteKey(t.slug)}, ${t.allowedOrigins},
          ${t.ownerEmail}, ${sql.json(t.settings as postgres.JSONValue)}
        )
        on conflict (slug) do update set
          name            = excluded.name,
          allowed_origins = excluded.allowed_origins,
          owner_email     = excluded.owner_email,
          settings        = excluded.settings
        returning id, slug, site_key
      `;
      // site_key is public by design (it ships in the widget's script tag).
      console.log(`${row.slug.padEnd(14)} id=${row.id}  site_key=${row.site_key}`);
    }
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
