import Link from "next/link";
import { footerSiteLinks, footerElsewhereLinks, site } from "@/content/site";
import { socialLinks } from "@/components/SocialIcons";
import { telHref, type SiteSettings } from "@/lib/settings";

const columns = [
  { heading: "Site", items: footerSiteLinks },
  { heading: "Elsewhere", items: footerElsewhereLinks },
];

export default function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-black border-t border-white/[0.06]">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-14">
          {/* Brand */}
          <div>
            <p className="text-white text-[18px] font-semibold tracking-tight mb-3">{site.name}</p>
            <p className="text-[13px] text-white/50 leading-[1.65] mb-2">
              {site.location} · {site.workRights}
            </p>
            <p className="text-[13px] leading-[1.65] mb-1">
              <a
                href={`mailto:${settings.email}`}
                className="text-white/60 hover:text-white transition-colors break-all"
              >
                {settings.email}
              </a>
            </p>
            {settings.phone && (
              <p className="text-[13px] leading-[1.65] mb-1">
                <a href={telHref(settings.phone)} className="text-white/60 hover:text-white transition-colors">
                  {settings.phone}
                </a>
              </p>
            )}
            <div className="flex items-center gap-3 mt-5">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 bg-white/[0.06] hover:bg-white/[0.12] rounded-[8px] flex items-center justify-center text-white/50 hover:text-white transition-all duration-200"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.heading}>
              <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-white/60 mb-5">
                {col.heading}
              </p>
              <ul className="flex flex-col gap-3">
                {col.items.map((item) => {
                  const external = item.href.startsWith("http");
                  const className =
                    "text-[13px] text-white/55 hover:text-white transition-colors duration-200 leading-relaxed";
                  return (
                    <li key={item.label}>
                      {external || item.href === "/resume" ? (
                        // /resume is a redirect route handler, so use a plain anchor
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={className}
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link href={item.href} className={className}>
                          {item.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[12px] text-white/60 tracking-tight">
            © 2026 {site.name}
            {settings.abn && <> · ABN {settings.abn}</>}
          </p>
          <p className="text-[12px] text-white/60 tracking-tight">
            Made with intent. Shipped with care.
          </p>
        </div>
      </div>
    </footer>
  );
}
