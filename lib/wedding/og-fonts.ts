import "server-only";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";

// Declared as build assets so the bundler ships the files with the function.
// Reading them from components/ works locally, but they aren't there on Vercel.
const SCRIPT = new URL("../../components/wedding/og-fonts/GreatVibes-Regular.ttf", import.meta.url);
const HEADING = new URL("../../components/wedding/og-fonts/CormorantGaramond-SemiBold.ttf", import.meta.url);

/** The bundler gives a browser address (/_next/static/media/…); this is the server's copy of that file. */
function readAsset(asset: URL): Promise<Buffer> {
  const folder = process.env.NODE_ENV === "development" ? ".next/server/static/media" : ".next/server/chunks/static/media";
  return readFile(join(process.cwd(), folder, basename(asset.pathname)));
}

/** Fonts for the link preview images. */
export async function ogFonts() {
  const [script, heading] = await Promise.all([readAsset(SCRIPT), readAsset(HEADING)]);
  return [
    { name: "Great Vibes", data: script, weight: 400 as const },
    { name: "Cormorant", data: heading, weight: 600 as const },
  ];
}
