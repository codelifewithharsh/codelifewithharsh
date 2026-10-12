import Link from "next/link";
import { StaggerGrid, StaggerItem } from "@/components/AnimatedSection";
import SectionHeader from "@/components/SectionHeader";
import { socialLinks } from "@/components/SocialIcons";
import { speaking, contentLine, site } from "@/content/site";

export default function Speaking() {
  return (
    <section id="speaking" className="bg-[#1d1d1f] py-[100px] px-6 scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto">
        <SectionHeader eyebrow="Speaking, teaching & content" title="I teach what I build" />

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {speaking.map((item) => {
            const inner = (
              <>
                <p className="text-[12px] text-white/55 mb-2">{item.meta}</p>
                <h3 className="text-[17px] font-semibold text-white tracking-tight leading-snug mb-2">
                  {item.title}
                </h3>
                <p className="text-[14px] text-white/65 leading-[1.6]">{item.body}</p>
                {item.href && <p className="mt-4 text-[13px] text-[#2997ff] font-medium">See the academy →</p>}
              </>
            );
            const cls = "block h-full bg-[#272729] rounded-[18px] p-6 border border-white/[0.06]";
            return (
              <StaggerItem key={item.title}>
                {item.href ? (
                  <Link href={item.href} className={`${cls} hover:border-white/[0.16] transition-colors`}>
                    {inner}
                  </Link>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </StaggerItem>
            );
          })}

          <StaggerItem>
            <div className="h-full bg-[#0066cc] rounded-[18px] p-6">
              <p className="text-[12px] text-white/75 mb-2">Content</p>
              <h3 className="text-[17px] font-semibold text-white tracking-tight leading-snug mb-2">
                @{site.handle}
              </h3>
              <p className="text-[14px] text-white/85 leading-[1.6] mb-5">{contentLine}</p>
              <div className="flex items-center gap-2">
                {socialLinks
                  .filter((s) => s.label !== "GitHub")
                  .map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="w-9 h-9 rounded-[9px] bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
                    >
                      <Icon />
                    </a>
                  ))}
              </div>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </div>
    </section>
  );
}
