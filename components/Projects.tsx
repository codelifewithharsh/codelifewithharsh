import Image from "next/image";
import Link from "next/link";
import { Arrow, ArrowOut } from "@/components/icons";
import { CardsArt, Phones } from "@/components/WorkVisuals";
import { conceptSites, projects } from "@/content/projects";

const more = "mt-6 inline-flex items-center gap-2 text-[17px] font-bold underline decoration-2 underline-offset-4";

export default function Projects({ installs }: { installs: string | null }) {
  return (
    <section id="work" aria-labelledby="work-heading" className="py-20 lg:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="work-heading" className="display h2">Work I&apos;d show you first</h2>
          <Link href="/work" className="link inline-flex items-center gap-2 text-[17px]">
            All {projects.length} projects <Arrow />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          <article className="on-dark grid gap-8 rounded-[20px] bg-ink p-7 text-white sm:p-9 lg:col-span-7">
            <CardsArt />
            <div className="self-end">
              <h3 className="display h3">MyCards, PayZapp</h3>
              <p className="mt-3 max-w-[36em] text-[17px] leading-relaxed text-white/85">
                PayZapp&apos;s first Flutter module, running inside its native iOS and Android apps. It brought adding,
                viewing and paying cards into one place, and card additions rose 70%.
              </p>
              <Link href="/work/payzapp-cards" className={more}>Read the case study <Arrow /></Link>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-10 rounded-[20px] bg-coral p-7 sm:p-9 lg:col-span-5">
            <ol className="flex flex-col" aria-label="How it works">
              {["Paste a job link in Telegram", "Get a fit score", "Say yes to apply", "Get your drafts"].map((s, i, all) => (
                <li key={s} className="relative flex items-center gap-4 pb-5 text-[18px] font-semibold last:pb-0">
                  <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[15px] font-bold text-white">{i + 1}</span>
                  {i < all.length - 1 && <span aria-hidden="true" className="absolute left-[17px] top-9 h-full w-0.5 bg-ink" />}
                  {s}
                </li>
              ))}
            </ol>
            <div>
              <h3 className="display h3">AI Job Assistant</h3>
              <p className="mt-3 text-[17px] leading-relaxed">
                An n8n workflow that reads a listing, then drafts your cover letter and recruiter email. It&apos;s featured on n8n&apos;s
                official template library, and it&apos;s open source.
              </p>
              <Link href="/work/ai-job-assistant" className={more}>Read the case study <Arrow /></Link>
            </div>
          </article>

          <article className="grid overflow-hidden rounded-[20px] bg-leaf-light lg:col-span-12 lg:grid-cols-[1fr_1.25fr]">
            <div className="p-7 sm:p-9 lg:self-center lg:p-12">
              <h3 className="display h2">Nourish</h3>
              <p className="mt-4 max-w-[34em] text-[18px] leading-relaxed">
                Point your phone at a plate of dal, sabzi and roti, and it logs each dish separately. I designed, built
                and shipped this nutrition app for Indian vegetarians on my own
                {installs ? <>, and it has {installs} installs on Google Play.</> : <>. It&apos;s live on Google Play.</>}
              </p>
              <Link href="/work/nourish" className={more}>Read the case study <Arrow /></Link>
            </div>
            <Phones className="max-h-[430px] overflow-hidden px-5 pt-2 lg:max-h-[500px] lg:px-8 lg:pt-10" />
          </article>
        </div>

        <h3 className="display h3 mt-16">Concept websites</h3>
        <p className="mt-2 text-[17px] text-ink-2">Built to show what I can do. Click through and try them.</p>
        <ul className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-3">
          {conceptSites.map((p) => (
            <li key={p.title}>
              <a href={p.links.live} target="_blank" rel="noopener noreferrer" className="group block">
                <Image src={p.image!.src} alt={p.image!.alt} width={1280} height={800} sizes="(min-width: 640px) 380px, 100vw" className="h-auto w-full rounded-[14px]" />
                <span className="mt-3 flex items-center gap-2 text-[17px] font-bold underline-offset-4 group-hover:underline">
                  {p.title} <ArrowOut />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
