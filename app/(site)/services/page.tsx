import type { Metadata } from "next";
import Link from "next/link";
import Connect from "@/components/Connect";
import Estimator from "@/components/Estimator";
import { Arrow, ArrowOut, Plus, Tick } from "@/components/icons";
import ProjectCard from "@/components/ProjectCard";
import { getProject, servicesProofTitles } from "@/content/projects";
import { audiences, faqs, process as steps, secondaryOffer, services, servicesFinalCta, servicesHero, whyMe } from "@/content/services";
import { site } from "@/content/site";
import { breadcrumbs, JsonLd } from "@/lib/jsonld";
import { formatPrice } from "@/lib/price";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

const title = "Websites, AI Receptionists & Automation for Melbourne Businesses | Harsh Goyal";
const description =
  "Fixed-price websites, AI receptionists and n8n automation for Australian small businesses, built by a Melbourne software engineer who shipped fintech software to 10M+ people.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/services" },
  openGraph: { title, description, type: "website", locale: "en_AU", url: "/services" },
  twitter: { card: "summary_large_image", title, description },
};

const deskLive = Boolean(process.env.NEXT_PUBLIC_DESK_WIDGET_KEY);

export default async function ServicesPage() {
  const settings = await getSiteSettings();
  const proof = servicesProofTitles.map(getProject);

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: `${site.name}: websites, AI receptionists and automation`,
          url: `${site.url}/services`,
          image: `${site.url}/site/harsh-portrait.webp`,
          email: settings.email,
          ...(settings.phone ? { telephone: settings.phone } : {}),
          founder: { "@id": `${site.url}/#person` },
          address: { "@type": "PostalAddress", addressLocality: site.locality, addressRegion: site.region, addressCountry: site.country },
          areaServed: { "@type": "Country", name: "Australia" },
          priceRange: "A$199+",
          makesOffer: services.map((s) => ({
            "@type": "Offer",
            name: s.title,
            url: `${site.url}/services#${s.id}`,
            priceSpecification: { "@type": "PriceSpecification", minPrice: s.estimate.setup, priceCurrency: "AUD" },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])} />

      <section className="pt-[60px]">
        <div className="wrap pb-16 pt-14 lg:pb-20 lg:pt-20">
          <h1 className="display h1 max-w-[17em]">{servicesHero.title}</h1>
          <p className="lead mt-6 max-w-[42em]">{servicesHero.sub}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#estimate" className="btn btn-primary">Estimate my cost</a>
            {settings.calLink ? (
              <a href={settings.calLink} target="_blank" rel="noopener noreferrer" className="btn btn-line">Book a free 20-minute call</a>
            ) : (
              <a href="#start" className="btn btn-line">Send me a message</a>
            )}
          </div>
          <p className="mt-10 max-w-[48em] text-[17px] leading-relaxed text-ink-2">
            <span className="font-bold text-ink">Good for:</span>{" "}
            {audiences.map((a, i) => (i ? a.charAt(0).toLowerCase() + a.slice(1) : a)).join(", ")}.
          </p>
        </div>
      </section>

      <section id="offers" aria-label="Services" className="bg-surface">
        <div className="wrap">
          {services.map((s) => (
            <article key={s.id} id={s.id} className="grid gap-x-16 gap-y-6 border-b border-line py-14 last:border-0 lg:grid-cols-2 lg:py-20">
              <div>
                <h2 className="display h2">{s.title}</h2>
                <p className="mt-5 text-[20px] font-bold">{formatPrice(s)}</p>
                {s.scopeNote && <p className="mt-2 max-w-[36em] text-[17px] leading-relaxed text-ink-2">{s.scopeNote}</p>}
              </div>
              <div className="lg:pt-2">
                <ul className="flex flex-col gap-4">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[18px] leading-relaxed">
                      <Tick className="mt-1 h-5 w-5 shrink-0 text-cobalt" />
                      {b}
                    </li>
                  ))}
                </ul>
                {s.tryNow && deskLive && <p className="mt-5 text-[18px] font-semibold">{s.tryNow}</p>}
                <p className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-[17px]">
                  <a href="#start" className="link inline-flex items-center gap-2">Get a fixed quote <Arrow /></a>
                  {s.proof && (
                    <a
                      href={s.proof.href}
                      {...(s.proof.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="link inline-flex items-center gap-2"
                    >
                      {s.proof.label} {s.proof.href.startsWith("http") && <ArrowOut />}
                    </a>
                  )}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="estimate" aria-labelledby="estimate-heading" className="py-20 lg:py-28">
        <div className="wrap">
          <h2 id="estimate-heading" className="display h2">Work out a starting price</h2>
          <p className="lead mb-10 mt-4 max-w-[38em]">Pick what you need. Nothing is sent until you choose to send it.</p>
          <Estimator />
          <ul className="mt-14 border-t border-line text-[17px]">
            {[
              ...secondaryOffer.items.map((i) => ({ ...i, href: i.href === "/contact" ? "#start" : i.href })),
              { label: "Wedding invitations with live RSVP, for Indian weddings", note: "Try it with your names", href: "/weddings" },
            ].map((item) => (
              <li key={item.label} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b border-line py-4">
                <span>{item.label}</span>
                <Link href={item.href} className="link inline-flex items-center gap-2">{item.note} <Arrow /></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="process-heading" className="bg-leaf-light py-20 lg:py-28">
        <div className="wrap">
          <h2 id="process-heading" className="display h2">How it goes</h2>
          <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t-2 border-ink pt-4">
                <h3 className="display text-[22px] tracking-[-0.02em]">{i + 1}. {step.title}</h3>
                <p className="mt-2 text-[17px] leading-relaxed">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="why-heading" className="py-20 lg:py-28">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 id="why-heading" className="display h2">You hire the engineer, not an agency</h2>
          <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {whyMe.map((w) => (
              <div key={w.title}>
                <dt className="text-[20px] font-bold tracking-[-0.015em]">{w.title.replace(/\.$/, "")}</dt>
                <dd className="mt-2 text-[17px] leading-relaxed text-ink-2">{w.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="proof" aria-labelledby="proof-heading" className="bg-surface py-20 lg:py-28">
        <div className="wrap">
          <h2 id="proof-heading" className="display h2">Things I&apos;ve built</h2>
          <p className="lead mt-4 max-w-[38em]">The websites are concept builds, made to show what I can do. The AI projects have demos you can try or watch.</p>
          <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {proof.map((p) => (
              <li key={p.title}><ProjectCard project={p} installs={settings.nourishInstalls} headingLevel="h3" /></li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="py-20 lg:py-28">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 id="faq-heading" className="display h2">Common questions</h2>
          <div className="border-t-2 border-ink">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[19px] font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" />
                </summary>
                <p className="max-w-[40em] pb-6 text-[17px] leading-relaxed text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Connect
        settings={settings}
        id="start"
        heading={servicesFinalCta.heading.replace(/\.$/, "")}
        sub="Write a few lines about the job. I'll come back with a fixed quote within 48 hours."
        defaultTopic="A project for my business"
      />
    </main>
  );
}
