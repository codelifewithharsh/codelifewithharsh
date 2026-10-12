import { ogImage, ogSize } from "@/lib/og";

export const alt = "Websites, AI receptionists and automation for Australian businesses";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Harsh Goyal · Services · Melbourne, VIC",
    title: "Websites, AI receptionists and automation for Australian businesses.",
    footer: "Fixed price · Plain English · Websites from A$199",
  });
}
