import type { Metadata } from "next";
import Link from "next/link";
import { ArrowOut } from "@/components/icons";
import { breadcrumbs, JsonLd } from "@/lib/jsonld";
import { publishedResources, resourcesCta, resourcesHeader, stack } from "@/content/resources";

const title = "Free AI Resources | Harsh Goyal";
const description =
  "Free n8n templates, workflows and guides I've built and use myself. No sign-up.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/toolkit" },
  openGraph: { title, description, type: "website", locale: "en_AU", url: "/toolkit" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ToolkitPage() {
  return (
    <main>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Free AI resources", path: "/toolkit" }])} />
      <section className="wrap pb-16 pt-[116px] lg:pb-20 lg:pt-[140px]">
        <h1 className="display h1">{resourcesHeader.title}</h1>
        <p className="lead mt-6 max-w-[34em]">{resourcesHeader.sub}</p>
        <ul aria-label="Resources" className="mt-12 grid gap-5 lg:grid-cols-2">
          {publishedResources.map((r, i) => (
            <li key={r.title} className={`flex flex-col items-start justify-between gap-10 rounded-[20px] p-7 sm:p-9 ${i % 2 ? "bg-coral" : "bg-amber"}`}>
              <div>
                <h2 className="display h2">{r.title}</h2>
                <p className="mt-4 max-w-[30em] text-[18px] leading-relaxed">{r.whatYouGet}</p>
              </div>
              <p className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href={r.url!} target="_blank" rel="noopener noreferrer" className="btn bg-ink text-white hover:bg-white hover:text-ink">{r.ctaLabel} <ArrowOut /></a>
                {r.reelUrl && (
                  <a href={r.reelUrl} target="_blank" rel="noopener noreferrer" className="text-[17px] font-bold underline decoration-2 underline-offset-4">Watch the reel</a>
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="stack-heading" className="bg-surface py-20 lg:py-28">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
          <h2 id="stack-heading" className="display h2">My stack</h2>
          <dl className="border-t-2 border-ink">
            {stack.map((tool) => (
              <div key={tool.name} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[10rem_1fr]">
                <dt className="text-[18px] font-bold">{tool.name}</dt>
                <dd className="text-[17px] leading-relaxed text-ink-2">{tool.why}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="on-dark bg-ink py-20 text-white">
        <div className="wrap flex flex-wrap items-end justify-between gap-8">
          <h2 className="display h2 max-w-[16em]">{resourcesCta.heading}</h2>
          <Link href={resourcesCta.href} className="btn btn-white">{resourcesCta.button}</Link>
        </div>
      </section>
    </main>
  );
}
