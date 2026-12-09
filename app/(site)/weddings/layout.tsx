import WeddingRoot from "@/components/wedding/WeddingRoot";

// Public product page: wedding theme inside the normal site header and footer.
export default function WeddingsLayout({ children }: { children: React.ReactNode }) {
  return <WeddingRoot>{children}</WeddingRoot>;
}
