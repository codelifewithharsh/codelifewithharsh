"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { headerNav, headerCta } from "@/content/site";

function isActive(pathname: string | null, href: string) {
  if (!pathname || href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(href + "/");
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
        className={`transition-all duration-300 ${
          scrolled
            ? "bg-black/85 backdrop-blur-xl border-b border-white/[0.06]"
            : "bg-black"
        }`}
      >
        <nav
          aria-label="Main"
          className="max-w-[1200px] mx-auto px-6 h-[52px] flex items-center justify-between"
        >
          {/* Logo */}
          <Link
            href="/"
            className="hover:opacity-70 transition-opacity duration-200 flex-shrink-0"
            aria-label="Harsh Goyal — home"
          >
            <Image
              src="/logo.png"
              alt="codelifewithharsh"
              width={160}
              height={48}
              className="h-11 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop nav - centred */}
          <ul className="hidden lg:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
            {headerNav.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <li key={link.href} className="relative">
                  {active && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-white/[0.1]"
                      transition={{ type: "spring", stiffness: 380, damping: 35 }}
                    />
                  )}
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative z-10 inline-block text-[12px] tracking-[-0.12px] px-3 py-1.5 rounded-full transition-colors duration-200 ${
                      active ? "text-white" : "text-white/70 hover:text-white nav-link"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right: CTA */}
          <div className="flex items-center gap-3">
            <Link
              href={headerCta.href}
              className="hidden sm:inline-flex items-center bg-[#0066cc] hover:bg-[#0071e3] text-white text-[12px] font-medium px-4 py-[7px] rounded-full transition-all duration-200 active:scale-95 flex-shrink-0"
            >
              {headerCta.label}
            </Link>

            {/* Hamburger */}
            <button
              className="lg:hidden flex flex-col gap-[5px] p-2 -mr-2"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <motion.span
                animate={menuOpen ? { rotate: 45, y: 6.5 } : { rotate: 0, y: 0 }}
                className="block w-[18px] h-[1.5px] bg-white origin-center"
              />
              <motion.span
                animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
                className="block w-[18px] h-[1.5px] bg-white"
              />
              <motion.span
                animate={menuOpen ? { rotate: -45, y: -6.5 } : { rotate: 0, y: 0 }}
                className="block w-[18px] h-[1.5px] bg-white origin-center"
              />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[52px] left-0 right-0 z-40 bg-black/95 backdrop-blur-xl border-b border-white/[0.08] lg:hidden"
          >
            <ul className="flex flex-col px-6 py-4">
              {headerNav.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block w-full text-left text-[15px] py-3.5 border-b border-white/[0.08] transition-colors ${
                      isActive(pathname, link.href) ? "text-white" : "text-white/80 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}

              <li className="pt-4">
                <Link
                  href={headerCta.href}
                  onClick={() => setMenuOpen(false)}
                  className="block w-full text-center bg-[#0066cc] text-white text-[15px] py-3 rounded-full font-medium"
                >
                  {headerCta.label}
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
