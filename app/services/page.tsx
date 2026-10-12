import type { Metadata } from "next";
import Link from "next/link";
import { FadeUp, StaggerGrid, StaggerItem } from "@/components/AnimatedSection";
import ContactForm from "@/components/ContactForm";
import ProjectCard from "@/components/ProjectCard";
import SectionHeader from "@/components/SectionHeader";
import ServiceCard from "@/components/ServiceCard";
import { TestimonialCard } from "@/components/Testimonials";
import {
  audiences,
  faqs,
  process,
  secondaryOffer,
  services,
  servicesFinalCta,
  servicesHero,
  whyMe,
} from "@/content/services";
import { getProject, servicesProofTitles } from "@/content/projects";
import { colleagueTestimonials } from "@/content/testimonials";
import { site } from "@/content/site";
import { getSiteSettings, telHref } from "@/lib/settings";

export const revalidate = 300;

const title = "Websites, AI Receptionists & Automation for Melbourne Businesses | Harsh Goyal";
const description =
  "Fixed-price websites, AI receptionists and n8n automation for Australian small businesses — built by a Melbourne software engineer who shipped fintech software to 10M+ people.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/services" },
  openGraph: { title, description, type: "website", locale: "en_AU", url: "/services" },
  twitter: { card: "summary_large_image", title, description },
};

function ServiceJsonLd({ email, phone }: { email: string; phone: string | null }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: `${site.name} — Websites, AI receptionists & automation`,
    url: `${site.url}/services`,
    image: `${site.url}/hero.png`,
    email,
    ...(phone ? { telephone: phone } : {}),
    founder: { "@type": "Person", name: site.name },
    address: {
      "@type": "PostalAddress",
      addressLocality: site.locality,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    areaServed: { "@type": "Country", name: "Australia" },
    priceRange: "A$199+",
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      name: s.title,
      ...(s.priceFrom
        ? {
            priceSpecification: {
              "@type": "PriceSpecification",
              minPrice: Number(s.priceFrom.replace(/[^\d.]/g, "")),
              priceCurrency: "AUD",
            },
          }
        : {}),
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export default async function ServicesPage() {
  const settings = await getSiteSettings();
  // With no booking link yet, "Book a call" falls back to the enquiry form on this page.
  const bookHref = settings.calLink ?? "#start";
  const bookLabel = settings.calLink ? "Book a free 20-min call" : "Get a free quote";
  const bookExternal = Boolean(settings.calLink);
  const proof = servicesProofTitles.map(getProject);

  const bookButton = (extra = "") => (
    <a
      href={bookHref}
      target={bookExternal ? "_blank" : undefined}
      rel={bookExternal ? "noopener noreferrer" : undefined}
      className={`inline-flex items-center gap-2 bg-[#0066cc] hover:bg-[#0071e3] text-white text-[16px] px-[24px] py-[12px] rounded-full transition-colors active:scale-95 ${extra}`}
    >
      {bookLabel} →
    </a>
  );

  return (
    <main className="pt-[52px]">
      <ServiceJsonLd email={settings.email} phone={settings.phone} />

      {/* Hero */}
      <section className="bg-[#1d1d1f] px-6 pt-20 pb-24">
        <div className="max-w-[1000px] mx-auto">
          <FadeUp>
            <p className="text-[11px] md:text-[12px] font-medium tracking-[0.12em] uppercase text-white/55 mb-6">
              Services · {site.location}
            </p>
          </FadeUp>
          <FadeUp delay={0.05}>
            <h1 className="text-[38px] sm:text-[50px] md:text-[60px] font-semibold text-white tracking-[-0.03em] leading-[1.05] mb-6">
              {servicesHero.title}
            </h1>
          </FadeUp>
          <FadeUp delay={0.1}>
            <p className="text-[17px] md:text-[19px] text-white/70 leading-[1.65] max-w-[760px] mb-10">{servicesHero.sub}</p>
          </FadeUp>
          <FadeUp delay={0.15}>
            <div className="flex flex-wrap items-center gap-4">
              {bookButton()}
              <a href="#proof" className="text-[15px] text-[#2997ff] hover:text-white transition-colors px-2 py-3">
                See what I&apos;ve built ↓
              </a>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* Who it's for */}
      <section aria-labelledby="who-heading" className="bg-[#272729] px-6 py-12">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-center gap-5">
          <h2 id="who-heading" className="text-[13px] font-semibold tracking-[0.14em] uppercase text-white/60 flex-shrink-0">
            Who it&apos;s for
          </h2>
          <ul className="flex flex-wrap gap-2">
            {audiences.map((a) => (
              <li key={a} className="text-[14px] text-white/85 bg-white/[0.06] border border-white/[0.08] rounded-full px-4 py-2">
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Offers */}
      <section id="offers" className="bg-[#f5f5f7] px-6 py-[100px]">
        <div className="max-w-[1200px] mx-auto">
          <SectionHeader eyebrow="What I build" title="Three things, done properly" sub="Prices are a starting point. You get a fixed quote before any work starts." tone="light" />
          <StaggerGrid className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {services.map((s) => (
              <StaggerItem key={s.id}>
                <ServiceCard service={s} bookHref={bookHref} />
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="mt-6 bg-white rounded-[22px] p-7 border border-black/[0.07]">
            <h3 className="text-[17px] font-semibold text-[#1d1d1f] mb-4">{secondaryOffer.title}</h3>
            <ul className="flex flex-col gap-3">
              {secondaryOffer.items.map((item) => (
                <li key={item.label} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-6 text-[15px]">
                  <span className="text-[#1d1d1f]/80">{item.label}</span>
                  <Link href={item.href === "/#contact" ? "#start" : item.href} className="text-[#0066cc] font-medium whitespace-nowrap hover:underline underline-offset-2">
                    {item.note} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#1d1d1f] px-6 py-[100px]">
        <div className="max-w-[1200px] mx-auto">
          <SectionHeader eyebrow="How it works" title="Four steps, no surprises" />
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {process.map((step, i) => (
              <li key={step.title} className="bg-[#272729] rounded-[18px] p-6 border border-white/[0.06]">
                <span className="w-8 h-8 rounded-full bg-[#0066cc] text-white text-[14px] font-semibold flex items-center justify-center mb-4" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="text-[17px] font-semibold text-white mb-1.5">{step.title}</h3>
                <p className="text-[14px] text-white/65 leading-[1.6]">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why me */}
      <section className="bg-[#272729] px-6 py-[100px]">
        <div className="max-w-[1200px] mx-auto">
          <SectionHeader eyebrow="Why me" title="An engineer, not an agency" />
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {whyMe.map((w) => (
              <li key={w.title} className="bg-[#1d1d1f] rounded-[18px] p-6 border border-white/[0.06]">
                <h3 className="text-[18px] font-semibold text-white mb-1.5">{w.title}</h3>
                <p className="text-[15px] text-white/65 leading-[1.6]">{w.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Proof */}
      <section id="proof" className="bg-[#f5f5f7] px-6 py-[100px] scroll-mt-[52px]">
        <div className="max-w-[1200px] mx-auto">
          <SectionHeader eyebrow="Proof" title="What I've built" tone="light" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {proof.map((p) => (
              <ProjectCard key={p.title} project={p} installs={settings.nourishInstalls} />
            ))}
          </div>

          {colleagueTestimonials.length > 0 && (
            <div className="mt-16">
              <h3 className="text-[24px] md:text-[28px] font-semibold text-[#1d1d1f] tracking-tight mb-6">
                What engineers and managers I&apos;ve worked with say
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {colleagueTestimonials.slice(0, 3).map((t) => (
                  <TestimonialCard key={t.name} t={t} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#1d1d1f] px-6 py-[100px]">
        <div className="max-w-[800px] mx-auto">
          <SectionHeader eyebrow="FAQ" title="Common questions" />
          <div className="border-t border-white/[0.08]">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-white/[0.08]">
                <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none text-[17px] font-medium text-white [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-white/50 text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="pb-5 text-[15px] text-white/70 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA + enquiry form */}
      <section id="start" className="bg-[#1d1d1f] px-4 sm:px-6 pb-[100px] scroll-mt-[52px]">
        <div className="max-w-[1200px] mx-auto rounded-[28px] overflow-hidden grid grid-cols-1 lg:grid-cols-5">
          <div className="lg:col-span-2 bg-[#0066cc] px-6 sm:px-8 py-14 lg:py-[72px] flex flex-col justify-center">
            <h2 className="text-[32px] md:text-[40px] font-semibold text-white tracking-[-0.022em] leading-[1.1] mb-6">
              {servicesFinalCta.heading}
            </h2>
            {settings.calLink && (
              <a
                href={settings.calLink}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start inline-flex items-center bg-white text-[#0066cc] hover:bg-white/90 text-[16px] font-medium px-[22px] py-[11px] rounded-full transition-colors mb-6"
              >
                Book a free call →
              </a>
            )}
            <p className="text-[15px] text-white/85">
              Or email{" "}
              <a href={`mailto:${settings.email}`} className="underline underline-offset-2 break-all">
                {settings.email}
              </a>
              {settings.phone && (
                <>
                  {" "}or call{" "}
                  <a href={telHref(settings.phone)} className="underline underline-offset-2">{settings.phone}</a>
                </>
              )}
              .
            </p>
          </div>
          <div className="lg:col-span-3 bg-white px-6 sm:px-8 py-14 lg:py-[72px] relative">
            <h3 className="text-[22px] font-semibold text-[#1d1d1f] tracking-tight mb-2">Tell me about the job</h3>
            <p className="text-[15px] text-[#1d1d1f]/60 mb-8">I&apos;ll come back with a fixed quote within 48 hours.</p>
            <ContactForm email={settings.email} defaultTopic="A project for my business" />
          </div>
        </div>
      </section>
    </main>
  );
}
