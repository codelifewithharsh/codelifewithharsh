// Original artwork shared by the film scenes. Everything is drawn around its own
// origin: x = 0 is the centre, y = 0 the ground, and up is negative.

import type { CSSProperties, ReactNode } from "react";

/**
 * Scenes are composed on a 1600 × 900 frame, anchored bottom-centre. A phone
 * sees roughly the middle 420 units; a laptop sees all of it.
 */
export function Layer({ depth = 0, children }: { depth?: number; children: ReactNode }) {
  return (
    <svg className="wd-layer" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" style={{ "--d": depth } as CSSProperties} aria-hidden="true">
      {children}
    </svg>
  );
}

/** A separately animated piece, placed in frame units with its base at (x, y). */
export function Sprite({ x, y, w, h, depth = 0, className = "", style, children }: {
  x: number; y: number; w: number; h: number; depth?: number; className?: string; style?: CSSProperties; children: ReactNode;
}) {
  return (
    <div className="wd-sprite" style={{ "--x": x - 800, "--y": 900 - y, "--w": w, "--h": h, "--d": depth } as CSSProperties} aria-hidden="true">
      <div className={className} style={style}>
        <svg viewBox={`${-w / 2} ${-h} ${w} ${h}`}>{children}</svg>
      </div>
    </div>
  );
}

export function archPath(x: number, y: number, w: number, h: number): string {
  const l = x - w / 2;
  const r = x + w / 2;
  const spring = y - h * 0.58;
  return `M${l} ${y}V${spring}C${l} ${y - h * 0.82} ${x - w * 0.16} ${y - h * 0.84} ${x} ${y - h}C${x + w * 0.16} ${y - h * 0.84} ${r} ${y - h * 0.82} ${r} ${spring}V${y}Z`;
}

export type PalacePalette = { wall: string; shade: string; light: string; trim: string };

function Dome({ x, y, w, p }: { x: number; y: number; w: number; p: PalacePalette }) {
  const s = w / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-50 0C-64 -36 -34 -58 0 -86C34 -58 64 -36 50 0Z" fill={p.wall} />
      <path d="M0 -86C34 -58 64 -36 50 0H22C34 -34 22 -60 0 -86Z" fill={p.shade} />
      <path d="M-54 0H54V7H-54Z" fill={p.trim} />
      <path d="M0 -84V-112" stroke={p.trim} strokeWidth="4" />
      <circle cy="-97" r="5" fill={p.trim} />
    </g>
  );
}

/** Small domed pavilion. */
function Chhatri({ x, y, w, p }: { x: number; y: number; w: number; p: PalacePalette }) {
  const h = w * 0.62;
  return (
    <g>
      <rect x={x - w * 0.42} y={y - h} width={w * 0.84} height={h} fill={p.light} opacity="0.55" />
      {[-0.42, -0.15, 0.1, 0.34].map((k) => (
        <rect key={k} x={x + w * k} y={y - h} width={w * 0.08} height={h} fill={p.wall} />
      ))}
      <path d={`M${x - w * 0.62} ${y - h + 2}H${x + w * 0.62}L${x + w * 0.5} ${y - h - w * 0.1}H${x - w * 0.5}Z`} fill={p.shade} />
      <Dome x={x} y={y - h - w * 0.1} w={w * 0.74} p={p} />
    </g>
  );
}

function Windows({ from, to, y, w, h, gap, p }: { from: number; to: number; y: number; w: number; h: number; gap: number; p: PalacePalette }) {
  const count = Math.floor((to - from) / gap);
  const start = (from + to) / 2 - ((count - 1) * gap) / 2;
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={archPath(start + i * gap, y, w, h)} fill={p.light} opacity={(i * 7 + y) % 5 === 0 ? 0.45 : 0.95} />
      ))}
    </>
  );
}

export function Palace({ p }: { p: PalacePalette }) {
  return (
    <g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <rect x="270" y="-84" width="560" height="84" fill={p.shade} />
          <rect x="270" y="-88" width="560" height="6" fill={p.trim} />
          <Windows from={300} to={820} y={-22} w={17} h={38} gap={34} p={p} />
          <Chhatri x={420} y={-86} w={50} p={p} />
          <Chhatri x={590} y={-86} w={64} p={p} />
          <Chhatri x={760} y={-86} w={50} p={p} />

          <rect x="80" y="-128" width="152" height="128" fill={p.wall} />
          <rect x="80" y="-133" width="152" height="6" fill={p.trim} />
          <rect x="80" y="-68" width="152" height="4" fill={p.trim} opacity="0.7" />
          <Windows from={96} to={226} y={-78} w={15} h={36} gap={26} p={p} />
          <Windows from={96} to={226} y={-12} w={17} h={42} gap={32} p={p} />
          <Chhatri x={158} y={-132} w={54} p={p} />

          <rect x="224" y="-168" width="54" height="168" fill={p.wall} />
          <rect x="262" y="-168" width="16" height="168" fill={p.shade} />
          <rect x="219" y="-173" width="64" height="7" fill={p.trim} />
          <path d={archPath(244, -112, 20, 42)} fill={p.light} />
          <path d={archPath(244, -44, 20, 42)} fill={p.light} />
          <Chhatri x={251} y={-172} w={54} p={p} />
        </g>
      ))}
      <rect x="-92" y="-178" width="184" height="178" fill={p.wall} />
      <rect x="-98" y="-184" width="196" height="8" fill={p.trim} />
      <path d={archPath(0, 0, 104, 152)} fill={p.shade} />
      <path d={archPath(0, 0, 84, 132)} fill={p.light} />
      <path d={archPath(0, 0, 40, 70)} fill={p.trim} opacity="0.6" />
      {[-72, 72].map((x) => (
        <g key={x}>
          <path d={archPath(x, -112, 18, 40)} fill={p.light} />
          <path d={archPath(x, -44, 18, 40)} fill={p.light} />
          <Chhatri x={x} y={-182} w={42} p={p} />
        </g>
      ))}
      <Dome x={0} y={-184} w={96} p={p} />
    </g>
  );
}

export type Outfits = {
  skirt: string; skirtDark: string; veil: string; border: string;
  coat: string; coatDark: string; /** null = no turban */ turban: string | null;
};

/** The couple, seen from behind, hand in hand. About 200 units tall. */
export function Couple({ o, seated = false }: { o: Outfits; seated?: boolean }) {
  const skin = "#8d5638";
  const hair = "#1d0f12";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Groom */}
      <g transform="translate(36 0)">
        {!seated && (
          <>
            <path d="M-13 -62L-10 -4M12 -62L10 -4" stroke={o.coatDark} strokeWidth="11" />
            <path d="M-18 -1H-5V-7H-13ZM18 -1H5V-7H13Z" fill="#5b2412" />
          </>
        )}
        <path d="M-5 -184H5V-164H-5Z" fill={skin} />
        <path d="M-8 -172C-20 -169 -25 -162 -25 -150L-21 -112L-26 -50C-10 -45 10 -45 26 -50L21 -112L25 -150C25 -162 20 -169 8 -172Q0 -167 -8 -172Z" fill={o.coat} />
        <path d="M8 -172C20 -169 25 -162 25 -150L21 -112L26 -50C19 -47 13 -46 6 -46C12 -90 13 -130 8 -172Z" fill={o.coatDark} />
        <path d="M0 -104V-47" stroke={o.coatDark} strokeWidth="1.5" />
        <path d="M-26 -53C-10 -48 10 -48 26 -53" stroke={o.border} strokeWidth="3" fill="none" />
        <path d="M-9 -170Q0 -165 9 -170" stroke={o.border} strokeWidth="3" fill="none" />
        <path d="M22 -154C31 -134 32 -116 27 -98" stroke={o.coatDark} strokeWidth="11" fill="none" />
        <circle cx="26" cy="-92" r="5" fill={skin} />
        <path d="M-22 -154C-31 -138 -35 -122 -36 -106" stroke={o.coat} strokeWidth="11" fill="none" />
        <path d="M-12 -187V-182M12 -187V-182" stroke={skin} strokeWidth="3.5" />
        <ellipse cy="-190" rx="11.5" ry="13" fill={o.turban ? skin : hair} />
        {o.turban && (
          <>
            <path d="M-3 -192C-10 -170 -8 -150 -15 -126L-2 -124C2 -148 3 -170 5 -192Z" fill={o.turban} />
            <path d="M-16 -191C-20 -212 -6 -219 3 -217C16 -216 20 -204 16 -191C8 -184 -8 -184 -16 -191Z" fill={o.turban} />
            <path d="M-16 -194C-6 -203 6 -209 15 -209M-15 -201C-7 -209 0 -213 7 -216M-12 -187C0 -192 10 -198 17 -200" stroke={o.border} strokeWidth="1.5" fill="none" opacity="0.85" />
          </>
        )}
      </g>
      {/* Bride */}
      <g transform="translate(-34 0)">
        {!seated && (
          <>
            <path d="M-14 -112C-22 -76 -46 -34 -58 -3C-30 5 34 5 58 -3C46 -34 22 -76 14 -112Z" fill={o.skirt} />
            <path d="M14 -112C22 -76 46 -34 58 -3C46 1 34 2 22 3C24 -36 14 -78 4 -112Z" fill={o.skirtDark} />
            <path d="M-8 -108C-12 -70 -24 -34 -32 0M0 -108V2M8 -108C12 -70 22 -34 28 1" stroke={o.skirtDark} strokeWidth="1.6" fill="none" opacity="0.8" />
            <path d="M-54 -13C-28 -5 28 -5 54 -13" stroke={o.border} strokeWidth="5" fill="none" />
            <path d="M-48 -25C-24 -18 24 -18 48 -25" stroke={o.border} strokeWidth="1.8" fill="none" strokeDasharray="1 5" />
            <path d="M-33 -52C-16 -47 16 -47 33 -52" stroke={o.border} strokeWidth="2.4" fill="none" strokeDasharray="0.5 8" />
          </>
        )}
        <path d="M-12 -152L-14 -108H14L12 -152Z" fill={o.skirtDark} />
        <path d="M13 -146C23 -134 30 -120 33 -106" stroke={skin} strokeWidth="8" fill="none" />
        <path d="M29 -119L36 -115" stroke={o.border} strokeWidth="4" />
        <path d="M-13 -146C-23 -132 -26 -118 -21 -100" stroke={skin} strokeWidth="8" fill="none" />
        {/* Dupatta over the head, falling down the back */}
        <path d="M0 -192C-13 -192 -15 -178 -14 -167C-22 -158 -23 -140 -25 -118C-28 -88 -36 -62 -42 -38C-24 -30 6 -30 24 -37C22 -70 23 -92 22 -118C21 -140 21 -158 14 -167C15 -178 13 -192 0 -192Z" fill={o.veil} />
        <path d="M3 -192C13 -190 15 -178 14 -167C21 -158 21 -140 22 -118C23 -92 22 -70 24 -37C18 -35 12 -34 6 -33C9 -84 11 -140 3 -192Z" fill="#000" opacity="0.12" />
        <path d="M-42 -38C-24 -30 6 -30 24 -37" stroke={o.border} strokeWidth="4" fill="none" />
        <path d="M-14 -167C-22 -158 -23 -140 -25 -118C-28 -88 -36 -62 -42 -38M14 -167C21 -158 21 -140 22 -118C23 -92 22 -70 24 -37" stroke={o.border} strokeWidth="1.8" fill="none" />
        {[[-8, -150], [8, -140], [-12, -122], [6, -112], [-18, -92], [-2, -84], [12, -70], [-26, -62], [-8, -54]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill={o.border} />
        ))}
      </g>
      {!seated && <circle cx="0" cy="-101" r="5.5" fill={skin} />}
    </g>
  );
}

export function Diya({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy="-20" r="30" fill="#ffc14d" opacity="0.16" />
      <circle cy="-20" r="16" fill="#ffd27a" opacity="0.26" />
      <path d="M0 -36C8 -26 8 -17 0 -13C-8 -17 -8 -26 0 -36Z" fill="#ffb52e" />
      <path d="M0 -28C4 -22 4 -17 0 -14C-4 -17 -4 -22 0 -28Z" fill="#fff3c9" />
      <path d="M-20 -12C-16 2 16 2 20 -12C10 -9 -10 -9 -20 -12Z" fill="#a8431c" />
      <path d="M-20 -12C-10 -8 10 -8 20 -12C10 -15 -10 -15 -20 -12Z" fill="#d7692f" />
    </g>
  );
}

/** A string of marigolds hanging from (x, y). */
export function MarigoldString({ x, y = 0, count, r = 11 }: { x: number; y?: number; count: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0V${count * r * 1.7}`} stroke="#7a5a14" strokeWidth="1.5" />
      {Array.from({ length: count }, (_, i) => {
        const deep = i % 3 === 2;
        return (
          <g key={i} transform={`translate(0 ${(i + 0.5) * r * 1.7})`}>
            <circle r={r} fill={deep ? "#e0720a" : "#f5a312"} strokeDasharray="4 2.5" stroke={deep ? "#b95605" : "#d98207"} strokeWidth="2.5" />
            <circle r={r * 0.5} fill={deep ? "#f08c1c" : "#ffc64a"} />
          </g>
        );
      })}
      <path d={`M0 ${count * r * 1.7}c7 7 7 20 0 30c-7 -10 -7 -23 0 -30Z`} fill="#5f7a35" />
    </g>
  );
}

/** Fairy lights between two points. */
export function StringLights({ x1, y1, x2, y2, sag, n, color = "#ffe1a0" }: { x1: number; y1: number; x2: number; y2: number; sag: number; n: number; color?: string }) {
  const at = (t: number) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + 4 * sag * t * (1 - t)] as const;
  return (
    <g>
      <path d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 2 * sag} ${x2} ${y2}`} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1.5" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.5) / n);
        return (
          <g key={i}>
            <circle cx={x} cy={y + 4} r="9" fill={color} opacity="0.2" />
            <circle cx={x} cy={y + 4} r="3.6" fill={color} />
          </g>
        );
      })}
    </g>
  );
}

export function SkyLantern() {
  return (
    <>
      <circle cy="-30" r="30" fill="#ffb347" opacity="0.2" />
      <path d="M-15 -50C-15 -62 15 -62 15 -50L11 -16H-11Z" fill="#f9a03f" />
      <path d="M-7 -55C-7 -60 7 -60 7 -55L5 -16H-5Z" fill="#ffd98a" />
      <path d="M-11 -16H11V-12H-11Z" fill="#a8431c" />
    </>
  );
}

export function Firework({ color }: { color: string }) {
  return (
    <g transform="translate(0 -100)" stroke={color} strokeLinecap="round">
      {Array.from({ length: 18 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 20})`}>
          <path d={i % 2 ? "M0 -24V-58" : "M0 -34V-84"} strokeWidth="2.4" />
          <circle cy={i % 2 ? -66 : -93} r="2.6" fill={color} stroke="none" />
        </g>
      ))}
    </g>
  );
}

export function Flame() {
  return (
    <>
      <path d="M0 -92C10 -68 34 -54 28 -24C25 -8 12 0 0 0C-12 0 -25 -8 -28 -24C-32 -48 -10 -58 0 -92Z" fill="#f26b1d" />
      <path d="M2 -66C8 -50 22 -38 18 -18C16 -6 8 0 0 0C-8 0 -17 -6 -18 -18C-19 -36 -4 -42 2 -66Z" fill="#ffb02e" />
      <path d="M0 -38C5 -28 11 -22 9 -10C8 -3 4 0 0 0C-4 0 -8 -3 -9 -10C-10 -20 -3 -26 0 -38Z" fill="#fff0b8" />
    </>
  );
}
