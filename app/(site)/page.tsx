import type { Metadata } from "next";
import About from "@/components/About";
import Connect from "@/components/Connect";
import FarewellNotes from "@/components/FarewellNotes";
import FrontDesk from "@/components/FrontDesk";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import ServicesTeaser from "@/components/ServicesTeaser";
import Statement from "@/components/Statement";
import { site } from "@/content/site";
import { farewellSection, publishedFarewellNotes } from "@/content/testimonials";
import { JsonLd, person } from "@/lib/jsonld";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const settings = await getSiteSettings();

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            person,
            { "@type": "WebSite", "@id": `${site.url}/#website`, url: site.url, name: site.name, inLanguage: "en-AU", publisher: { "@id": person["@id"] } },
          ],
        }}
      />
      <Hero availability={settings.availability} installs={settings.nourishInstalls} />
      <Statement />
      <Projects installs={settings.nourishInstalls} />
      <FrontDesk />
      <ServicesTeaser />
      <About />
      {publishedFarewellNotes.length > 0 && (
        <section id="notes" aria-labelledby="notes-heading" className="bg-leaf-light py-20 lg:py-28">
          <div className="wrap">
            <h2 id="notes-heading" className="mb-10 text-[19px] font-bold">
              What my team said on my last day at Zeta, 30 September 2026
            </h2>
            <FarewellNotes notes={publishedFarewellNotes} />
            {farewellSection.linkedinPostUrl && (
              <p className="mt-12">
                <a href={farewellSection.linkedinPostUrl} target="_blank" rel="noopener noreferrer" className="text-[17px] font-bold underline decoration-2 underline-offset-4">
                  Read my farewell post on LinkedIn
                </a>
              </p>
            )}
          </div>
        </section>
      )}
      <Connect settings={settings} />
    </main>
  );
}
