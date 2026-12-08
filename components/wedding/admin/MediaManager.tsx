"use client";

/* eslint-disable @next/next/no-img-element -- plain <img> keeps next.config's image settings untouched */

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createUploadSlot, deleteMedia, makeHero, moveMedia, saveMedia, updateMedia } from "@/lib/wedding/actions/media";
import { MAX_GALLERY_PHOTOS } from "@/lib/wedding/config";
import { resizePhoto } from "@/lib/wedding/image-resize";
import type { WeddingMedia } from "@/lib/wedding/types";
import ArchHero from "../invite/ArchHero";
import { Field, FormStatus } from "./Field";
import { useAction } from "./useAction";

async function put(url: string, blob: Blob): Promise<void> {
  const body = new FormData();
  body.append("cacheControl", "31536000");
  body.append("", blob);
  const res = await fetch(url, { method: "PUT", body });
  if (!res.ok) throw new Error(`Upload failed (${res.status})`);
}

/** Returns a message if the photo couldn't be added. */
async function uploadPhoto(weddingId: string, file: File): Promise<string | null> {
  let sizes: Awaited<ReturnType<typeof resizePhoto>>;
  try {
    sizes = await resizePhoto(file);
  } catch {
    return `${file.name}: please use JPG photos. Photos forwarded on WhatsApp work perfectly.`;
  }
  try {
    const slot = await createUploadSlot(weddingId);
    if (!slot.ok) return slot.error;
    await Promise.all([put(slot.data.large, sizes.large.blob), put(slot.data.thumb, sizes.thumb.blob)]);
    const saved = await saveMedia(weddingId, { name: slot.data.name, width: sizes.large.width, height: sizes.large.height });
    return saved.ok ? null : saved.error;
  } catch {
    return `${file.name} didn't upload. Please try it again.`;
  }
}

function PhotoEditor({ weddingId, photo, bride, groom, onClose }: { weddingId: string; photo: WeddingMedia; bride: string; groom: string; onClose: () => void }) {
  const [focal, setFocal] = useState({ focal_x: photo.focal_x, focal_y: photo.focal_y });
  const [alt, setAlt] = useState(photo.alt ?? "");
  const { run, pending, error } = useAction();
  const clamp = (n: number) => Math.min(1, Math.max(0, n));

  return (
    <form
      className="wd-photo-edit"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => updateMedia(weddingId, photo.id, { ...focal, alt }), onClose);
      }}
    >
      <div>
        <p className="font-medium mb-2">Tap between their faces</p>
        <button
          type="button"
          className="wd-focus"
          aria-label="Choose the centre of the photo. Arrow keys move it."
          onClick={(e) => {
            if (e.detail === 0) return; // keyboard press, not a tap
            const box = e.currentTarget.getBoundingClientRect();
            setFocal({ focal_x: clamp((e.clientX - box.left) / box.width), focal_y: clamp((e.clientY - box.top) / box.height) });
          }}
          onKeyDown={(e) => {
            const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key];
            if (!step) return;
            e.preventDefault();
            setFocal((f) => ({ focal_x: clamp(f.focal_x + step[0]), focal_y: clamp(f.focal_y + step[1]) }));
          }}
        >
          <img src={photo.url_large} alt="" />
          <i style={{ left: `${focal.focal_x * 100}%`, top: `${focal.focal_y * 100}%` }} />
        </button>
      </div>
      <div>
        <p className="font-medium mb-2 text-center">{photo.kind === "hero" ? "On the invite" : "If it were the main photo"}</p>
        <ArchHero photo={{ ...photo, ...focal }} bride={bride} groom={groom} />
        <Field label="Description (optional)" hint="Read aloud to guests who can't see the photo.">
          <input className="wd-control" value={alt} maxLength={200} onChange={(e) => setAlt(e.target.value)} />
        </Field>
        <div className="wd-form-foot">
          <button type="submit" className="wd-btn wd-btn-primary wd-btn-small" disabled={pending}>
            {pending ? "Saving…" : "Save photo"}
          </button>
          <button type="button" className="wd-textlink" onClick={onClose}>
            Cancel
          </button>
          <FormStatus error={error} saved={false} />
        </div>
      </div>
    </form>
  );
}

export default function MediaManager({ weddingId, media, bride, groom }: { weddingId: string; media: WeddingMedia[]; bride: string; groom: string }) {
  const router = useRouter();
  const [progress, setProgress] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const { run, pending, error } = useAction();

  const hero = media.filter((m) => m.kind === "hero");
  const gallery = media.filter((m) => m.kind === "gallery");
  const photos = [...hero, ...gallery];
  const room = MAX_GALLERY_PHOTOS + 1 - media.length;
  const edited = photos.find((p) => p.id === editing);

  async function upload(files: File[]) {
    if (progress || !files.length) return;
    const chosen = files.slice(0, room);
    const failed = files.length > room ? [`Only ${room} more ${room === 1 ? "photo fits" : "photos fit"}, so the rest were skipped.`] : [];
    setProblems([]);
    for (const [i, file] of chosen.entries()) {
      setProgress(`Adding photo ${i + 1} of ${chosen.length}…`);
      const problem = await uploadPhoto(weddingId, file);
      if (problem) failed.push(problem);
    }
    setProgress(null);
    setProblems(failed);
    router.refresh();
  }

  return (
    <>
      {room > 0 ? (
        <label
          className="wd-drop"
          data-over={over || undefined}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            void upload([...e.dataTransfer.files]);
          }}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={progress !== null}
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              void upload(files);
            }}
          />
          <span className="font-medium" aria-live="polite">{progress ?? "Choose photos, or drop them here"}</span>
          <span className="wd-muted text-sm">The first becomes the main photo. Room for {room} more.</span>
        </label>
      ) : (
        <p className="wd-muted mt-3">That&apos;s the most photos an invite can hold. Delete one to add another.</p>
      )}
      {problems.map((p) => (
        <p key={p} role="alert" className="wd-problem mt-2">{p}</p>
      ))}
      {error && <p role="alert" className="wd-problem mt-2">{error}</p>}

      {edited && <PhotoEditor key={edited.id} weddingId={weddingId} photo={edited} bride={bride} groom={groom} onClose={() => setEditing(null)} />}

      <ul className="wd-photo-grid">
        {photos.map((p, i) => {
          const position = gallery.indexOf(p);
          const name = p.kind === "hero" ? "main photo" : `gallery photo ${position + 1}`;
          return (
            <li key={p.id}>
              <img src={p.url_thumb} alt={p.alt || `Photo ${i + 1}`} loading="lazy" style={{ objectPosition: `${p.focal_x * 100}% ${p.focal_y * 100}%` }} />
              <p className="font-medium mt-1">{p.kind === "hero" ? "Main photo" : `Gallery ${position + 1}`}</p>
              <p className="wd-actions text-sm">
                <button type="button" className="wd-textlink" onClick={() => setEditing(p.id)} aria-label={`Adjust ${name}`}>
                  Adjust
                </button>
                {p.kind === "gallery" && (
                  <>
                    <button type="button" className="wd-textlink" disabled={pending} onClick={() => run(() => makeHero(weddingId, p.id))} aria-label={`Make ${name} the main photo`}>
                      Make main
                    </button>
                    <button type="button" className="wd-textlink" disabled={pending || position === 0} onClick={() => run(() => moveMedia(weddingId, p.id, -1))} aria-label={`Move ${name} earlier`}>
                      Earlier
                    </button>
                    <button type="button" className="wd-textlink" disabled={pending || position === gallery.length - 1} onClick={() => run(() => moveMedia(weddingId, p.id, 1))} aria-label={`Move ${name} later`}>
                      Later
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="wd-textlink wd-danger"
                  disabled={pending}
                  aria-label={`Delete ${name}`}
                  onClick={() => {
                    if (window.confirm(`Delete this ${name}? This can't be undone.`)) run(() => deleteMedia(weddingId, p.id));
                  }}
                >
                  Delete
                </button>
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
