import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { caseStudies } from "@/content/case-studies";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const routes = [
    { path: "", priority: 1 },
    { path: "/services", priority: 0.9 },
    { path: "/weddings", priority: 0.8 },
    { path: "/work", priority: 0.8 },
    ...caseStudies.map((c) => ({ path: `/work/${c.slug}`, priority: 0.7 })),
    { path: "/academy", priority: 0.6 },
    { path: "/toolkit", priority: 0.6 },
    { path: "/contact", priority: 0.4 },
    { path: "/privacy", priority: 0.2 },
    { path: "/terms", priority: 0.2 },
    { path: "/refund-policy", priority: 0.2 },
  ];
  return routes.map(({ path, priority }) => ({
    url: `${site.url}${path}`,
    lastModified,
    priority,
  }));
}
