"use client";

import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import { projects, projectCategories, type ProjectCategory } from "@/content/projects";

type Filter = "All" | ProjectCategory;
const filters: Filter[] = ["All", ...projectCategories];

export default function WorkGrid({ installs }: { installs: string | null }) {
  const [active, setActive] = useState<Filter>("All");
  const visible = active === "All" ? projects : projects.filter((p) => p.categories.includes(active));

  return (
    <>
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2 mb-10">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setActive(f)}
            aria-pressed={active === f}
            className={`text-[14px] px-4 py-2 rounded-full border transition-colors ${
              active === f
                ? "bg-[#1d1d1f] text-white border-[#1d1d1f]"
                : "bg-white text-[#1d1d1f]/75 border-black/[0.1] hover:border-black/[0.25]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} projects
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visible.map((project) => (
          <ProjectCard key={project.title} project={project} installs={installs} headingLevel="h2" />
        ))}
      </div>
    </>
  );
}
