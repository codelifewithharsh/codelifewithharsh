import { Archivo } from "next/font/google";

// The public site's only typeface. The width axis sets headings slightly wide
// (see .display in globals.css), so no second family has to download.
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});
