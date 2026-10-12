import type { Metadata } from "next";
import Link from "next/link";
import { InstagramIcon } from "@/components/SocialIcons";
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
    <main className="bg-[#1d1d1f] min-h-screen pt-[52px]">
      {/* Header */}
      <section className="px-6 pt-20 pb-12">
        <div className="max-w-[900px] mx-auto">
          <h1 className="text-[44px] md:text-[64px] font-semibold text-white tracking-[-0.03em] leading-[1.02] mb-5">
            {resourcesHeader.title}
          </h1>
          <p className="text-[18px] md:text-[20px] text-white/70 leading-[1.6] max-w-[680px]">{resourcesHeader.sub}</p>
        </div>
      </section>

      {/* Resources */}
      <section aria-label="Resources" className="px-6 pb-20">
        <ul className="max-w-[900px] mx-auto flex flex-col gap-4">
          {publishedResources.map((r) => (
            <li
              key={r.title}
              className="bg-[#272729] rounded-[22px] p-6 sm:p-7 border border-white/[0.07] flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8"
            >
              <div className="flex-1 min-w-0">
                <span className="inline-block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#2997ff] bg-[#2997ff]/10 rounded-full px-2.5 py-0.5 mb-3">
                  {r.type}
                </span>
                <h2 className="text-[20px] md:text-[22px] font-semibold text-white tracking-tight leading-snug mb-1.5">
                  {r.title}
                </h2>
                <p className="text-[15px] text-white/70 leading-[1.6]">{r.whatYouGet}</p>
              </div>
              <div className="flex flex-wrap sm:flex-col sm:items-end items-center gap-3 flex-shrink-0">
                <a
                  href={r.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-[#0066cc] hover:bg-[#0071e3] text-white text-[15px] font-medium px-5 py-2.5 rounded-full transition-colors whitespace-nowrap"
                >
                  {r.ctaLabel} ↗
                </a>
                {r.reelUrl && (
                  <a
                    href={r.reelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[14px] text-white/70 hover:text-white transition-colors"
                  >
                    <InstagramIcon className="w-3.5 h-3.5" />
                    Watch the reel
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Stack */}
      <section aria-labelledby="stack-heading" className="px-6 pb-20">
        <div className="max-w-[900px] mx-auto">
          <h2 id="stack-heading" className="text-[28px] md:text-[34px] font-semibold text-white tracking-[-0.02em] mb-6">
            My stack
          </h2>
          <ul className="border-t border-white/[0.08]">
            {stack.map((tool) => (
              <li
                key={tool.name}
                className="py-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:gap-8"
              >
                <p className="text-[16px] font-semibold text-white sm:w-[160px] flex-shrink-0 mb-1 sm:mb-0">{tool.name}</p>
                <p className="text-[15px] text-white/70 leading-[1.6]">{tool.why}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-[100px]">
        <div className="max-w-[900px] mx-auto text-center bg-[#0066cc] rounded-[28px] px-6 py-14">
          <h2 className="text-[28px] md:text-[36px] font-semibold text-white tracking-[-0.022em] leading-[1.15] mb-7">
            {resourcesCta.heading}
          </h2>
          <Link
            href={resourcesCta.href}
            className="inline-flex bg-white text-[#0066cc] hover:bg-white/90 text-[15px] font-medium px-[22px] py-[11px] rounded-full transition-colors"
          >
            {resourcesCta.button} →
          </Link>
        </div>
      </section>
    </main>
  );
}
