import { StaggerGrid, StaggerItem } from "@/components/AnimatedSection";
import SectionHeader from "@/components/SectionHeader";
import { skills, fintechLine } from "@/content/site";

export default function Skills() {
  return (
    <section id="skills" className="bg-[#1d1d1f] py-[100px] px-6 overflow-hidden scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto">
        <SectionHeader eyebrow="Skills" title="What I work with" />

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map((group) => (
            <StaggerItem key={group.title}>
              <div className="relative h-full rounded-[18px] p-6 bg-[#2a2a2c] border border-white/[0.06] overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#0066cc]" aria-hidden="true" />
                <h3 className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#2997ff] mb-4">
                  {group.title}
                </h3>
                <ul className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="text-[13px] text-white/75 border border-white/[0.1] rounded-full px-2.5 py-1"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <p className="mt-6 inline-block text-[13px] text-white/70 bg-white/[0.06] rounded-full px-4 py-2">
          {fintechLine}
        </p>
      </div>
    </section>
  );
}
