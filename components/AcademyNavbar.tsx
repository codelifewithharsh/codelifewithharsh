"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const academyNavLinks = [
  { label: "Course", href: "#courses" },
  { label: "Outcomes", href: "#outcomes" },
  { label: "Journey", href: "#journey" },
  { label: "Details", href: "#details" },
  { label: "Instructor", href: "#instructor" },
];

export default function AcademyNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = academyNavLinks.map((link) => link.href.slice(1));
    const intersecting = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) intersecting.add(entry.target.id);
          else intersecting.delete(entry.target.id);
        });
        setActiveSection(ids.find((id) => intersecting.has(id)) ?? null);
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNav = (href: string) => {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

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
        <div className="max-w-[1200px] mx-auto px-6 h-[52px] flex items-center justify-between">
          {/* Logo → back to home */}
          <Link
            href="/"
            className="hover:opacity-70 transition-opacity duration-200 flex-shrink-0"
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

          {/* Desktop nav - centered */}
          <ul className="hidden lg:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
            {academyNavLinks.map((link) => {
              const sectionId = link.href.slice(1);
              const isActive = activeSection === sectionId;

              return (
                <li key={link.href} className="relative">
                  {isActive && (
                    <motion.div
                      layoutId="academy-nav-pill"
                      className="absolute inset-0 rounded-full bg-white/[0.1]"
                      transition={{ type: "spring", stiffness: 380, damping: 35 }}
                    />
                  )}
                  <button
                    onClick={() => handleNav(link.href)}
                    className={`relative z-10 text-[12px] tracking-[-0.12px] px-3 py-1.5 rounded-full transition-colors duration-200 ${
                      isActive ? "text-white" : "text-white/70 hover:text-white nav-link"
                    }`}
                  >
                    {link.label}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-2 text-white text-[12px] font-medium pl-1 pr-4 py-1 rounded-full border border-white/[0.15] hover:border-white/[0.35] bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-200"
            >
              <Image
                src="/hero.png"
                alt="Harsh"
                width={26}
                height={26}
                className="rounded-full object-cover object-top w-[26px] h-[26px] ring-1 ring-white/20"
              />
              <span>Meet Harsh</span>
              <span className="text-white/40">↗</span>
            </Link>

            <Link
              href="/#connect"
              className="inline-flex items-center bg-[#0066cc] hover:bg-[#0071e3] text-white text-[12px] font-medium px-4 py-[7px] rounded-full transition-all duration-200 active:scale-95"
            >
              Let&apos;s connect
            </Link>

            {/* Hamburger */}
            <button
              className="lg:hidden flex flex-col gap-[5px] p-1.5 -mr-1.5"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle Academy menu"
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
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[52px] left-0 right-0 z-40 bg-black/95 backdrop-blur-xl border-b border-white/[0.08] lg:hidden"
          >
            <ul className="flex flex-col px-6 py-4">
              {academyNavLinks.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <button
                    onClick={() => handleNav(link.href)}
                    className="w-full text-left text-white/80 text-[15px] py-3.5 border-b border-white/[0.08] last:border-0 hover:text-white transition-colors"
                  >
                    {link.label}
                  </button>
                </motion.li>
              ))}

              <li className="pt-4">
                <Link
                  href="/#connect"
                  onClick={() => setMenuOpen(false)}
                  className="w-full inline-flex justify-center bg-[#0066cc] text-white text-[15px] py-3 rounded-full font-medium"
                >
                  Let&apos;s connect
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
