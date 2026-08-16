import { Metadata } from "next";
import MasterclassContent from "./MasterclassContent";

const title = "AI Basics Masterclass | codelifewithharsh";
const description =
  "Two live sessions. Four hours. The AI tools professionals actually use at work - taught by an engineer who uses them in production every day.";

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

export default function AcademyBasicsPage() {
  return <MasterclassContent />;
}
