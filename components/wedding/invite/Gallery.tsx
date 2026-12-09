"use client";

/* eslint-disable @next/next/no-img-element -- plain <img> keeps next.config's image settings untouched */

import { useEffect, useRef, useState } from "react";
import type { WeddingMedia } from "@/lib/wedding/types";

export default function Gallery({ photos }: { photos: WeddingMedia[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const isOpen = index !== null;
  const photo = isOpen ? photos[index] : null;
  const move = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));

  useEffect(() => {
    if (isOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [isOpen]);

  return (
    <>
      <ul className="wd-gallery" aria-label="Photos">
        {photos.map((p, i) => (
          <li key={p.id}>
            <button type="button" onClick={() => setIndex(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
              <img src={p.url_thumb} width={p.width ?? 600} height={p.height ?? 800} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${p.focal_x * 100}% ${p.focal_y * 100}%` }} />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="wd-lightbox"
        aria-label="Photo"
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
        }}
      >
        {photo && <img key={photo.id} src={photo.url_large} alt={photo.alt || `Photo ${index! + 1}`} />}
        <button type="button" className="wd-lightbox-close" onClick={() => setIndex(null)} aria-label="Close photo">
          ×
        </button>
        {photos.length > 1 && (
          <div className="wd-lightbox-nav">
            <button type="button" onClick={() => move(-1)} aria-label="Previous photo">
              ←
            </button>
            <span aria-live="polite">
              {(index ?? 0) + 1} of {photos.length}
            </span>
            <button type="button" onClick={() => move(1)} aria-label="Next photo">
              →
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
