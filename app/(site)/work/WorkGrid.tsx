"use client";

import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import { projectCategories, projects, type ProjectCategory } from "@/content/projects";

type Filter = "All" | ProjectCategory;
const filters: Filter[] = ["All", ...projectCategories];

export default function WorkGrid({ installs }: { installs: string | null }) {
  const [active, setActive] = useState<Filter>("All");
  const visible = active === "All" ? projects : projects.filter((p) => p.categories.includes(active));

  return (
    <>
      <div role="group" aria-label="Filter projects" className="mb-12 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setActive(f)}
            aria-pressed={active === f}
            className={`min-h-11 rounded-[10px] border-[1.5px] px-4 text-[16px] font-semibold transition-colors ${
              active === f ? "border-ink bg-ink text-white" : "border-[#8b94b0] hover:border-ink"
            }`}
          >
            {f} <span className="font-normal tabular-nums">{f === "All" ? projects.length : projects.filter((p) => p.categories.includes(f)).length}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">Showing {visible.length} projects</p>
      <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => (
          <li key={project.title}><ProjectCard project={project} installs={installs} /></li>
        ))}
      </ul>
    </>
  );
}
