// Shrinks photos in the browser before upload, so invites load fast and no
// image library is needed on the server.

const QUALITY = 0.82;

async function toJpeg(bitmap: ImageBitmap, longEdge: number): Promise<{ blob: Blob; width: number; height: number }> {
  const scale = Math.min(1, longEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.fillStyle = "#fff"; // behind transparent PNGs
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALITY));
  if (!blob) throw new Error("No image");
  return { blob, width: canvas.width, height: canvas.height };
}

/** Throws if the browser can't read the file (iPhone HEIC outside Safari, for one). */
export async function resizePhoto(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    return { large: await toJpeg(bitmap, 1600), thumb: await toJpeg(bitmap, 600) };
  } finally {
    bitmap.close();
  }
}
