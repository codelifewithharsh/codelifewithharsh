import { Cormorant_Garamond, Great_Vibes, Noto_Sans_Gurmukhi, Poppins, Tiro_Devanagari_Hindi } from "next/font/google";

const heading = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--wd-font-heading", display: "swap" });
/** Couple names only. */
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--wd-font-script", display: "swap" });
const body = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--wd-font-body", display: "swap" });
const devanagari = Tiro_Devanagari_Hindi({ subsets: ["devanagari"], weight: "400", variable: "--wd-font-devanagari", display: "swap", preload: false });
const gurmukhi = Noto_Sans_Gurmukhi({ subsets: ["gurmukhi"], variable: "--wd-font-gurmukhi", display: "swap", preload: false });

export const weddingFonts = [heading, script, body, devanagari, gurmukhi].map((f) => f.variable).join(" ");
