import { site, socials } from "@/content/site";

export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so no string in the data can close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const person = {
  "@type": "Person",
  "@id": `${site.url}/#person`,
  name: site.name,
  alternateName: site.handle,
  jobTitle: site.title,
  url: site.url,
  image: `${site.url}/site/harsh-portrait.webp`,
  address: {
    "@type": "PostalAddress",
    addressLocality: site.locality,
    addressRegion: site.region,
    addressCountry: site.country,
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: "BITS Pilani" },
  knowsAbout: ["Flutter", "iOS", "React", "Next.js", "TypeScript", "AI agents", "Retrieval-augmented generation", "LLM evaluation"],
  sameAs: [socials.linkedin, socials.github, socials.instagram, socials.youtube],
};

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${site.url}${it.path}` })),
  };
}
