import type { Metadata } from "next";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { headerNav, site } from "@/content/site";
import { archivo } from "@/lib/fonts";

export const metadata: Metadata = { title: "Page not found | Harsh Goyal", robots: { index: false } };

// Also covers unknown /desk URLs, so it stays free of the site header and footer.
export default function NotFound() {
  return (
    <div className={`site ${archivo.variable}`}>
      <main className="wrap flex flex-1 flex-col items-start justify-center py-20">
        <BrandMark className="h-12 w-auto" />
        <h1 className="display h1 mt-8">This page doesn&apos;t exist</h1>
        <p className="lead mt-5 max-w-[30em]">The link may be old, or there&apos;s a typo in the address. These pages do exist:</p>
        <ul className="mt-7 flex flex-wrap gap-3">
          <li><Link href="/" className="btn btn-primary">{site.name}, home</Link></li>
          {headerNav.map((l) => <li key={l.href}><Link href={l.href} className="btn btn-line">{l.label}</Link></li>)}
        </ul>
      </main>
    </div>
  );
}
