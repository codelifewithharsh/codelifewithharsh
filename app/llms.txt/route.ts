import { caseStudies } from "@/content/case-studies";
import { services } from "@/content/services";
import { site, socials } from "@/content/site";
import { formatPrice } from "@/lib/price";

export const dynamic = "force-static";

/** Plain-text summary for AI assistants (llmstxt.org), built from the content files. */
export function GET() {
  const link = (name: string, path: string, note: string) => `- [${name}](${site.url}${path}): ${note}`;
  const body = [
    `# ${site.name}`,
    `> ${site.title} in ${site.location}. ${site.visaLine}. Previously SDE-2 at Zeta, building PayZapp features used by 10M+ people. Builds web apps, mobile apps, AI agents and automations.`,
    "## Case studies",
    ...caseStudies.map((c) => link(c.title, `/work/${c.slug}`, c.summary)),
    "",
    "## Services (starting prices, AUD)",
    ...services.map((s) => link(s.shortTitle, `/services#${s.id}`, `${s.title}. ${formatPrice(s)}.`)),
    "",
    "## Pages",
    link("About", "/about", "Experience, skills, awards and talks"),
    link("All work", "/work", "Every project"),
    link("Academy", "/academy", "Live AI workshops"),
    link("Free resources", "/toolkit", "n8n templates and workflows"),
    link("Contact", "/contact", "Contact form, email and booking link"),
    `- [LinkedIn](${socials.linkedin})`,
    `- [GitHub](${socials.github})`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
