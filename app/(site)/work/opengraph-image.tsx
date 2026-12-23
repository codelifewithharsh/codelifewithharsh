import { ogImage, ogSize } from "@/lib/og";

export const alt = "Projects and case studies by Harsh Goyal";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "Everything I've built.", footer: "Fintech at Zeta, AI products, automations and websites." });
}
