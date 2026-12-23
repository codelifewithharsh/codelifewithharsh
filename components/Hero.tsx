import Image from "next/image";
import Link from "next/link";
import Wallet, { type WalletCard } from "@/components/Wallet";
import { site } from "@/content/site";
import { getCaseStudy } from "@/content/case-studies";

function buildCards(installs: string | null): WalletCard[] {
  const study = (slug: string, issuer: string): WalletCard => {
    const cs = getCaseStudy(slug)!;
    const live = cs.figure.value.includes("{nourish_installs}");
    const hasFigure = !live || installs;
    return {
      id: slug,
      name: cs.title,
      issuer,
      figure: hasFigure ? cs.figure.value.replace("{nourish_installs}", installs ?? "") : "Solo",
      figureLabel: hasFigure ? cs.figure.label : "designed, built and shipped by one person",
      href: `/work/${slug}`,
      linkLabel: "Read the case study",
      theme: cs.theme,
    };
  };
  // Back to front.
  return [
    {
      id: "pluxee",
      name: "Pluxee iOS",
      issuer: "Zeta",
      figure: "3.5M+",
      figureLabel: "consumers on the app I modernised for iOS 26",
      href: "/work",
      linkLabel: "See all work",
      theme: "amber",
    },
    study("ai-job-assistant", "n8n"),
    study("nourish", "Google Play"),
    study("ai-front-desk", "Live on this site"),
    study("payzapp-cards", "Zeta"),
  ];
}

export default function Hero({ availability, installs }: { availability: string | null; installs: string | null }) {
  return (
    <section className="overflow-hidden pt-[60px]">
      <div className="wrap grid items-center gap-x-16 gap-y-10 pb-20 pt-12 lg:grid-cols-[1.25fr_1fr] lg:pb-24 lg:pt-10">
        <div>
          <h1 className="display h1">I build software that holds up in production.</h1>
          <p className="lead mt-6 max-w-[34em]">
            I&apos;m {site.name}, a software engineer in Melbourne. I spent two years shipping features to 10M+ people at
            a fintech. Now I build web apps, mobile apps and AI agents, for teams that need an engineer and businesses
            that need it done.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/resume" target="_blank" rel="noopener noreferrer" className="btn btn-primary">View my resume</a>
            <Link href="/services" className="btn btn-line">Services and prices</Link>
          </div>
          <p className="mt-7 flex items-start gap-2.5 text-[16px] font-medium">
            <span className="status-dot mt-[7px]" aria-hidden="true" />
            <span>
              {availability && <>{availability}. </>}
              {site.visaLine}.
            </span>
          </p>
        </div>

        <div className="mx-auto w-full max-w-[410px]">
          <Image
            src="/site/harsh-illustration.webp"
            alt="Illustration of Harsh sitting cross-legged with a laptop"
            width={889}
            height={1114}
            priority
            sizes="230px"
            className="pointer-events-none relative z-10 left-5 mx-auto -mb-2.5 h-auto w-[190px] sm:w-[214px]"
          />
          <Wallet cards={buildCards(installs)} />
        </div>
      </div>
    </section>
  );
}
