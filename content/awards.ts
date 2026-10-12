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
    forWhat: "Building an AI-powered app review analyzer (self-initiated innovation)",
    certificateUrl: "https://drive.google.com/file/d/173mZb0Rp85Q-aeP2YevkrCjv_3TInuf_/view",
  },
  {
    title: "Mountain Mover",
    forWhat: "Driving MyCards project impact at 10M+ user scale",
    certificateUrl: "https://drive.google.com/file/d/1j9UdXgdAXRF8aYUbNnOBLX4twviA8pX_/view",
  },
  {
    title: "The Shining Star",
    forWhat: "Delivering with quality and rapid adaptation to requirements",
    count: 2,
    certificateUrl: "https://drive.google.com/file/d/1Vn5MbTcVSZw2xTfQITiMaTRX_yWvgAP-/view",
  },
  {
    title: "The Ultimate Team",
    forWhat: "Shared with the team for exceptional delivery, driven by open knowledge-sharing across the squad",
    certificateUrl: "https://drive.google.com/file/d/13zifUQZXPW01R_taWImHi7R3TOb3qXh_/view",
  },
  {
    title: "Spot Team Award",
    forWhat: "Cross-functional collaboration with product managers, designers and QA",
    certificateUrl: "https://drive.google.com/file/d/16Naz6xwqBo3aAMckmkqHGGk63Cmisw6b/view",
  },
];
