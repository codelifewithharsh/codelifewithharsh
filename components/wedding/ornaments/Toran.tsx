// Marigold and mango-leaf garland. Tiles sideways, so it fits any width.

import { useId } from "react";

const TILE = 120;

function Marigold({ x, y, r, deep = false }: { x: number; y: number; r: number; deep?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cy={-r * 0.68} r={r * 0.36} fill={deep ? "#e07b0a" : "var(--wd-marigold)"} transform={`rotate(${i * 36})`} />
      ))}
      <circle r={r * 0.66} fill={deep ? "#ee960f" : "#f9bb3a"} />
      <circle r={r * 0.3} fill={deep ? "#c96506" : "#e58e06"} />
    </g>
  );
}

function Leaf({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M0 0C9 8 8 24 0 37C-8 24 -9 8 0 0Z" fill="var(--wd-leaf)" />
      <path d="M0 4V32" stroke="#e4ecc9" strokeOpacity="0.55" strokeWidth="0.9" />
    </g>
  );
}

export default function Toran({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg className={`wd-ornament ${className}`} width="100%" height="84" aria-hidden="true">
      <defs>
        <pattern id={id} width={TILE} height="84" patternUnits="userSpaceOnUse">
          <rect width={TILE} height="5" fill="var(--wd-maroon)" />
          <rect y="5" width={TILE} height="1.5" fill="var(--wd-gold)" />
          {[30, 60, 90].map((x) => (
            <Leaf key={x} x={x} y={x === 60 ? 33 : 26} angle={(60 - x) / 3} />
          ))}
          {/* Swag between two hanging strings */}
          {[
            [15, 14],
            [29, 23],
            [44, 29],
            [60, 31],
            [76, 29],
            [91, 23],
            [105, 14],
          ].map(([x, y], i) => (
            <Marigold key={x} x={x} y={y} r={8} deep={i % 2 === 1} />
          ))}
          {/* Hanging string, half on each edge of the tile */}
          {[0, TILE].map((x) => (
            <g key={x}>
              <Leaf x={x} y={45} />
              <Marigold x={x} y={12} r={9} deep />
              <Marigold x={x} y={27} r={8} />
              <Marigold x={x} y={41} r={7} deep />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="84" fill={`url(#${id})`} />
    </svg>
  );
}
