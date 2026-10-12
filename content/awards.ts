export type Award = {
  title: string;
  forWhat: string | null;
  count?: number;
  certificateUrl: string | null;
};

export const awardsHeading = "6 awards at Zeta";

export const awards: Award[] = [
  {
    title: "Spot Award",
    forWhat: "AI-powered App Review Analyzer",
    certificateUrl: "https://drive.google.com/file/d/173mZb0Rp85Q-aeP2YevkrCjv_3TInuf_/view",
  },
  {
    title: "Mountain Mover",
    forWhat: "MyCards at 10M+ scale",
    certificateUrl: "https://drive.google.com/file/d/1j9UdXgdAXRF8aYUbNnOBLX4twviA8pX_/view",
  },
  {
    title: "The Shining Star",
    forWhat: null,
    count: 2,
    certificateUrl: "https://drive.google.com/file/d/1Vn5MbTcVSZw2xTfQITiMaTRX_yWvgAP-/view",
  },
  {
    title: "The Ultimate Team",
    forWhat: null,
    certificateUrl: "https://drive.google.com/file/d/13zifUQZXPW01R_taWImHi7R3TOb3qXh_/view",
  },
  {
    title: "Spot Team Award",
    forWhat: null,
    certificateUrl: null,
  },
];
