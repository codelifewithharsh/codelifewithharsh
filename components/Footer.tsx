import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { footerElsewhereLinks, footerLegalLinks, footerSiteLinks, site, type NavItem } from "@/content/site";
import { telHref, type SiteSettings } from "@/lib/settings";

function FooterLink({ item }: { item: NavItem }) {
  const cls = "inline-block py-1.5 text-[16px] text-white/80 underline-offset-4 hover:text-white hover:underline";
  // /resume is a redirect route handler, so it needs a plain anchor.
  return item.href.startsWith("http") || item.href === "/resume" ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>{item.label}</a>
  ) : (
    <Link href={item.href} className={cls}>{item.label}</Link>
  );
}

export default function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="on-dark mt-auto bg-ink text-white">
      <div className="wrap grid gap-12 pb-10 pt-16 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <BrandMark className="h-12 w-auto" />
          <p className="display h3 mt-6">{site.name}</p>
          <p className="mt-2 text-white/75">
            {site.title} in {site.location}
            <br />
            {site.workRights}
          </p>
          <p className="mt-5 flex flex-col items-start gap-1">
            <a href={`mailto:${settings.email}`} className="break-all py-1 font-semibold underline underline-offset-4 hover:text-periwinkle">
              {settings.email}
            </a>
            {settings.phone && (
              <a href={telHref(settings.phone)} className="py-1 font-semibold underline underline-offset-4 hover:text-periwinkle">
                {settings.phone}
              </a>
            )}
          </p>
        </div>
        {[
          { heading: "On this site", items: footerSiteLinks },
          { heading: "Elsewhere", items: footerElsewhereLinks },
        ].map((col) => (
          <nav key={col.heading} aria-label={col.heading}>
            <p className="mb-3 font-bold">{col.heading}</p>
            <ul>
              {col.items.map((item) => (
                <li key={item.label}><FooterLink item={item} /></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="wrap">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/25 py-6 pr-20 text-[15px] text-white/80">
        <p>
          © {new Date().getFullYear()} {site.name}
          {settings.abn && <>, ABN {settings.abn}</>}
        </p>
        {footerLegalLinks.map((l) => (
          <Link key={l.href} href={l.href} className="underline-offset-4 hover:text-white hover:underline">{l.label}</Link>
        ))}
        </div>
      </div>
    </footer>
  );
}
