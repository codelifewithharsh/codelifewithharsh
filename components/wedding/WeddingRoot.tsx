import "./wedding.css";
import { weddingFonts } from "./fonts";

/** Theme wrapper: nothing wedding-styled renders outside it. */
export default function WeddingRoot({ children }: { children: React.ReactNode }) {
  return <div className={`wd-root ${weddingFonts}`}>{children}</div>;
}
