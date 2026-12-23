import { ogImage, ogSize } from "@/lib/og";

export const alt = "Websites, AI receptionists and automation for Australian businesses";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "Websites, AI receptionists and automation.", footer: "Fixed prices for Australian businesses, from a Melbourne software engineer.", figure: "From A$199" });
}
