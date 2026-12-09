// Lotus between two gold rules.

const PETAL = "M0 0C-8 -8 -7 -19 0 -27C7 -19 8 -8 0 0Z";

export default function Divider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 40" className={`wd-ornament ${className}`} fill="none" stroke="var(--wd-gold)" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(140 30) scale(${side} 1)`}>
          <path d="M44 0H132" />
          <path d="M44 0C54 -9 64 -7 64 -2C64 2 58 2 57 -1" />
          <circle cx="136" r="1.8" fill="var(--wd-gold)" stroke="none" />
          <path d="M72 4H116" strokeOpacity="0.5" />
        </g>
      ))}
      <g transform="translate(140 32)" fill="var(--wd-cream)">
        {[-68, 68, -36, 36, 0].map((angle) => (
          <path key={angle} d={PETAL} transform={`rotate(${angle})`} />
        ))}
        <path d="M0 -5C-3 -9 -3 -14 0 -18C3 -14 3 -9 0 -5Z" fill="var(--wd-red)" stroke="none" />
      </g>
    </svg>
  );
}
