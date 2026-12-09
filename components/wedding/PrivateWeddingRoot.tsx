import { ANALYTICS_GUARD_SCRIPT } from "@/lib/wedding/analytics-guard";
import WeddingRoot from "./WeddingRoot";

/**
 * For pages with a secret in the URL. The guard is inline so it runs before
 * analytics loads. Inline scripts only run on a full page load, so link to
 * these pages with a plain <a>, never next/link.
 */
export default function PrivateWeddingRoot({ children, backdrop = "#fff8ec" }: { children: React.ReactNode; /** What shows when a phone overscrolls past the page. */ backdrop?: string }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: ANALYTICS_GUARD_SCRIPT }} />
      <style>{`body{background:${backdrop}}`}</style>
      <WeddingRoot>{children}</WeddingRoot>
    </>
  );
}
