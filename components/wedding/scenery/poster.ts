// The title scene redrawn as a plain SVG string for the link preview image,
// because react-dom/server can't be imported in a route to render scenes.tsx.

import { archPath } from "./parts";

const COUPLE = `<g transform="translate(265 592)">
<path d="M-48 -112C-56 -76 -80 -34 -92 -3C-64 5 0 5 24 -3C12 -34 -12 -76 -20 -112Z" fill="#b3163a"/>
<path d="M-88 -13C-62 -5 -6 -5 20 -13" stroke="#f0c35c" stroke-width="5" fill="none"/>
<path d="M-34 -192C-47 -192 -49 -178 -48 -167C-56 -158 -57 -140 -59 -118C-62 -88 -70 -62 -76 -38C-58 -30 -28 -30 -10 -37C-12 -70 -11 -92 -12 -118C-13 -140 -13 -158 -20 -167C-19 -178 -21 -192 -34 -192Z" fill="#d42a4e" stroke="#f0c35c" stroke-width="2"/>
<path d="M-18 -140L0 -101L12 -140" stroke="#8d5638" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M24 -62L26 -2M48 -62L46 -2" stroke="#cfae7f" stroke-width="11"/>
<circle cx="36" cy="-188" r="12" fill="#8d5638"/>
<path d="M28 -172C16 -169 11 -162 11 -150L15 -112L10 -50C26 -45 46 -45 62 -50L57 -112L61 -150C61 -162 56 -169 44 -172Z" fill="#f3e2c0"/>
<path d="M58 -154C67 -134 68 -116 63 -98" stroke="#cfae7f" stroke-width="11" fill="none" stroke-linecap="round"/>
<path d="M33 -192C26 -170 28 -150 21 -126L34 -124C38 -148 39 -170 41 -192Z" fill="#c2185b"/>
<path d="M20 -191C16 -212 30 -219 39 -217C52 -216 56 -204 52 -191C44 -184 28 -184 20 -191Z" fill="#c2185b"/>
</g>`;

function tower(x: number, w: number, h: number): string {
  const base = 470;
  const top = base - h;
  const d = w * 0.5;
  return (
    `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}" fill="#8e3350"/>` +
    `<rect x="${x - w / 2 - 5}" y="${top - 5}" width="${w + 10}" height="6" fill="#f0a860"/>` +
    `<path d="M${x - d} ${top - 5}C${x - d * 1.28} ${top - d * 0.8} ${x - d * 0.68} ${top - d * 1.25} ${x} ${top - d * 1.8}C${x + d * 0.68} ${top - d * 1.25} ${x + d * 1.28} ${top - d * 0.8} ${x + d} ${top - 5}Z" fill="#7b2a4b"/>` +
    `<path d="M${x} ${top - d * 1.75}v-16" stroke="#f0a860" stroke-width="3"/>` +
    `<path d="${archPath(x, base - h * 0.45, w * 0.36, h * 0.36)}" fill="#ffd27a"/>`
  );
}

/** `couple: false` when a photo takes their place. */
export function posterSvg({ couple }: { couple: boolean }): string {
  const wings = [20, 64, 108, 152, 378, 422, 466, 510].map((x) => `<path d="${archPath(x, 452, 20, 44)}" fill="#ffd27a"/>`).join("");
  const lanterns = [[96, 120, 1], [470, 90, 1.2], [420, 210, 0.7], [60, 260, 0.7]]
    .map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-15 -20C-15 -32 15 -32 15 -20L11 14H-11Z" fill="#f9a03f"/><path d="M-7 -25C-7 -30 7 -30 7 -25L5 14H-5Z" fill="#ffd98a"/></g>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#210a2b"/><stop offset=".4" stop-color="#6a1c48"/><stop offset=".75" stop-color="#d9603f"/><stop offset="1" stop-color="#ffb45e"/></linearGradient>
<linearGradient id="shade"><stop offset=".3" stop-color="#2a0b2f" stop-opacity="0"/><stop offset=".58" stop-color="#2a0b2f" stop-opacity=".94"/></linearGradient></defs>
<rect width="1200" height="472" fill="url(#sky)"/>
<circle cx="265" cy="380" r="150" fill="#ffe3a8"/>
<rect y="396" width="1200" height="76" fill="#6d2245"/>${wings}
${tower(120, 46, 130)}${tower(410, 46, 130)}${tower(190, 40, 170)}${tower(340, 40, 170)}
<rect x="200" y="300" width="130" height="170" fill="#8e3350"/><rect x="194" y="295" width="142" height="7" fill="#f0a860"/>
<path d="M217 295C206 262 240 242 265 214C290 242 324 262 313 295Z" fill="#7b2a4b"/><path d="M265 216v-24" stroke="#f0a860" stroke-width="4"/>
<path d="${archPath(265, 470, 72, 118)}" fill="#ffd27a"/>
<rect y="470" width="1200" height="160" fill="#4f173f"/>
<path d="M235 470H295L350 630H180Z" fill="#8a4552"/>
<rect y="574" width="1200" height="56" fill="#35102f"/><rect y="574" width="1200" height="4" fill="#e58c55"/>
${couple ? COUPLE : ""}${lanterns}<rect width="1200" height="630" fill="url(#shade)"/></svg>`;
}
