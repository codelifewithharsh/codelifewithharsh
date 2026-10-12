import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/content/projects";
import { GitHubIcon, InstagramIcon } from "@/components/SocialIcons";

const pill =
  "inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1d1d1f] bg-[#f5f5f7] hover:bg-[#e8e8ed] rounded-full px-3.5 py-2 transition-colors";

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={pill}>
      {children}
    </a>
  );
}

export default function ProjectCard({
  project,
  installs,
  headingLevel = "h3",
}: {
  project: Project;
  installs: string | null;
  headingLevel?: "h2" | "h3";
}) {
  const { links } = project;
  const Heading = headingLevel;
  const hasLinks = Boolean(project.slug || links.github || links.demo || links.n8n || links.store || links.appStore || links.live);
  const installsBadge = project.showInstalls && installs ? `${installs} installs on Google Play` : null;
  const points = (project.results.length > 0 ? project.results : project.details ?? []).slice(0, 3);

  return (
    <article className="card-lift bg-white rounded-[22px] p-7 flex flex-col gap-5 h-full border border-black/[0.07] shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-semibold tracking-[0.1em] uppercase text-[#1d1d1f]/70">
          {project.categories.join(" · ")}
        </span>
        {project.badge && (
          <span
            className={`text-[11px] font-medium rounded-full px-2.5 py-0.5 ${
              project.badge === "Concept build"
                ? "bg-amber-100 text-amber-800"
                : "bg-[#0066cc]/10 text-[#0066cc]"
            }`}
          >
            {project.badge}
          </span>
        )}
        {installsBadge && (
          <span className="text-[11px] font-medium rounded-full px-2.5 py-0.5 bg-green-100 text-green-800">
            {installsBadge}
          </span>
        )}
      </div>

      <div className="flex-1">
        <Heading className="text-[19px] font-semibold text-[#1d1d1f] tracking-[-0.02em] leading-[1.25] mb-2.5">
          {project.slug ? (
            <Link href={`/work/${project.slug}`} className="hover:text-[#0066cc] transition-colors">
              {project.title}
            </Link>
          ) : (
            project.title
          )}
        </Heading>
        <p className="text-[15px] text-[#1d1d1f]/65 leading-[1.6]">{project.oneLiner}</p>
        {points.length > 0 && (
          <ul className="mt-4 flex flex-col gap-1.5">
            {points.map((r) => (
              <li key={r} className="text-[13px] text-[#1d1d1f]/70 flex gap-2">
                <span className="text-[#0066cc]" aria-hidden="true">✓</span>
                {r}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
        {project.tags.map((tag) => (
          <li key={tag} className="text-[11px] font-medium text-[#1d1d1f]/75 bg-[#f5f5f7] rounded-full px-2.5 py-1">
            {tag}
          </li>
        ))}
      </ul>

      {hasLinks && (
        <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-black/[0.05]">
          {project.slug && (
            <Link
              href={`/work/${project.slug}`}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white bg-[#0066cc] hover:bg-[#0071e3] rounded-full px-3.5 py-2 transition-colors"
            >
              Read case study →
            </Link>
          )}
          {links.github && (
            <ExternalLink href={links.github}>
              <GitHubIcon className="w-3.5 h-3.5" />
              GitHub
            </ExternalLink>
          )}
          {links.demo && (
            <ExternalLink href={links.demo}>
              <InstagramIcon className="w-3.5 h-3.5" />
              Watch demo
            </ExternalLink>
          )}
          {links.n8n && (
            <ExternalLink href={links.n8n}>
              <Image src="/n8n-logo.svg" alt="" width={14} height={14} />
              View on n8n
            </ExternalLink>
          )}
          {links.store && <ExternalLink href={links.store}>Google Play ↗</ExternalLink>}
          {links.appStore && <ExternalLink href={links.appStore}>App Store ↗</ExternalLink>}
          {links.live && <ExternalLink href={links.live}>Live site ↗</ExternalLink>}
        </div>
      )}
    </article>
  );
}
