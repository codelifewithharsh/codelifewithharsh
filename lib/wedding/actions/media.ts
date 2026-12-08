"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { adminAction, editableWedding, UserError, type ActionResult } from "../admin-action";
import { MAX_GALLERY_PHOTOS } from "../config";
import { weddingDb } from "../db";
import { photoBucket, storagePath } from "../storage";
import type { WeddingMedia } from "../types";

async function photosOf(weddingId: string): Promise<WeddingMedia[]> {
  const { data, error } = await weddingDb().from("wed_media").select("*").eq("wedding_id", weddingId).order("sort_order").returns<WeddingMedia[]>();
  if (error) throw error;
  return data;
}

function find(photos: WeddingMedia[], id: string): WeddingMedia {
  const photo = photos.find((p) => p.id === id);
  if (!photo) throw new UserError("This photo no longer exists.");
  return photo;
}

async function update(id: string, values: Partial<WeddingMedia>): Promise<void> {
  const { error } = await weddingDb().from("wed_media").update(values).eq("id", id);
  if (error) throw error;
}

export type UploadSlot = { name: string; large: string; thumb: string };

/**
 * One photo's signed upload links. The browser sends the files straight to
 * storage, so they never hit the size limit on server actions.
 */
export async function createUploadSlot(weddingId: string): Promise<ActionResult<UploadSlot>> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    if ((await photosOf(wedding.id)).length > MAX_GALLERY_PHOTOS) throw new UserError(`You can add 1 main photo and ${MAX_GALLERY_PHOTOS} gallery photos. Delete one first.`);
    const name = randomBytes(12).toString("hex");
    const [large, thumb] = await Promise.all(["lg", "sm"].map((size) => photoBucket().createSignedUploadUrl(`w/${wedding.id}/${name}-${size}.jpg`)));
    if (large.error) throw large.error;
    if (thumb.error) throw thumb.error;
    return { name, large: large.data.signedUrl, thumb: thumb.data.signedUrl };
  });
}

/** Records an uploaded photo. The first one becomes the main photo. */
export async function saveMedia(weddingId: string, input: { name: string; width: number; height: number }): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    const size = z.number().int().min(1).max(4000);
    const { name, width, height } = z.object({ name: z.string().regex(/^[0-9a-f]{24}$/), width: size, height: size }).parse(input);
    const [lg, sm] = [`w/${wedding.id}/${name}-lg.jpg`, `w/${wedding.id}/${name}-sm.jpg`];
    const photos = await photosOf(wedding.id);
    const hasHero = photos.some((p) => p.kind === "hero");
    if (photos.length > MAX_GALLERY_PHOTOS || (hasHero && photos.length - 1 >= MAX_GALLERY_PHOTOS)) {
      await photoBucket().remove([lg, sm]);
      throw new UserError("There's no room for more photos. Delete one first.");
    }
    const { data: files, error: listError } = await photoBucket().list(`w/${wedding.id}`, { search: name });
    if (listError) throw listError;
    if (files.length !== 2) throw new UserError("The upload didn't finish. Please try that photo again.");

    const url = (path: string) => photoBucket().getPublicUrl(path).data.publicUrl;
    const { error } = await weddingDb()
      .from("wed_media")
      .insert({ wedding_id: wedding.id, kind: hasHero ? "gallery" : "hero", url_large: url(lg), url_thumb: url(sm), width, height, sort_order: Math.max(0, ...photos.map((p) => p.sort_order)) + 1 });
    if (error) throw error;
    return undefined;
  });
}

export async function updateMedia(weddingId: string, mediaId: string, input: { focal_x: number; focal_y: number; alt: string }): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    const photo = find(await photosOf(wedding.id), mediaId);
    const part = z.number().min(0).max(1);
    const values = z.object({ focal_x: part, focal_y: part, alt: z.string().trim().max(200, "The description is too long.") }).parse(input);
    await update(photo.id, { ...values, alt: values.alt || null });
    return undefined;
  });
}

/** Swaps places with the current main photo. */
export async function makeHero(weddingId: string, mediaId: string): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    const photos = await photosOf(wedding.id);
    const next = find(photos, mediaId);
    const current = photos.find((p) => p.kind === "hero");
    if (current?.id === next.id) return undefined;
    if (current) await update(current.id, { kind: "gallery", sort_order: next.sort_order });
    await update(next.id, { kind: "hero" });
    return undefined;
  });
}

export async function moveMedia(weddingId: string, mediaId: string, by: -1 | 1): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    const gallery = (await photosOf(wedding.id)).filter((p) => p.kind === "gallery");
    const from = gallery.indexOf(find(gallery, mediaId));
    const to = from + (by === 1 ? 1 : -1);
    if (to < 0 || to >= gallery.length) return undefined;
    [gallery[from], gallery[to]] = [gallery[to], gallery[from]];
    await Promise.all(gallery.map((p, i) => update(p.id, { sort_order: i + 1 })));
    return undefined;
  });
}

export async function deleteMedia(weddingId: string, mediaId: string): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    const photos = await photosOf(wedding.id);
    const photo = find(photos, mediaId);
    const paths = [photo.url_large, photo.url_thumb].map(storagePath).filter((p): p is string => p !== null);
    if (paths.length) {
      const { error } = await photoBucket().remove(paths);
      if (error) throw error;
    }
    const { error } = await weddingDb().from("wed_media").delete().eq("id", photo.id);
    if (error) throw error;
    // Never leave a gallery without a main photo.
    const next = photos.find((p) => p.kind === "gallery");
    if (photo.kind === "hero" && next) await update(next.id, { kind: "hero" });
    return undefined;
  });
}
