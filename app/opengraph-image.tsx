import { ogImage, ogSize } from "@/lib/og";

export const alt = "Harsh Goyal — Software Engineer in Melbourne";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Harsh Goyal · Software Engineer · Melbourne, VIC",
    title: "I build software that holds up in production.",
    footer: "Shipped fintech features to 10M+ users · Full Australian work rights",
  });
}
