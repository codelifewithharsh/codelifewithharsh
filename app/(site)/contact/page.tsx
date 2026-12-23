import type { Metadata } from "next";
import Connect from "@/components/Connect";
import { breadcrumbs, JsonLd } from "@/lib/jsonld";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

const title = "Contact Harsh Goyal, Software Engineer in Melbourne";
const description = "Hiring for a role, have a project in mind, or want a workshop for your team? I reply within one business day, Melbourne time.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  openGraph: { title, description, type: "website", locale: "en_AU", url: "/contact" },
  twitter: { card: "summary_large_image", title, description },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <main className="bg-surface pt-[60px]">
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
      <Connect settings={settings} headingLevel="h1" sub={description} />
    </main>
  );
}
