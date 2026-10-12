import Footer from "@/components/Footer";
import { getSiteSettings } from "@/lib/settings";

export default async function SiteFooter() {
  const settings = await getSiteSettings();
  return <Footer settings={settings} />;
}
