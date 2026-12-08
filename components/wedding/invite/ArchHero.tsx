import type { WeddingMedia } from "@/lib/wedding/types";

/** Jharokha window: the couple's photo, or their monogram when there isn't one. */
export default function ArchHero({ photo, bride, groom }: { photo: WeddingMedia | null; bride: string; groom: string }) {
  const initial = (name: string) => [...name.trim()][0] ?? "";
  return (
    <div className="wd-jharokha">
      <div className="wd-jharokha-window">
        {photo ? (
          <>
          {/* The photo's stretched top edge fills the arch's point, so heads sit clear of the curve. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- keeps next.config's image settings untouched */}
          <img className="wd-jharokha-fill" src={photo.url_thumb} alt="" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="wd-jharokha-photo"
            src={photo.url_large}
            srcSet={photo.url_thumb === photo.url_large ? undefined : `${photo.url_thumb} 600w, ${photo.url_large} 1600w`}
            sizes="(max-width: 480px) 80vw, 340px"
            width={photo.width ?? 1200}
            height={photo.height ?? 1600}
            alt={photo.alt || `${bride} and ${groom}`}
            decoding="async"
            style={{ objectPosition: `${photo.focal_x * 100}% ${photo.focal_y * 100}%` }}
          />
          </>
        ) : (
          <>
            <svg className="wd-monogram-mandala" viewBox="-100 -100 200 200" fill="none" stroke="var(--wd-gold)" aria-hidden="true">
              {[34, 62, 92].map((r, ring) => (
                <g key={r}>
                  <circle r={r} />
                  {Array.from({ length: 12 + ring * 6 }, (_, i) => (
                    <path key={i} d={`M0 ${-r}c-8 -8 -6 -18 0 -24c6 6 8 16 0 24Z`} transform={`rotate(${(i * 360) / (12 + ring * 6)})`} />
                  ))}
                </g>
              ))}
            </svg>
            <p className="wd-monogram" aria-hidden="true">
              {initial(bride)} <span>&amp;</span> {initial(groom)}
            </p>
          </>
        )}
      </div>
      <svg className="wd-jharokha-frame" viewBox="0 0 340 470" fill="none" aria-hidden="true">
        <path d="M14 440V170C14 100 92 84 138 48C152 37 162 28 170 18C178 28 188 37 202 48C248 84 326 100 326 170V440Z" stroke="var(--wd-gold)" strokeWidth="5" />
        <path d="M26 440V174C26 112 100 96 146 60C156 52 164 45 170 38C176 45 184 52 194 60C240 96 314 112 314 174V440" stroke="var(--wd-gold-soft)" strokeWidth="2" />
        <path d="M170 18V4" stroke="var(--wd-gold)" strokeWidth="3" />
        <circle cx="170" cy="6" r="5" fill="var(--wd-gold)" />
        <path d="M4 440H336V452H4Z" fill="var(--wd-maroon)" stroke="var(--wd-gold)" strokeWidth="2" />
        <path d="M24 452H316L300 466H40Z" fill="var(--wd-maroon)" stroke="var(--wd-gold)" strokeWidth="2" />
      </svg>
    </div>
  );
}
