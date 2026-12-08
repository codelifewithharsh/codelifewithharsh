import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Each path is written out in full: that's how the build knows to ship the file to Vercel. */
export async function ogFonts() {
  const [script, heading] = await Promise.all([
    readFile(join(process.cwd(), "components/wedding/og-fonts/GreatVibes-Regular.ttf")),
    readFile(join(process.cwd(), "components/wedding/og-fonts/CormorantGaramond-SemiBold.ttf")),
  ]);
  return [
    { name: "Great Vibes", data: script, weight: 400 as const },
    { name: "Cormorant", data: heading, weight: 600 as const },
  ];
}
