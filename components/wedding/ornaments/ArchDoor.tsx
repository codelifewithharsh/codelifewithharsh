// One panel of the opening doors. The left panel is drawn; the right mirrors it.
// Together the two panels form a full arch.

export default function ArchDoor({ side, className = "" }: { side: "left" | "right"; className?: string }) {
  return (
    <svg viewBox="0 0 200 560" className={`wd-ornament ${className}`} fill="none" stroke="var(--wd-gold)" aria-hidden="true">
      <g transform={side === "right" ? "translate(200 0) scale(-1 1)" : undefined}>
        <path d="M2 558V190C2 112 92 92 150 46C172 29 188 14 199 2V558Z" fill="var(--wd-maroon)" strokeWidth="3" />
        <path d="M14 546V194C14 124 98 104 158 57C171 47 180 39 187 31V546Z" strokeWidth="1.4" />

        {/* Upper panel: jali lattice with a flower at its centre */}
        <path d="M32 330V204C32 150 108 132 169 78V330Z" fill="#5a0f1c" strokeWidth="1.2" />
        <g transform="translate(104 246)">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 -16C-9 -26 -8 -40 0 -52C8 -40 9 -26 0 -16Z" fill="var(--wd-gold)" fillOpacity="0.14" transform={`rotate(${i * 30})`} />
          ))}
          <circle r="57" strokeOpacity="0.7" />
          <circle r="14" fill="var(--wd-gold)" fillOpacity="0.3" />
          <circle r="5" fill="var(--wd-gold)" stroke="none" />
        </g>

        {/* Lower panel: diamond studs */}
        <rect x="32" y="352" width="137" height="176" fill="#5a0f1c" strokeWidth="1.2" />
        {[396, 440, 484].flatMap((y) =>
          [66, 100.5, 135].map((x) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <path d="M0 -17L14 0L0 17L-14 0Z" strokeOpacity="0.75" />
              <circle r="3.2" fill="var(--wd-gold)" stroke="none" />
            </g>
          ))
        )}
      </g>
    </svg>
  );
}
