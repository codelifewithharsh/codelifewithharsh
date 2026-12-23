import type { Metadata } from "next";
import WorkGrid from "./WorkGrid";
import { breadcrumbs, JsonLd } from "@/lib/jsonld";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

const title = "Work: Projects and Case Studies | Harsh Goyal";
const description =
  "Fintech work at Zeta (PayZapp, Pluxee), an AI front desk, the Nourish app, n8n automations and websites, built by Harsh Goyal, a software engineer in Melbourne.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/work" },
  openGraph: { title, description, type: "website", locale: "en_AU", url: "/work" },
  twitter: { card: "summary_large_image", title, description },
};

export default async function WorkPage() {
  const settings = await getSiteSettings();
  return (
    <main className="wrap pb-24 pt-[116px] lg:pt-[140px]">
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }])} />
      <h1 className="display h1">Everything I&apos;ve built</h1>
      <p className="lead mb-10 mt-5 max-w-[38em]">
        Professional work at Zeta, products I&apos;ve shipped solo, AI automations and websites.
      </p>
      <WorkGrid installs={settings.nourishInstalls} />
    </main>
  );
}
