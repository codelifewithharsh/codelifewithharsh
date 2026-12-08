import "server-only";
import { existsSync } from "node:fs";
import { weddingOrigin } from "./site-url";
import type { WeddingMedia } from "./types";

const found = new Set<string>();

async function exists(path: string): Promise<boolean> {
  if (found.has(path)) return true;
  // A dev server that requests itself mid-compile can crash the page. (On Vercel
  // public/ isn't on the function's disk, so there it has to be a request.)
  if (process.env.NODE_ENV === "development") return existsSync(`public${path}`);
  try {
    const res = await fetch(`${await weddingOrigin()}${path}`, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(2000) });
    if (res.status === 404) return false;
    found.add(path);
    return true;
  } catch {
    return false;
  }
}

/** The demo's photos are static files that may not all have been added yet; keep the ones that have. */
export async function availableDemoPhotos(photos: WeddingMedia[]): Promise<WeddingMedia[]> {
  const present = await Promise.all(photos.map((p) => exists(p.url_large)));
  return photos.filter((_, i) => present[i]);
}
