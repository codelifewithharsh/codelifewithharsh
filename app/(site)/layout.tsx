import Script from "next/script";
import FluidCursor from "@/components/FluidCursor";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import PageTransition from "@/components/PageTransition";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

// Chrome for the public site. Moved out of the root layout so /desk pages
// (the embeddable chat and the owner dashboard) don't inherit it.
// AI front desk chat bubble. Off unless NEXT_PUBLIC_DESK_WIDGET_KEY (a public
// site key) is set, so it can go live on Preview before Production.
const deskWidgetKey = process.env.NEXT_PUBLIC_DESK_WIDGET_KEY;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FluidCursor />
      <SiteHeader />
      <ScrollProgressBar />
      <PageTransition>{children}</PageTransition>
      <SiteFooter />
      {deskWidgetKey && <Script src={`/desk/widget.js?key=${encodeURIComponent(deskWidgetKey)}`} strategy="lazyOnload" />}
    </>
  );
}
