import type { Metadata } from "next";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import About from "@/components/About";
import Skills from "@/components/Skills";
import ServicesTeaser from "@/components/ServicesTeaser";
import Speaking from "@/components/Speaking";
import Awards from "@/components/Awards";
import Connect from "@/components/Connect";
import SectionHeader from "@/components/SectionHeader";
import { TestimonialCard } from "@/components/Testimonials";
import FarewellNotes from "@/components/FarewellNotes";
import { farewellSection, publishedFarewellNotes, workshopTestimonials } from "@/content/testimonials";
import { getSiteSettings } from "@/lib/settings";
import { site, socials } from "@/content/site";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function PersonJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.title,
    url: site.url,
    image: `${site.url}/hero.png`,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.locality,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    alumniOf: { "@type": "CollegeOrUniversity", name: "BITS Pilani" },
    sameAs: [socials.linkedin, socials.github, socials.instagram, socials.youtube],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default async function Home() {
  const settings = await getSiteSettings();
  const featuredWorkshop = workshopTestimonials[0];

  return (
    <main>
      <PersonJsonLd />
      <Hero availability={settings.availability} />
      <Stats />
      <Projects installs={settings.nourishInstalls} />
      <Experience />
      <About />
      <Skills />
      <ServicesTeaser />
      <Speaking />
      <Awards />
      {publishedFarewellNotes.length > 0 && (
        <section id="notes" aria-labelledby="notes-heading" className="bg-[#f5f5f7] py-[100px] px-6 overflow-hidden scroll-mt-[52px]">
          <div className="max-w-[1200px] mx-auto">
            <SectionHeader
              id="notes-heading"
              eyebrow={farewellSection.eyebrow}
              title={farewellSection.heading}
              sub={farewellSection.sub}
              tone="light"
            />
            <FarewellNotes notes={publishedFarewellNotes} />
            {farewellSection.linkedinPostUrl && (
              <p className="mt-10">
                <a
                  href={farewellSection.linkedinPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15px] font-medium text-[#0066cc] hover:underline underline-offset-2"
                >
                  {farewellSection.linkedinPostLabel}
                </a>
              </p>
            )}
          </div>
        </section>
      )}
      {featuredWorkshop && (
        <section id="workshop-note" className="bg-white py-[100px] px-6 scroll-mt-[52px]">
          <div className="max-w-[1200px] mx-auto">
            <SectionHeader eyebrow="From a workshop" title="What people I've worked with say" tone="light" />
            <div className="max-w-[760px]">
              <TestimonialCard t={featuredWorkshop} />
            </div>
          </div>
        </section>
      )}
      <Connect settings={settings} />
    </main>
  );
}
