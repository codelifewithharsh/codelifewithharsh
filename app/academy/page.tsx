import { Metadata } from "next";
import PMMasterclassContent from "./PMMasterclassContent";

const title = "AI Masterclass for Product Managers | codelifewithharsh";
const description =
  "Close the gap between you and your engineers. One live session, 2.5 hours - read your own codebase, understand what's being built, and learn to ship without writing code.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function AcademyPage() {
  return <PMMasterclassContent />;
}
