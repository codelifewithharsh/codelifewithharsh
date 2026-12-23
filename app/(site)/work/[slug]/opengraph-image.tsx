import { getCaseStudy, type CardTheme } from "@/content/case-studies";
import { ogImage, ogSize } from "@/lib/og";
import { getSiteSettings } from "@/lib/settings";

export const alt = "Case study by Harsh Goyal";
export const size = ogSize;
export const contentType = "image/png";
export const revalidate = 300;

const accents: Record<CardTheme, [string, string]> = {
  cobalt: ["#2340f0", "#ffffff"],
  ink: ["#0d1433", "#ffffff"],
  leaf: ["#1f5a41", "#ffffff"],
  coral: ["#ff7d69", "#0d1433"],
  amber: ["#ffc94d", "#0d1433"],
};

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const cs = getCaseStudy((await params).slug);
  if (!cs) return ogImage({ title: "Case study", footer: "Harsh Goyal" });
  const { nourishInstalls } = await getSiteSettings();
  const figure = cs.figure.value.includes("{") ? nourishInstalls ?? undefined : cs.figure.value;
  const [accent, onAccent] = accents[cs.theme];
  return ogImage({ title: cs.title, footer: cs.summary.split(". ")[0].replace(/\.$/, "") + ".", figure, accent, onAccent });
}
