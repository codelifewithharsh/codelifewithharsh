import { FadeUp, SlideLeft, SlideRight } from "@/components/AnimatedSection";
import LiteYouTube from "@/components/LiteYouTube";
import { about, site } from "@/content/site";

export default function About() {
  return (
    <section id="about" className="bg-[#272729] py-[100px] px-6 overflow-hidden scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
          <SlideLeft>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#2997ff] mb-6">
              About
            </p>
            <h2 className="text-[34px] md:text-[42px] font-semibold text-white tracking-[-0.022em] leading-[1.15] mb-8">
              Hi, I&apos;m Harsh.
            </h2>
            {about.paragraphs.map((p, i) => (
              <FadeUp key={i} delay={0.1 + i * 0.06}>
                <p className="text-[17px] text-white/70 leading-[1.75] mb-6">{p}</p>
              </FadeUp>
            ))}
          </SlideLeft>

          <SlideRight delay={0.1}>
            <LiteYouTube id={site.introVideoId} title="Harsh Goyal — 1-minute intro" />
            <p className="text-[13px] text-white/55 mt-3">My 1-minute intro</p>

            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Quick facts">
              {about.quickFacts.map((fact) => (
                <li
                  key={fact}
                  className="bg-[#1d1d1f] rounded-[14px] px-4 py-3.5 border border-white/[0.06] text-[14px] text-white/80"
                >
                  {fact}
                </li>
              ))}
            </ul>
          </SlideRight>
        </div>
      </div>
    </section>
  );
}
