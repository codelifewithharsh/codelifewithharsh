import "server-only";
import { weddingDb } from "./db";

const BUCKET = "wedding-media";
export const photoBucket = () => weddingDb().storage.from(BUCKET);

/** Storage path of a public URL, or null if it isn't one of ours. */
export function storagePath(url: string): string | null {
  return url.split(`/object/public/${BUCKET}/`)[1] ?? null;
}

export async function deleteWeddingFiles(weddingId: string): Promise<void> {
  const folder = `w/${weddingId}`;
  for (;;) {
    const { data, error } = await photoBucket().list(folder, { limit: 100 });
    if (error) throw error;
    if (!data.length) return;
    const removed = await photoBucket().remove(data.map((f) => `${folder}/${f.name}`));
    if (removed.error) throw removed.error;
    if (!removed.data.length) throw new Error("Storage refused to delete wedding photos");
  }
}
