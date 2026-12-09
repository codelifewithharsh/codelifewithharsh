import type { WeddingMedia } from "./types";

/** The demo lists a hero and six gallery photos. Add g1.jpg to g6.jpg here once they're in public/wedding/demo. */
const DEMO_PHOTOS = ["hero.jpg"];

export function availableDemoPhotos(photos: WeddingMedia[]): WeddingMedia[] {
  return photos.filter((p) => DEMO_PHOTOS.some((file) => p.url_large === `/wedding/demo/${file}`));
}
