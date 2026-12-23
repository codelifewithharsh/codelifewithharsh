import { ogImage, ogSize } from "@/lib/og";

export const alt = "Harsh Goyal, software engineer in Melbourne";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "I build software that holds up in production.", footer: "Software engineer in Melbourne. Shipped fintech features to 10M+ people.", figure: "10M+" });
}
