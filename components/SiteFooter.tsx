"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/academy/kids") return null;
  return <Footer />;
}
