import { ogImage, ogSize } from "@/lib/og";

export const alt = "AI Academy: live AI workshops";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "Live workshops on using AI properly at work.", footer: "Taught by an engineer who uses it in production every day." });
}
