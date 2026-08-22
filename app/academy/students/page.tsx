import { Metadata } from "next";
import MasterclassContent from "./MasterclassContent";

const title = "AI Basics Course for Recent Graduates | codelifewithharsh";
const description =
  "Two live sessions. Four hours. The AI skills that actually move the needle in interviews and your first 90 days on the job - taught by an engineer who uses them in production every day.";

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

export default function AcademyStudentsPage() {
  return <MasterclassContent />;
}
