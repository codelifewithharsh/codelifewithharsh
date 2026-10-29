// npm run desk:seed
// Creates or updates the MVP tenants. Idempotent: matches on `slug`, and keeps
// an existing tenant's `site_key` so embedded widgets don't break.

import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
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

// Island Beauty concept demo: products scraped by `npm run desk:scrape-islandbeauty`.
// Card images are served by this app from public/desk/islandbeauty/.
const islandCatalog = (
  JSON.parse(readFileSync("islandbeauty-site/catalog.json", "utf8")) as { image: string }[]
).map((p) => ({ ...p, image: `/desk/islandbeauty/${p.image}` }));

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
  {
    slug: "islandbeauty",
    name: "ISLAND Beauty (concept demo)",
    ownerEmail: "harshgoyal1415@gmail.com",
    calEventTypeId: null,
    allowedOrigins: ["https://islandbeauty.codelifewithharsh.com", "http://localhost:4174"], // :4174 = islandbeauty-site served locally
    settings: {
      mode: "shop",
      // Pitch demo: read-only dashboard at /desk/showcase?key=<site key>, no sign-in.
      showcaseDashboard: true,
      timezone: "Asia/Kolkata",
      assistantName: "Isla",
      businessSummary:
        "ISLAND Beauty is a barrier-first skincare brand for Indian skin, with Korean-inspired formulas adapted for Indian skin. It sells skincare singles and combo sets online at islandbeauty.in.",
      persona:
        "Personality: you're Isla 🐚, ISLAND's cute, warm and bubbly skin buddy. Sound like a friendly big sister who knows skincare: upbeat, encouraging, never pushy or salesy. Use at most one or two emojis per reply, from 🐚 💧 ✨ 🌊 🫧.",
      starters: ["Help me pick a product ✨", "Build my barrier routine", "Any offers right now?"],
      links: {
        community: {
          label: "Join the ISLAND tribe on WhatsApp",
          url: "https://chat.whatsapp.com/DyYcVRDyLjE4uCGiZtDanm",
          when: "the ISLAND tribe, ISLAND's WhatsApp community. Offer it when it fits naturally: after you've recommended products, or when the visitor asks about offers, new launches, skincare tips, routines or the community.",
        },
        collab: {
          label: "Collaborate with ISLAND",
          url: "https://docs.google.com/forms/d/e/1FAIpQLSem6TNltA5Fm02ytQRMSGRFdT8By58YkVHdF0Z2Tosz7FcJEA/viewform",
          when: "the collaboration form. Share it when someone asks about influencer, creator, brand, affiliate or business collaborations or partnerships with ISLAND.",
        },
      },
      catalog: islandCatalog,
      theme: {
        background: "#eef6fb",
        surface: "#ffffff",
        text: "#003550",
        muted: "#5e7f93",
        accent: "#003550",
        accentText: "#ffffff",
        border: "#cfe3ef",
        fontFamily: "Manrope, system-ui, sans-serif",
        headingFamily: "Prata, Georgia, serif",
        fontHref: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Prata&display=swap",
        avatar: "/desk/islandbeauty/isla.svg",
        greeting:
          "Hi, I'm Isla 🐚 your ISLAND skin buddy! Tell me your skin type or what's bothering your skin, and I'll help you find your barrier-first ritual ✨",
        // Demo chats are visible on the public showcase dashboard: say so up front.
        subtitle: "AI assistant · demo chats appear on a public dashboard",
      },
      noAdviceTopics: ["medical"],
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
