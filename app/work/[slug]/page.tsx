import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy } from "@/content/case-studies";
import { projects } from "@/content/projects";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};
  return {
    title: `${cs.title} — Case Study | Harsh Goyal`,
    description: cs.summary,
    alternates: { canonical: `/work/${cs.slug}` },
  };
}

// Draft placeholders stay visible so nothing missing is papered over.
function Text({ children }: { children: string }) {
  if (children.includes("[FILL")) {
    return (
      <mark className="bg-amber-100 text-amber-900 rounded px-1.5 py-0.5 border border-dashed border-amber-400">
        {children}
      </mark>
    );
  }
  return <>{children}</>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-10 border-t border-white/[0.08]">
      <h2 className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#2997ff] mb-5">{title}</h2>
      {children}
    </section>
  );
}

const linkLabels: Record<string, string> = {
  github: "GitHub",
  demo: "Watch demo",
  n8n: "View on n8n",
  store: "Google Play",
  appStore: "App Store",
  live: "Live site",
};

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();

  const settings = await getSiteSettings();
  const project = projects.find((p) => p.slug === slug);
  const links = Object.entries(project?.links ?? {}).filter(([, v]) => Boolean(v)) as [string, string][];
  const installs = settings.nourishInstalls;
  // "{nourish_installs}" comes from Supabase; without a value, drop the clause around it.
  const results = cs.results.map((r) =>
    installs ? r.replace("{nourish_installs}", installs) : r.replace(/ with \{nourish_installs\} installs/, "")
  );

  return (
    <main className="bg-[#1d1d1f] min-h-screen pt-[52px]">
      <article className="max-w-[800px] mx-auto px-6 py-20">
        <nav aria-label="Breadcrumb" className="mb-10 text-[14px] text-white/55">
          <Link href="/work" className="hover:text-white transition-colors">← All work</Link>
        </nav>

        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#2997ff] mb-4">Case study</p>
        <h1 className="text-[38px] md:text-[54px] font-semibold text-white tracking-[-0.025em] leading-[1.05] mb-5">
          {cs.title}
        </h1>
        <p className="text-[19px] text-white/70 leading-[1.6] mb-6">{cs.summary}</p>
        <ul className="flex flex-wrap gap-2 mb-8">
          {cs.meta.map((m) => (
            <li key={m} className="text-[12px] text-white/70 bg-white/[0.06] rounded-full px-3 py-1">{m}</li>
          ))}
        </ul>

        {links.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {links.map(([key, href]) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[14px] font-medium text-white bg-white/[0.08] hover:bg-white/[0.14] rounded-full px-4 py-2 transition-colors"
              >
                {linkLabels[key] ?? key} ↗
              </a>
            ))}
          </div>
        )}

        <Section title="Problem">
          <div className="flex flex-col gap-4 text-[17px] text-white/75 leading-[1.75]">
            {cs.problem.map((p) => <p key={p}><Text>{p}</Text></p>)}
          </div>
        </Section>

        <Section title="What I built">
          <div className="flex flex-col gap-4 text-[17px] text-white/75 leading-[1.75]">
            {cs.built.map((p) => <p key={p}><Text>{p}</Text></p>)}
          </div>
          {cs.highlights && (
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cs.highlights.map((h) => (
                <li key={h.title} className="bg-[#272729] rounded-[16px] p-5 border border-white/[0.06]">
                  <h3 className="text-[15px] font-semibold text-white mb-1.5">{h.title}</h3>
                  <p className="text-[14px] text-white/65 leading-[1.6]">{h.body}</p>
                </li>
              ))}
            </ul>
          )}
          {cs.screenshots && cs.screenshots.length > 0 && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {cs.screenshots.map((s) => (
                <Image
                  key={s.src}
                  src={s.src}
                  alt={s.alt}
                  width={1080}
                  height={1920}
                  sizes="(min-width: 640px) 250px, 100vw"
                  className="rounded-[16px] w-full h-auto"
                />
              ))}
            </div>
          )}
        </Section>

        <Section title="Results">
          <ul className="flex flex-col gap-3">
            {results.map((r) => (
              <li key={r} className="text-[17px] text-white flex gap-3">
                <span className="text-[#2997ff]" aria-hidden="true">✓</span>
                <Text>{r}</Text>
              </li>
            ))}
          </ul>
        </Section>

        {cs.learned && (
          <Section title="What I learned">
            <div className="flex flex-col gap-4 text-[17px] text-white/75 leading-[1.75]">
              {cs.learned.map((p) => <p key={p}>{p}</p>)}
            </div>
          </Section>
        )}

        <Section title="Stack">
          <ul className="flex flex-wrap gap-2">
            {cs.stack.map((s) => (
              <li key={s} className="text-[13px] text-white/75 border border-white/[0.12] rounded-full px-3 py-1">
                <Text>{s}</Text>
              </li>
            ))}
          </ul>
        </Section>

        <div className="mt-10 pt-10 border-t border-white/[0.08] flex flex-wrap gap-3">
          <Link href="/#contact" className="bg-[#0066cc] hover:bg-[#0071e3] text-white text-[15px] px-[22px] py-[11px] rounded-full transition-colors">
            Let&apos;s talk
          </Link>
          <Link href="/work" className="border border-white/25 hover:border-white/50 text-white/85 text-[15px] px-[22px] py-[11px] rounded-full transition-colors">
            More work
          </Link>
        </div>
      </article>
    </main>
  );
}
