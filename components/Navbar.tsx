"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import { headerNav, headerCta, site } from "@/content/site";

function isActive(pathname: string | null, href: string) {
  return Boolean(pathname) && (pathname === href || pathname!.startsWith(href + "/"));
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/90 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <nav aria-label="Main" className="wrap flex h-[60px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5 text-ink" aria-label={`${site.name}, home`}>
          <BrandMark />
          <span className="text-[17px] font-bold tracking-[-0.02em] [font-stretch:110%]">{site.name}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {headerNav.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-[15px] font-medium transition-colors ${
                  active ? "bg-ink text-white" : "text-ink hover:bg-ink/8"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link href={headerCta.href} className="ml-2 rounded-lg bg-cobalt px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-cobalt-deep">
            {headerCta.label}
          </Link>
        </div>

        <button
          ref={toggle}
          type="button"
          className="-mr-2 flex h-11 items-center gap-2 px-2 text-[15px] font-semibold md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? "Close" : "Menu"}
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M5 5l10 10M15 5 5 15" : "M3 7h14M3 13h14"} />
          </svg>
        </button>
      </nav>

      <div id="mobile-menu" hidden={!open} className="border-t border-line bg-paper md:hidden">
        <ul className="wrap flex flex-col py-3">
          {[...headerNav, headerCta].map((link) => (
            <li key={link.href} className="border-b border-line last:border-0">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className="display block py-4 text-[26px] aria-[current=page]:text-cobalt"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
