"use client"; // Otherwise the page carries every scene twice: as HTML and again in React's server data.

// The film's sets. See parts.tsx for the 1600 × 900 frame. Skies are CSS
// (invite.css); each scene returns its painted layers, back to front.

import type { CSSProperties } from "react";
import type { SceneKey } from "@/lib/wedding/event-theme";
import { archPath, Couple, Diya, Firework, Flame, Layer, MarigoldString, Palace, SkyLantern, Sprite, StringLights, type Outfits } from "./parts";

const GOLD = "#f0c35c";

const OUTFITS: Record<"title" | SceneKey, Outfits> = {
  title: { skirt: "#b3163a", skirtDark: "#7e0d2a", veil: "#d42a4e", border: GOLD, coat: "#f3e2c0", coatDark: "#cfae7f", turban: "#c2185b" },
  haldi: { skirt: "#f3b31a", skirtDark: "#cf8506", veil: "#ffd34f", border: "#fff3c4", coat: "#fff6e0", coatDark: "#e5cf9f", turban: null },
  mehndi: { skirt: "#e0568a", skirtDark: "#b1326a", veil: "#f7b733", border: "#fff0c2", coat: "#2f7d5b", coatDark: "#1d5a40", turban: null },
  sangeet: { skirt: "#19a7a0", skirtDark: "#0c6f74", veil: "#ee4b94", border: "#ffe08a", coat: "#3a2a86", coatDark: "#251a5c", turban: null },
  wedding: { skirt: "#b3102f", skirtDark: "#7c0a22", veil: "#d91f3f", border: "#f6cf6a", coat: "#f7e8c8", coatDark: "#d4b484", turban: "#b3102f" },
  reception: { skirt: "#d9b36a", skirtDark: "#a97f3c", veil: "#f2dcae", border: "#fff5da", coat: "#141a30", coatDark: "#0a0e1e", turban: null },
  other: { skirt: "#8a2a6a", skirtDark: "#5f184a", veil: "#c14a94", border: GOLD, coat: "#f3e2c0", coatDark: "#cfae7f", turban: null },
};

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` }) as CSSProperties;

function CoupleSprite({ outfit, y = 800, size = 1.25, depth = -26, className }: { outfit: Outfits; y?: number; size?: number; depth?: number; className?: string }) {
  // Padding around the 190 × 225 figure keeps strokes from being clipped.
  return (
    <div className="wd-sprite" style={{ "--x": 0, "--y": 900 - y, "--w": 200 * size, "--h": 230 * size, "--d": depth } as CSSProperties} aria-hidden="true">
      <div className={className}>
        <svg viewBox="-100 -224 200 230">
          <ellipse cy="0" rx="84" ry="6" fill="#000" opacity="0.28" />
          <Couple o={outfit} />
        </svg>
      </div>
    </div>
  );
}

function Lanterns({ items }: { items: [x: number, y: number, size: number, delay: number][] }) {
  return (
    <>
      {items.map(([x, y, size, d]) => (
        <Sprite key={`${x}${y}`} x={x} y={y} w={size} h={size * 1.15} className="wd-drift" style={delay(d)}>
          <g transform={`scale(${size / 62})`}>
            <SkyLantern />
          </g>
        </Sprite>
      ))}
    </>
  );
}

/** Opening titles: the couple on the ghats, facing the lake palace at sunset. */
export function TitleScene() {
  const palette = { wall: "#8e3350", shade: "#6d2245", light: "#ffd27a", trim: "#f0a860" };
  return (
    <>
      <Layer depth={70}>
        <circle cx="800" cy="560" r="240" fill="#ffd98a" opacity="0.14" />
        <circle cx="800" cy="560" r="180" fill="#ffe0a0" opacity="0.24" />
        <circle cx="800" cy="560" r="126" fill="#fff0c4" />
      </Layer>
      <Layer depth={50}>
        <path d="M0 640V560C130 520 210 470 330 520C430 560 520 500 620 530C720 560 830 548 930 520C1060 484 1150 556 1260 520C1390 478 1500 530 1600 560V640Z" fill="#a43d55" opacity="0.75" />
        <path d="M0 650V600C160 560 300 590 440 572C600 552 720 590 860 580C1020 570 1180 552 1330 588C1440 612 1540 590 1600 600V650Z" fill="#8a2e50" />
      </Layer>
      <Layer depth={34}>
        <g transform="translate(800 640) scale(.8)">
          <Palace p={palette} />
        </g>
        {/* Lake, with the palace mirrored in it */}
        <rect y="640" width="1600" height="400" fill="#6b1f4b" />
        <g transform="translate(800 640) scale(.8 -.5)" opacity="0.34">
          <Palace p={palette} />
        </g>
        <path d="M690 640H910L1010 900H590Z" fill="#ffcf7a" opacity="0.16" />
        {Array.from({ length: 26 }, (_, i) => {
          const y = 652 + i * 6.5;
          const x = 800 + Math.sin(i * 2.4) * (70 + i * 13);
          return <path key={i} d={`M${x - 24 - i * 2} ${y}H${x + 24 + i * 2}`} stroke="#ffd08a" strokeWidth={1.4 + i * 0.06} strokeLinecap="round" opacity={0.55 - i * 0.012} />;
        })}
        {[[640, 716, 0.42], [716, 694, 0.3], [905, 704, 0.34], [966, 728, 0.46], [520, 735, 0.5], [1090, 722, 0.46], [400, 705, 0.36], [1230, 740, 0.5]].map(([x, y, s]) => (
          <Diya key={x} x={x} y={y} s={s} />
        ))}
      </Layer>
      <Lanterns items={[[640, 420, 34, 0], [985, 350, 42, -5], [430, 300, 46, -3], [1190, 430, 36, -8], [1340, 250, 52, -2], [255, 450, 34, -7]]} />
      <Layer depth={-26}>
        <path d="M0 790H1600V1000H0Z" fill="#35102f" />
        <path d="M0 790H1600V796H0Z" fill="#e58c55" opacity="0.7" />
        <path d="M0 826H1600V830H0ZM0 866H1600V871H0Z" fill="#e58c55" opacity="0.22" />
        {[610, 674, 926, 990, 530, 450, 1070, 1150, 370, 1230, 290, 1310].map((x) => (
          <Diya key={x} x={x} y={792} s={0.72} />
        ))}
      </Layer>
      <CoupleSprite outfit={OUTFITS.title} y={806} size={1.12} className="wd-walk" />
    </>
  );
}

/** Morning courtyard, marigold curtains, turmeric in the air. */
function HaldiScene() {
  return (
    <>
      <div className="wd-sunrays" aria-hidden="true" />
      <Layer depth={40}>
        <rect y="330" width="1600" height="600" fill="#f2b74a" />
        <path d="M0 330H1600V346H0Z" fill="#fff0c2" />
        {Array.from({ length: 9 }, (_, i) => 800 + (i - 4) * 196).map((x) => (
          <g key={x}>
            <path d={archPath(x, 760, 168, 360)} fill="#fff0c2" />
            <path d={archPath(x, 760, 146, 334)} fill={x === 800 ? "#fffbe9" : "#d98c1e"} />
            {x !== 800 && <path d={archPath(x, 760, 104, 250)} fill="#bd7210" opacity="0.6" />}
          </g>
        ))}
        {Array.from({ length: 80 }, (_, i) => (
          <circle key={i} cx={10 + i * 20} cy={348 + Math.abs(Math.sin((i * Math.PI) / 7)) * 26} r="10" fill={i % 3 ? "#f5a312" : "#e0720a"} stroke="#d07806" strokeWidth="2" strokeDasharray="4 2.5" />
        ))}
        <path d="M0 758H1600V1000H0Z" fill="#e59b26" />
        <path d="M800 758L420 1000M800 758L680 1000M800 758L920 1000M800 758L1180 1000M0 800H1600M0 858H1600" stroke="#fff0c2" strokeWidth="2" opacity="0.4" />
      </Layer>
      <div className="wd-powder" aria-hidden="true" />
      <CoupleSprite outfit={OUTFITS.haldi} y={806} size={1.35} />
      <Layer depth={-44}>
        {/* Brass urlis with flowers floating in them */}
        {[[640, 852, 1], [968, 862, 1.1], [330, 862, 1.3], [1290, 862, 1.3]].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M-58 -34C-52 8 52 8 58 -34Z" fill="#a8690f" />
            <path d="M-58 -34C-40 -8 -10 2 10 2C-20 -6 -34 -20 -38 -34Z" fill="#e8b347" />
            <ellipse cy="-34" rx="62" ry="13" fill="#e8b347" />
            <ellipse cy="-34" rx="53" ry="9" fill="#fbe08a" />
            {[-36, -18, 0, 18, 36].map((dx, i) => (
              <circle key={dx} cx={dx} cy={-38 - (i % 2) * 4} r="10" fill={i % 2 ? "#e0720a" : "#f5a312"} stroke="#c96a06" strokeWidth="2" strokeDasharray="4 2" />
            ))}
          </g>
        ))}
      </Layer>
      {[-1, 1].map((side) => (
        <Sprite key={side} x={800 + side * 440} y={640} w={600} h={660} depth={-60} className="wd-sway-top">
          <g transform={`scale(${side} 1)`}>
            {Array.from({ length: 11 }, (_, i) => (
              <MarigoldString key={i} x={-284 + i * 54} y={-660} count={[7, 15, 19, 22, 19, 24, 27, 22, 28, 24, 29][i]} />
            ))}
          </g>
        </Sprite>
      ))}
    </>
  );
}

function Umbrella({ a, b }: { a: string; b: string }) {
  return (
    <g>
      <path d="M0 -1400V-80" stroke="#fff3c9" strokeOpacity="0.35" strokeWidth="1.2" />
      <path d="M-70 -18C-64 -66 -24 -80 0 -84C24 -80 64 -66 70 -18Z" fill={a} />
      <path d="M-44 -18C-40 -60 -14 -78 0 -84C14 -78 40 -60 44 -18Z" fill={b} />
      <path d="M-15 -18C-14 -56 -5 -76 0 -84C5 -76 14 -56 15 -18Z" fill={a} />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <circle cx={-70 + i * 14} cy="-14" r="4.4" fill={i % 2 ? "#fff0c2" : "#f5a312"} />
          <path d={`M${-70 + i * 14} -10V-2`} stroke="#fff0c2" strokeWidth="1.6" />
        </g>
      ))}
    </g>
  );
}

/** Late-afternoon garden: a flower swing under Rajasthani umbrellas. */
function MehndiScene() {
  return (
    <>
      <Layer depth={44}>
        <circle cx="1000" cy="420" r="170" fill="#fff3b8" opacity="0.4" />
        <circle cx="1000" cy="420" r="90" fill="#fffbe0" opacity="0.8" />
        <path d="M0 700V520C90 440 190 500 270 470C350 400 470 440 540 500C620 470 700 520 780 505C880 440 980 500 1050 490C1140 420 1260 440 1330 500C1420 450 1530 470 1600 520V700Z" fill="#7fa653" />
        <path d="M0 740V600C130 540 230 600 350 570C470 540 560 600 690 590C840 560 960 600 1080 580C1210 540 1330 600 1460 580C1520 570 1560 590 1600 600V740Z" fill="#54803a" />
      </Layer>
      <Layer depth={14}>
        <path d="M0 720C400 690 1200 690 1600 720V1000H0Z" fill="#3f6a2e" />
        <path d="M0 780C500 750 1100 750 1600 780V1000H0Z" fill="#335a27" />
        {/* Swing frame, wrapped in flowers */}
        <path d="M628 800L664 372M972 800L936 372" stroke="#6b3a18" strokeWidth="14" strokeLinecap="round" />
        <path d="M640 372H960" stroke="#6b3a18" strokeWidth="16" strokeLinecap="round" />
        {Array.from({ length: 23 }, (_, i) => (
          <circle key={i} cx={640 + i * 14.5} cy={372 + Math.sin(i * 1.7) * 6} r={10 + (i % 3) * 2} fill={["#f5a312", "#ef6f9f", "#fff0c2"][i % 3]} />
        ))}
        {[-1, 1].map((side) =>
          Array.from({ length: 9 }, (_, i) => (
            <circle key={`${side}${i}`} cx={800 + side * (139 + i * 3.6)} cy={394 + i * 42} r={8 + (i % 2) * 3} fill={["#ef6f9f", "#f5a312", "#7fb04c"][i % 3]} />
          ))
        )}
      </Layer>
      <Sprite x={800} y={772} w={300} h={400} depth={0} className="wd-swing">
        <path d="M-92 -396V-70M92 -396V-70" stroke="#f3ddb0" strokeWidth="4" />
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i} fill={i % 2 ? "#f5a312" : "#ef6f9f"}>
            <circle cx="-92" cy={-388 + i * 22} r="7" />
            <circle cx="92" cy={-388 + i * 22} r="7" />
          </g>
        ))}
        {/* Skirt below the seat, then the pair, then the carved back */}
        <path d="M-84 -66C-94 -40 -96 -22 -88 -6C-66 2 -18 2 2 -6C4 -28 -2 -48 -8 -66Z" fill={OUTFITS.mehndi.skirt} />
        <path d="M-88 -12C-66 -4 -18 -4 2 -12" stroke={OUTFITS.mehndi.border} strokeWidth="4" fill="none" />
        <path d="M34 -66L32 -8M58 -66L60 -8" stroke={OUTFITS.mehndi.coatDark} strokeWidth="13" strokeLinecap="round" />
        <g transform="translate(0 34) scale(1.16)">
          <Couple o={OUTFITS.mehndi} seated />
        </g>
        <path d="M-104 -62V-112C-60 -132 60 -132 104 -112V-62Z" fill="#8a4a1e" />
        <path d="M-94 -70V-106C-54 -122 54 -122 94 -106V-70Z" fill="none" stroke="#f0c35c" strokeWidth="2.5" />
        {[-66, -33, 0, 33, 66].map((x) => (
          <path key={x} d={archPath(x, -72, 20, 34)} fill="#5e2f10" stroke="#f0c35c" strokeWidth="1.2" />
        ))}
        <path d="M-114 -62H114V-48H-114Z" fill="#a35c28" />
      </Sprite>
      {([[652, 352, 120, "#d81b60", "#f7b733", 0], [955, 322, 136, "#00897b", "#ffd54f", -2], [470, 400, 170, "#f4511e", "#fff0c2", -1], [1150, 420, 170, "#8e24aa", "#f7b733", -3], [270, 300, 200, "#00897b", "#ffd54f", -2.5], [1370, 290, 200, "#d81b60", "#fff0c2", -0.5]] as const).map(([x, y, size, a, b, d]) => (
        <Sprite key={x} x={x} y={y} w={size} h={size * 0.72} depth={-30} className="wd-sway-top" style={delay(d)}>
          <g transform={`scale(${size / 152})`}>
            <Umbrella a={a} b={b} />
          </g>
        </Sprite>
      ))}
      <Layer depth={-60}>
        {[[560, 1], [1040, -1], [300, 1], [1300, -1], [60, 1], [1540, -1]].map(([x, side]) => (
          <g key={x} transform={`translate(${x} 930) scale(${side} 1)`}>
            {[-64, -38, -10, 20].map((angle, i) => (
              <g key={angle} transform={`rotate(${angle})`}>
                <path d="M0 0C34 -50 30 -130 0 -190C-30 -130 -34 -50 0 0Z" fill={["#1f4520", "#2c5a28", "#234d22", "#1b3d1d"][i]} />
                <path d="M0 -6V-176" stroke="#7fa653" strokeWidth="2" opacity="0.5" />
              </g>
            ))}
          </g>
        ))}
      </Layer>
    </>
  );
}

const CROWD = Array.from({ length: 31 }, (_, i) => ({
  x: 40 + i * 51,
  tall: 92 + ((i * 37) % 34),
  arms: i % 3,
}));

/** Night stage: spotlights, fairy lights and a dancing crowd. */
function SangeetScene() {
  return (
    <>
      <Layer depth={46}>
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M${i * 114} -300V280C${i * 114 + 18} 480 ${i * 114 - 14} 620 ${i * 114 + 4} 760H${i * 114 + 78}C${i * 114 + 64} 620 ${i * 114 + 92} 480 ${i * 114 + 74} 280V-300Z`} fill={i % 2 ? "#6d1260" : "#570d52"} />
        ))}
        <circle cx="800" cy="560" r="206" fill="#f7a6d0" opacity="0.14" />
        <circle cx="800" cy="560" r="170" fill="none" stroke="#ffd27a" strokeWidth="5" />
        {Array.from({ length: 36 }, (_, i) => (
          <path key={i} d="M800 382C808 368 808 356 800 344C792 356 792 368 800 382Z" fill={i % 2 ? "#ffd27a" : "#ff7fb6"} transform={`rotate(${i * 10} 800 560)`} />
        ))}
        <circle cx="800" cy="560" r="150" fill="#ff8fc2" opacity="0.18" />
      </Layer>
      <div className="wd-beam" style={{ "--bx": "16%", "--bc": "255 214 120", "--tilt": "-24deg" } as CSSProperties} aria-hidden="true" />
      <div className="wd-beam" style={{ "--bx": "84%", "--bc": "120 226 255", "--tilt": "24deg", animationDelay: "-3s" } as CSSProperties} aria-hidden="true" />
      <Layer depth={20}>
        <StringLights x1={0} y1={290} x2={560} y2={318} sag={60} n={16} />
        <StringLights x1={560} y1={318} x2={1040} y2={318} sag={52} n={14} />
        <StringLights x1={1040} y1={318} x2={1600} y2={290} sag={60} n={16} />
        <ellipse cx="800" cy="766" rx="560" ry="34" fill="#ff9acb" opacity="0.55" />
        <path d="M240 766C240 800 1360 800 1360 766V850H240Z" fill="#3d0a3f" />
        <path d="M240 768C240 806 1360 806 1360 768" fill="none" stroke="#ffd27a" strokeWidth="5" />
        {/* Dhols */}
        {[[654, 756, -10], [952, 756, 10]].map(([x, y, tilt]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${tilt})`}>
            <path d="M-38 -54C-14 -66 14 -66 38 -54V-8C14 4 -14 4 -38 -8Z" fill="#a33b16" />
            <path d="M-36 -52L-18 -2L0 -60L18 -2L36 -52" stroke="#ffe7b3" strokeWidth="2.4" fill="none" />
            <ellipse cx="-39" cy="-31" rx="9" ry="24" fill="#fff0d0" stroke="#ffd27a" strokeWidth="4" />
            <ellipse cx="39" cy="-31" rx="9" ry="24" fill="#e7c792" stroke="#ffd27a" strokeWidth="4" />
          </g>
        ))}
      </Layer>
      <div className="wd-bounce" aria-hidden="true">
        <CoupleSprite outfit={OUTFITS.sangeet} y={776} size={1.3} depth={0} />
      </div>
      {[0, 1].map((row) => (
        <div key={row} className="wd-bounce wd-bounce-deep" style={delay(row * -0.35)} aria-hidden="true">
          <Layer depth={-40 - row * 22}>
            <g transform={`translate(${row * 26 - 10} ${row * 44})`} stroke={row ? "#16041d" : "#2b0832"} fill={row ? "#16041d" : "#2b0832"} strokeLinecap="round" strokeLinejoin="round">
              {CROWD.map(({ x, tall, arms }) => (
                <g key={x} transform={`translate(${x} 920)`}>
                  <path d={`M-25 60V${-tall + 42}C-25 ${-tall + 22} -14 ${-tall + 18} 0 ${-tall + 18}C14 ${-tall + 18} 25 ${-tall + 22} 25 ${-tall + 42}V60Z`} stroke="none" />
                  <circle cy={-tall} r="14" stroke="none" />
                  {arms !== 1 && <path d={`M-19 ${-tall + 32}L-33 ${-tall - 2}L-23 ${-tall - 34}`} fill="none" strokeWidth="9" />}
                  {arms !== 2 && <path d={`M19 ${-tall + 32}L34 ${-tall}L27 ${-tall - 36}`} fill="none" strokeWidth="9" />}
                </g>
              ))}
            </g>
          </Layer>
        </div>
      ))}
    </>
  );
}

/** Twilight mandap around the sacred fire. */
function WeddingScene() {
  return (
    <>
      <Layer depth={56}>
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={(i * 397) % 1600} cy={(i * 131) % 330} r={1 + (i % 3) * 0.6} fill="#fff3d6" opacity={0.35 + (i % 4) * 0.15} />
        ))}
        <g transform="translate(800 690) scale(.95)" opacity="0.75">
          <Palace p={{ wall: "#7b2744", shade: "#621b3b", light: "#f7b25e", trim: "#a3465a" }} />
        </g>
      </Layer>
      <Layer depth={18}>
        <path d="M0 690H1600V1000H0Z" fill="#4c1230" />
        <StringLights x1={0} y1={420} x2={610} y2={420} sag={60} n={18} />
        <StringLights x1={990} y1={420} x2={1600} y2={420} sag={60} n={18} />
        {/* Mandap */}
        <path d="M610 780V430H990V780Z" fill="#ffb84d" opacity="0.14" />
        <path d="M660 432V770M940 432V770" stroke="#b9772f" strokeWidth="12" />
        <path d="M588 430C640 380 720 372 800 318C880 372 960 380 1012 430Z" fill="#a3122e" />
        <path d="M800 318C880 372 960 380 1012 430H890C872 392 836 356 800 318Z" fill="#7d0b22" />
        <path d="M700 430C716 396 752 360 800 318C848 360 884 396 900 430" fill="none" stroke="#f6cf6a" strokeWidth="2.5" />
        <path d="M580 428H1020V446H580Z" fill="#f6cf6a" />
        <path d="M800 318V288" stroke="#f6cf6a" strokeWidth="5" />
        <circle cx="800" cy="300" r="7" fill="#f6cf6a" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${596 + i * 102} 446C${612 + i * 102} 500 ${682 + i * 102} 500 ${698 + i * 102} 446Z`} fill={i % 2 ? "#f3dca8" : "#d6274a"} />
        ))}
        {[604, 996].map((x) => (
          <g key={x}>
            <path d={`M${x - 11} 440H${x + 11}V796H${x - 11}Z`} fill="#e0aa4c" />
            <path d={`M${x + 3} 440H${x + 11}V796H${x + 3}Z`} fill="#a86f22" />
            <path d={`M${x - 18} 786H${x + 18}V800H${x - 18}Z`} fill="#f6cf6a" />
          </g>
        ))}
        <path d="M615 446C622 560 664 610 618 700V446ZM985 446C978 560 936 610 982 700V446Z" fill="#d6274a" />
        {[632, 660, 688, 912, 940, 968].map((x, i) => (
          <MarigoldString key={x} x={x} y={446} count={[9, 6, 4, 4, 6, 9][i]} r={8} />
        ))}
        <path d="M540 796H1060L1090 826H510Z" fill="#8c1a35" />
        <path d="M540 796H1060V802H540Z" fill="#f6cf6a" />
        <path d="M510 826H1090V846H510Z" fill="#66102a" />
      </Layer>
      <CoupleSprite outfit={OUTFITS.wedding} y={800} size={1.22} depth={0} />
      <Layer depth={-20}>
        <ellipse cx="800" cy="838" rx="180" ry="26" fill="#ffab3d" opacity="0.2" />
        <path d="M748 826H852L838 868H762Z" fill="#8f4a1c" />
        <path d="M740 816H860V830H740Z" fill="#c4742f" />
        {[430, 520, 1080, 1170, 340, 1260, 250, 1350, 625, 975].map((x) => (
          <Diya key={x} x={x} y={882} s={0.95} />
        ))}
      </Layer>
      <Sprite x={800} y={820} w={64} h={94} depth={-20} className="wd-flame">
        <Flame />
      </Sprite>
      <div className="wd-embers" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ "--ex": `${(i * 37) % 90 - 45}px`, animationDelay: `${i * -0.5}s` } as CSSProperties} />
        ))}
      </div>
    </>
  );
}

function Chandelier() {
  return (
    <g fill="none" stroke="#f3cf7e" strokeWidth="3">
      <path d="M0 -1400V-120" />
      <circle cy="-60" r="110" fill="#ffe2a0" opacity="0.12" stroke="none" />
      {[110, 70].map((r, t) => (
        <g key={r} transform={`translate(0 ${-50 - t * 46})`}>
          <path d={`M${-r} 0C${-r} 34 ${r} 34 ${r} 0M0 -40C${-r * 0.5} -34 ${-r} -24 ${-r} 0M0 -40C${r * 0.5} -34 ${r} -24 ${r} 0`} />
          {[-1, -0.5, 0, 0.5, 1].map((k) => (
            <g key={k} transform={`translate(${k * r} ${25 - Math.abs(k) * 25})`} stroke="none">
              <path d="M0 -24C6 -16 5 -10 0 -7C-5 -10 -6 -16 0 -24Z" fill="#fff3cf" />
              <path d="M0 4L5 14L0 27L-5 14Z" fill="#dff1ff" opacity="0.85" />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

/** Ballroom at midnight, fireworks beyond the windows. */
function ReceptionScene() {
  const wall = "M-200 -600H1800V800H-200Z";
  const windows = [-3, -2, -1, 0, 1, 2, 3].map((i) => ({ x: 800 + i * 226, wide: i === 0 }));
  return (
    <>
      <Layer depth={30}>
        {Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={(i * 211) % 1600} cy={250 + ((i * 97) % 330)} r={1 + (i % 3) * 0.6} fill="#fff" opacity={0.3 + (i % 4) * 0.15} />
        ))}
        <g transform="translate(800 760) scale(.5)">
          <Palace p={{ wall: "#26365f", shade: "#1d2a4d", light: "#ffd684", trim: "#51669c" }} />
        </g>
      </Layer>
      {([[800, 560, 250, "#ffd684", 0], [720, 500, 170, "#ff8fb5", -1.4], [890, 490, 180, "#8fdcff", -2.7], [1030, 560, 210, "#ffd684", -0.8], [570, 560, 210, "#8fdcff", -2.1], [1256, 540, 220, "#ff8fb5", -1.7], [345, 540, 220, "#ffd684", -3.1]] as const).map(([x, y, size, color, d]) => (
        <Sprite key={x} x={x} y={y} w={size} h={size} className="wd-firework" style={delay(d)}>
          <g transform={`scale(${size / 200})`}>
            <Firework color={color} />
          </g>
        </Sprite>
      ))}
      <Layer depth={30}>
        <path fillRule="evenodd" fill="#1c2549" d={`${wall}${windows.map((w) => archPath(w.x, 770, w.wide ? 260 : 156, w.wide ? 450 : 390)).join("")}`} />
        {windows.map((w) => (
          <g key={w.x} fill="none" stroke="#d9b36a">
            <path d={archPath(w.x, 770, w.wide ? 260 : 156, w.wide ? 450 : 390)} strokeWidth="6" />
            <path d={archPath(w.x, 770, w.wide ? 282 : 178, w.wide ? 478 : 416)} strokeWidth="1.6" />
          </g>
        ))}
        <path d="M0 768H1600V1000H0Z" fill="#0f1730" />
        <path d="M0 768H1600V774H0Z" fill="#d9b36a" />
        {/* Window light on the polished floor */}
        {windows.map((w) => (
          <path key={w.x} d={`M${w.x - (w.wide ? 124 : 72)} 776H${w.x + (w.wide ? 124 : 72)}L${w.x + (w.x - 800) * 0.2 + (w.wide ? 170 : 96)} 1000H${w.x + (w.x - 800) * 0.2 - (w.wide ? 170 : 96)}Z`} fill="#7d95d8" opacity="0.13" />
        ))}
        <ellipse cx="800" cy="826" rx="250" ry="34" fill="#ffdf9e" opacity="0.2" />
      </Layer>
      <Layer depth={-20}>
        <g transform="translate(800 822) scale(1.3 -.5)" opacity="0.22">
          <Couple o={OUTFITS.reception} />
        </g>
      </Layer>
      <CoupleSprite outfit={OUTFITS.reception} y={824} size={1.3} depth={-20} />
      {[[628, 420, 104], [972, 420, 104], [400, 380, 220], [1200, 380, 220], [130, 420, 280], [1470, 420, 280]].map(([x, y, w]) => (
        <Sprite key={x} x={x} y={y} w={w} h={w * 1.2} depth={-50} className="wd-sway-top">
          <g transform={`scale(${w / 260})`}>
            <Chandelier />
          </g>
        </Sprite>
      ))}
    </>
  );
}

/** Any other function: a courtyard of diyas around a rangoli. */
function OtherScene() {
  return (
    <>
      <Layer depth={44}>
        <g transform="translate(800 700)">
          <Palace p={{ wall: "#6f1d35", shade: "#561329", light: "#ffc766", trim: "#b5653f" }} />
        </g>
        <path d="M0 698H1600V1000H0Z" fill="#3a0c1c" />
      </Layer>
      <Lanterns items={[[650, 420, 40, 0], [965, 380, 46, -4], [400, 360, 50, -2], [1210, 400, 44, -6]]} />
      <Layer depth={-10}>
        <g transform="translate(800 826) scale(1 .28)" fill="none" strokeWidth="5">
          {[190, 140, 90].map((r, ring) =>
            Array.from({ length: 16 }, (_, i) => (
              <path key={`${r}${i}`} d={`M0 ${-r + 46}C-22 ${-r + 24} -18 ${-r + 4} 0 ${-r}C18 ${-r + 4} 22 ${-r + 24} 0 ${-r + 46}Z`} transform={`rotate(${i * 22.5})`} fill={["#e0567f", "#f5a312", "#fff0c2"][ring]} stroke="#fff0c2" strokeWidth="2" />
            ))
          )}
        </g>
      </Layer>
      <CoupleSprite outfit={OUTFITS.other} y={826} size={1.25} depth={-20} />
      <Layer depth={-44}>
        {Array.from({ length: 17 }, (_, i) => 48 + i * 94).map((x) => (
          <Diya key={x} x={x} y={894} s={1.15} />
        ))}
      </Layer>
    </>
  );
}

/** End credits: lanterns over the quiet lake. */
export function CreditsScene() {
  return (
    <>
      <Layer>
        {Array.from({ length: 70 }, (_, i) => (
          <circle key={i} cx={(i * 283) % 1600} cy={(i * 157) % 620} r={0.9 + (i % 3) * 0.6} fill="#fff3d6" opacity={0.3 + (i % 4) * 0.15} />
        ))}
        <g transform="translate(800 800) scale(.62)">
          <Palace p={{ wall: "#33183f", shade: "#281233", light: "#ffc766", trim: "#5c2f62" }} />
        </g>
        <path d="M0 798H1600V1000H0Z" fill="#180a22" />
        <g transform="translate(800 800) scale(.62 -.45)" opacity="0.3">
          <Palace p={{ wall: "#33183f", shade: "#281233", light: "#ffc766", trim: "#5c2f62" }} />
        </g>
      </Layer>
      <Lanterns items={[[628, 300, 34, 0], [1010, 330, 36, -4], [690, 640, 26, -7], [940, 560, 30, -2], [420, 420, 48, -5], [1200, 380, 52, -1], [230, 250, 40, -3], [1400, 560, 44, -6]]} />
    </>
  );
}

export function EventScene({ scene }: { scene: SceneKey }) {
  switch (scene) {
    case "haldi":
      return <HaldiScene />;
    case "mehndi":
      return <MehndiScene />;
    case "sangeet":
      return <SangeetScene />;
    case "wedding":
      return <WeddingScene />;
    case "reception":
      return <ReceptionScene />;
    default:
      return <OtherScene />;
  }
}
