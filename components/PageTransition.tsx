"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

// Skip the fade on the first page load so content is visible before hydration
// (faster LCP); animate only on client-side route changes.
let hasMounted = false;

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const animate = hasMounted;

  useEffect(() => {
    hasMounted = true;
  }, []);

  return (
    <motion.div
      key={pathname}
      initial={animate ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {children}
    </motion.div>
  );
}
