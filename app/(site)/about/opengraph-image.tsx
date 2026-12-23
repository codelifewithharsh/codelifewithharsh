import { ogImage, ogSize } from "@/lib/og";

export const alt = "About Harsh Goyal";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "Engineer, builder, teacher.", footer: "Ex-SDE-2 at Zeta. In Melbourne with full Australian work rights." });
}
