import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, ArrowOut, Tick } from "@/components/icons";
import { themeClass } from "@/components/theme";
import { CardsArt, Flow, Phones } from "@/components/WorkVisuals";
import { caseStudies, getCaseStudy } from "@/content/case-studies";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { breadcrumbs, JsonLd } from "@/lib/jsonld";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};
  const title = `${cs.title}: Case Study | Harsh Goyal`;
  return {
    title,
    description: cs.summary,
    alternates: { canonical: `/work/${cs.slug}` },
    openGraph: { title, description: cs.summary, type: "article", locale: "en_AU", url: `/work/${cs.slug}` },
    twitter: { card: "summary_large_image", title, description: cs.summary },
  };
}

const linkLabels: Record<string, string> = {
  github: "GitHub",
  demo: "Watch the demo",
  n8n: "n8n template",
  store: "Google Play",
  appStore: "App Store",
  live: "Open the demo site",
};

const prose = "flex max-w-[38em] flex-col gap-5 text-[18px] leading-[1.7]";

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();

  const { nourishInstalls: installs } = await getSiteSettings();
  const project = projects.find((p) => p.slug === slug);
  const links = Object.entries(project?.links ?? {}).filter(([, v]) => Boolean(v)) as [string, string][];
  // "{nourish_installs}" comes from Supabase; without a value, drop the clause around it.
  const results = cs.results.map((r) =>
    installs ? r.replace("{nourish_installs}", installs) : r.replace(/ with \{nourish_installs\} installs/, "")
  );
  const figure = cs.figure.value.includes("{") ? installs : cs.figure.value;
  const next = caseStudies[(caseStudies.indexOf(cs) + 1) % caseStudies.length];

  return (
    <main>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }, { name: cs.title, path: `/work/${cs.slug}` }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: cs.title,
          description: cs.summary,
          url: `${site.url}/work/${cs.slug}`,
          inLanguage: "en-AU",
          author: { "@type": "Person", "@id": `${site.url}/#person`, name: site.name, url: site.url },
          keywords: cs.stack.join(", "),
        }}
      />
      <article>
        <header className={`pt-[60px] ${themeClass[cs.theme]}`}>
          <div className="wrap pb-14 pt-8 lg:pb-20">
            <Link href="/work" className="inline-block py-2 text-[16px] font-semibold underline underline-offset-4">All work</Link>
            <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
              <div>
                <h1 className="display h1">{cs.title}</h1>
                <p className="mt-6 max-w-[34em] text-[clamp(1.1rem,1rem+0.5vw,1.35rem)] leading-relaxed">{cs.summary}</p>
                {links.length > 0 && (
                  <p className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[17px] font-bold">
                    {links.map(([key, href]) => (
                      <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 underline decoration-2 underline-offset-4">
                        {linkLabels[key] ?? key} <ArrowOut />
                      </a>
                    ))}
                  </p>
                )}
              </div>
              {figure && (
                <p>
                  <span className="display block text-[clamp(3.4rem,2.4rem+4.5vw,6rem)] tabular-nums">{figure}</span>
                  <span className="mt-2 block text-[18px]">{cs.figure.label}</span>
                </p>
              )}
            </div>
          </div>
        </header>

        {cs.hero && (
          <div className={themeClass[cs.theme]}>
            <div className="wrap">
              <Image src={cs.hero.src} alt={cs.hero.alt} width={cs.hero.width} height={cs.hero.height} priority sizes="(min-width: 1200px) 1136px, 100vw" className="h-auto w-full rounded-t-[16px]" />
            </div>
          </div>
        )}
        {cs.screenshots && (
          <div className="overflow-hidden bg-leaf-light"><div className="wrap py-12 lg:py-16"><Phones /></div></div>
        )}
        {slug === "payzapp-cards" && <div className="bg-ink"><div className="wrap pb-12"><CardsArt /></div></div>}

        <div className="wrap grid gap-x-16 gap-y-12 py-16 lg:grid-cols-[15rem_1fr] lg:py-24">
          <aside aria-label="Project facts" className="lg:sticky lg:top-24 lg:self-start">
            <dl className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
              {cs.facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-[16px] text-ink-2">{f.label}</dt>
                  <dd className="text-[17px] font-bold leading-snug">{f.value}</dd>
                </div>
              ))}
              <div className="sm:col-span-3 lg:col-span-1">
                <dt className="text-[16px] text-ink-2">Stack</dt>
                <dd className="text-[17px] font-bold leading-relaxed">{cs.stack.join(", ")}</dd>
              </div>
            </dl>
          </aside>

          <div className="flex min-w-0 flex-col gap-16">
            <section>
              <h2 className="display h2 mb-6">The problem</h2>
              <div className={prose}>{cs.problem.map((p) => <p key={p}>{p}</p>)}</div>
            </section>

            <section>
              <h2 className="display h2 mb-6">What I built</h2>
              <div className={prose}>{cs.built.map((p) => <p key={p}>{p}</p>)}</div>
            </section>

            {cs.flow && (
              <section>
                <h2 className="display h3 mb-6">{cs.flow.title}</h2>
                <Flow steps={cs.flow.steps} />
                {cs.flow.note && <p className="mt-6 text-[17px] text-ink-2">{cs.flow.note}</p>}
              </section>
            )}

            {cs.highlights && (
              <section className="rounded-[20px] bg-surface p-6 sm:p-9">
                <h2 className="display h3 mb-7">{cs.highlights.title}</h2>
                <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
                  {cs.highlights.items.map((h) => (
                    <div key={h.title}>
                      <dt className="text-[18px] font-bold">{h.title}</dt>
                      <dd className="mt-1 text-[17px] leading-relaxed text-ink-2">{h.body}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <section>
              <h2 className="display h2 mb-6">Results</h2>
              <ul className="max-w-[44em] border-t-2 border-ink">
                {results.map((r) => (
                  <li key={r} className="flex gap-3 border-b border-line py-4 text-[19px] font-semibold leading-snug">
                    <Tick className="mt-0.5 h-5 w-5 shrink-0 text-cobalt" />
                    {r}
                  </li>
                ))}
              </ul>
            </section>

            {cs.table && (
              <section>
                <h2 className="display h3">{cs.table.title}</h2>
                <p className="mb-6 mt-3 max-w-[38em] text-[17px] leading-relaxed text-ink-2">{cs.table.intro}</p>
                  <table className="w-full text-left text-[16px] sm:text-[17px]">
                    <thead>
                      <tr className="border-b-2 border-ink">
                        {cs.table.columns.map((c, i) => <th key={c} scope="col" className={`py-3 align-bottom font-bold ${i ? "w-[23%] pl-3 text-right" : ""}`}>{c}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {cs.table.rows.map((row) => (
                        <tr key={row[0]} className="border-b border-line">
                          <th scope="row" className="py-3.5 font-normal">{row[0]}</th>
                          {row.slice(1).map((cell, i) => <td key={i} className="py-3.5 pl-3 text-right font-bold tabular-nums">{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                {cs.table.note && <p className="mt-4 max-w-[38em] text-[16px] leading-relaxed text-ink-2">{cs.table.note}</p>}
              </section>
            )}

            {cs.learned && (
              <section>
                <h2 className="display h2 mb-6">What I learned</h2>
                <div className={prose}>{cs.learned.map((p) => <p key={p}>{p}</p>)}</div>
              </section>
            )}
          </div>
        </div>
      </article>

      <nav aria-label="Next case study" className={themeClass[next.theme]}>
        <Link href={`/work/${next.slug}`} className="wrap group flex items-center justify-between gap-6 py-12 lg:py-16">
          <span>
            <span className="block text-[17px]">Next case study</span>
            <span className="display h2 mt-1 block underline-offset-8 group-hover:underline">{next.title}</span>
          </span>
          <Arrow className="h-9 w-9 shrink-0 transition-transform group-hover:translate-x-2" />
        </Link>
      </nav>
    </main>
  );
}
