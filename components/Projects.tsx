import Link from "next/link";
import { FadeUp, StaggerGrid, StaggerItem } from "@/components/AnimatedSection";
import ProjectCard from "@/components/ProjectCard";
import SectionHeader from "@/components/SectionHeader";
import { featuredProjectTitles, getProject } from "@/content/projects";

// Homepage "Selected work" — featured projects, each linking to its case study.
export default function Projects({ installs }: { installs: string | null }) {
  const featured = featuredProjectTitles.map(getProject);

  return (
    <section id="work" className="bg-[#f5f5f7] py-[100px] px-6 scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto">
        <SectionHeader eyebrow="Selected work" title="Things I've shipped" tone="light" />

        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {featured.map((project) => (
            <StaggerItem key={project.title}>
              <ProjectCard project={project} installs={installs} />
            </StaggerItem>
          ))}
        </StaggerGrid>

        <FadeUp delay={0.1}>
          <div className="text-center mt-10">
            <Link
              href="/work"
              className="inline-flex items-center gap-2 text-[15px] text-[#1d1d1f]/70 hover:text-[#1d1d1f] transition-colors border border-[#1d1d1f]/20 hover:border-[#1d1d1f]/40 rounded-full px-5 py-2.5"
            >
              View all work →
            </Link>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
