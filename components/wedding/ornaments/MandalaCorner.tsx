// Quarter mandala for the top-left corner; rotate or flip it for the others.

const RINGS = [
  { count: 4, inner: 24, outer: 54, width: 9.5 },
  { count: 6, inner: 60, outer: 98, width: 12.5 },
  { count: 10, inner: 106, outer: 142, width: 12 },
];

/** A pointed petal along +x, rotated into place. */
function petal(inner: number, outer: number, width: number) {
  const mid = inner + (outer - inner) * 0.45;
  return `M${inner} 0C${mid} ${-width} ${mid + 6} ${-width} ${outer} 0C${mid + 6} ${width} ${mid} ${width} ${inner} 0Z`;
}

export default function MandalaCorner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={`wd-ornament ${className}`} fill="none" stroke="var(--wd-gold)" strokeWidth="1.2" aria-hidden="true">
      {[18, 22, 57, 102, 146, 150].map((r) => (
        <circle key={r} r={r} />
      ))}
      {RINGS.map(({ count, inner, outer, width }) =>
        Array.from({ length: count }, (_, i) => {
          const angle = ((i + 0.5) * 90) / count;
          return (
            <g key={`${inner}-${i}`} transform={`rotate(${angle})`}>
              <path d={petal(inner, outer, width)} fill="var(--wd-gold-soft)" fillOpacity="0.22" />
              <path d={petal(inner + 7, outer - 9, width * 0.5)} />
              <circle cx={outer + 3} r="1.4" fill="var(--wd-gold)" stroke="none" />
            </g>
          );
        })
      )}
    </svg>
  );
}
