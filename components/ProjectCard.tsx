import Image from "next/image";
import Link from "next/link";
import { Arrow, ArrowOut } from "@/components/icons";
import { themeClass } from "@/components/theme";
import { getCaseStudy } from "@/content/case-studies";
import type { Project } from "@/content/projects";

const linkLabels = {
  live: "Open the site",
  github: "GitHub",
  n8n: "n8n template",
  demo: "Watch the demo",
  store: "Google Play",
  appStore: "App Store",
} as const;

export default function ProjectCard({
  project,
  installs,
  headingLevel: Heading = "h2",
}: {
  project: Project;
  installs: string | null;
  headingLevel?: "h2" | "h3";
}) {
  const cs = project.slug ? getCaseStudy(project.slug) : undefined;
  const points = (project.results.length > 0 ? project.results : project.details ?? []).slice(0, 3);
  const links = (Object.keys(linkLabels) as (keyof typeof linkLabels)[]).filter((k) => project.links[k]);
  const badge = project.showInstalls && installs ? `${installs} installs` : project.badge;
  const tile = cs ? { ...cs.figure, theme: cs.theme } : project.tile;
  const figure = tile && (tile.value.includes("{") ? installs : tile.value);

  return (
    <article className="flex h-full flex-col">
      {project.image ? (
        <Image
          src={project.image.src}
          alt={project.image.alt}
          width={1280}
          height={800}
          sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
          className="mb-5 h-auto w-full rounded-[14px] border border-line"
        />
      ) : tile && figure ? (
        <div className={`mb-5 flex aspect-[1280/800] flex-col justify-end rounded-[14px] p-6 ${themeClass[tile.theme]}`}>
          <p className="display text-[clamp(2.6rem,2rem+2vw,3.6rem)]">{figure}</p>
          <p className="mt-1 text-[16px]">{tile.label}</p>
        </div>
      ) : null}

      <Heading className="text-[22px] font-bold leading-snug tracking-[-0.02em]">
        {project.slug ? (
          <Link href={`/work/${project.slug}`} className="underline-offset-4 hover:text-cobalt hover:underline">{project.title}</Link>
        ) : (
          project.title
        )}
      </Heading>
      {badge && <p className="mt-1 text-[16px] font-semibold text-cobalt">{badge}</p>}
      <p className="mt-2 text-[17px] leading-relaxed text-ink-2">{project.oneLiner}</p>
      {points.length > 0 && (
        <ul className="mt-3 flex list-disc flex-col gap-1 pl-5 text-[16px] leading-relaxed marker:text-cobalt">
          {points.map((r) => <li key={r}>{r}</li>)}
        </ul>
      )}
      <p className="mt-3 text-[15px] text-ink-2">{project.tags.join(", ")}</p>

      {(project.slug || links.length > 0) && (
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[16px]">
          {project.slug && (
            <Link href={`/work/${project.slug}`} className="link inline-flex items-center gap-1.5" aria-label={`Case study: ${project.title}`}>
              Case study <Arrow />
            </Link>
          )}
          {links.map((k) => (
            <a key={k} href={project.links[k]} target="_blank" rel="noopener noreferrer" aria-label={`${linkLabels[k]}: ${project.title}`} className="inline-flex items-center gap-1.5 font-semibold underline decoration-line decoration-2 underline-offset-4 hover:text-cobalt hover:decoration-cobalt">
              {linkLabels[k]} <ArrowOut className="h-3.5 w-3.5" />
            </a>
          ))}
        </p>
      )}
    </article>
  );
}
