import Image from "next/image";
import Link from "next/link";
import Timeline from "@/components/Timeline";

export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="py-20 lg:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <figure className="lg:sticky lg:top-24 lg:self-start">
          <Image
            src="/site/tech-conclave.webp"
            alt="Harsh on stage with a microphone, next to a lectern that reads Zeta Tech Conclave, December 11 to 12, 2025"
            width={1600}
            height={1200}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="h-auto w-full rounded-[20px]"
          />
          <figcaption className="mt-3 text-[15px] text-ink-2">
            Speaking at Zeta&apos;s Tech Conclave, December 2025
          </figcaption>
        </figure>
        <div>
          <h2 id="about-heading" className="display h2">Hiring? Here&apos;s the short version</h2>
          <p className="lead mt-5">
            Two years at a fintech, promoted once, with six awards. I&apos;m in Melbourne with full work rights and
            looking for my next full-time role.
          </p>
          <div id="experience" className="mt-8"><Timeline /></div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/about" className="btn btn-primary">More about me</Link>
            <a href="/resume" target="_blank" rel="noopener noreferrer" className="btn btn-line">Resume</a>
          </div>
        </div>
      </div>
    </section>
  );
}
