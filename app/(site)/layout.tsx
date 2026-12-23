import Script from "next/script";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import { archivo } from "@/lib/fonts";

// Chrome for the public site. It lives here, not in the root layout, so /desk
// pages (the embeddable chat and the owner dashboard) don't inherit it.
// AI front desk chat bubble. Off unless NEXT_PUBLIC_DESK_WIDGET_KEY (a public
// site key) is set, so it can go live on Preview before Production.
const deskWidgetKey = process.env.NEXT_PUBLIC_DESK_WIDGET_KEY;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site ${archivo.variable}`}>
      <Navbar />
      <div id="main" tabIndex={-1} className="outline-none">{children}</div>
      <SiteFooter />
      {deskWidgetKey && <Script src={`/desk/widget.js?key=${encodeURIComponent(deskWidgetKey)}`} strategy="lazyOnload" data-color="#2340f0" />}
    </div>
  );
}
