"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function AcademyBanner() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <Link
            href="/academy"
            className="relative block bg-gradient-to-r from-[#7C3AED] via-[#a855f7] to-[#EC4899] px-4 py-2.5"
          >
            {/* Shimmer overlay */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_3s_ease-in-out_infinite]" />
            </div>

            <div className="flex items-center justify-center gap-3">
              <span className="text-sm hidden sm:inline">🎓</span>

              <p className="text-white text-xs sm:text-sm font-medium text-center leading-snug">
                <span className="font-bold">AI Academy is live.</span>
                <span className="opacity-90"> Teaching teens real AI skills — 5 sessions, 6 projects.</span>
              </p>

              <span className="flex-shrink-0 text-xs font-bold text-white bg-white/20 border border-white/30 px-3 py-1 rounded-full whitespace-nowrap">
                Explore →
              </span>

              {/* Close — desktop only */}
              <button
                onClick={(e) => { e.preventDefault(); setDismissed(true); }}
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors p-1"
                aria-label="Dismiss"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
