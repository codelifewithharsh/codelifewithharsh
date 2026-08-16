"use client";

import { usePathname } from "next/navigation";
import AcademyBanner from "@/components/AcademyBanner";
import Navbar from "@/components/Navbar";
import AcademyNavbar from "@/components/AcademyNavbar";

export default function SiteHeader() {
  const pathname = usePathname();
  const isAcademyKids = pathname === "/academy/kids";
  const isAcademyRoute = pathname?.startsWith("/academy");

  if (isAcademyKids) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50">
        <AcademyNavbar />
      </div>
    );
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex flex-col">
      {!isAcademyRoute && <AcademyBanner />}
      <Navbar />
    </div>
  );
}
