import { Metadata } from "next";
import AcademyContent from "./AcademyContent";

export const metadata: Metadata = {
  title: "AI Academy | The AI skills school won't teach",
  description:
    "5 live sessions. 6 real projects. Your child goes from AI user to AI builder. By @codelifewithharsh.",
};

export default function AcademyPage() {
  return <AcademyContent />;
}
