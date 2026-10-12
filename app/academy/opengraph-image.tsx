import { ogImage, ogSize } from "@/lib/og";

export const alt = "AI Academy — live AI workshops by Harsh Goyal";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Harsh Goyal · AI Academy",
    title: "Live workshops on using AI properly at work.",
    footer: "For product managers, professionals, graduates and students · Private team workshops",
  });
}
