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
  /** Cal.com event type the assistant books into (codelifewithharsh account). */
  calEventTypeId: number | null;
  settings: Record<string, unknown>;
};

const tenants: TenantSeed[] = [
  {
    slug: "harsh",
    name: "Harsh Goyal",
    ownerEmail: "harshgoyal1415@gmail.com",
    calEventTypeId: 7522568, // "20-min intro"
    allowedOrigins: [
      "https://www.codelifewithharsh.com",
      "https://codelifewithharsh.com",
    ],
    // No localhost: the app's own origin is always allowed (lib/desk/origin.ts),
    // so local testing on :3000 works without listing it.
    settings: {
      assistantName: "Harsh's AI assistant",
      businessSummary:
        "Harsh Goyal is a Melbourne-based software engineer (ex-SDE-2 at Zeta) who builds websites, AI agents and automations for businesses, is open to full-time roles in Australia, and runs AI workshops.",
      bookingLabel: "20-min intro call",
      bookingLengthMinutes: 20,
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
    calEventTypeId: 7522569, // "Free trial class (demo)", hidden
    allowedOrigins: ["https://demo.codelifewithharsh.com", "http://localhost:4173"], // :4173 = demo-site served locally
    settings: {
      assistantName: "Northgate's AI assistant",
      businessSummary:
        "Northgate Learning Studio is a fictional small-group tutoring centre in Epping VIC for Years 3–12 (demo business).",
      bookingLabel: "Free trial class",
      bookingLengthMinutes: 60,
      // Trial classes: Mon–Thu 4–5 pm (desk-data-example/demo-tutoring/trial-class.md).
      bookingWindows: [{ days: [1, 2, 3, 4], start: "16:00", end: "17:00" }],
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
      const [row] = await sql<{ id: string; slug: string; site_key: string; cal_event_type_id: number | null }[]>`
        insert into desk.tenants (slug, name, site_key, allowed_origins, cal_event_type_id, owner_email, settings)
        values (
          ${t.slug}, ${t.name}, ${newSiteKey(t.slug)}, ${t.allowedOrigins},
          ${t.calEventTypeId}, ${t.ownerEmail}, ${sql.json(t.settings as postgres.JSONValue)}
        )
        on conflict (slug) do update set
          name              = excluded.name,
          allowed_origins   = excluded.allowed_origins,
          cal_event_type_id = excluded.cal_event_type_id,
          owner_email       = excluded.owner_email,
          settings          = excluded.settings
        returning id, slug, site_key, cal_event_type_id
      `;
      // site_key is public by design (it ships in the widget's script tag).
      console.log(`${row.slug.padEnd(14)} id=${row.id}  site_key=${row.site_key}  cal_event_type_id=${row.cal_event_type_id}`);
    }
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
