import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  async redirects() {
    return [
      { source: "/academy/basics", destination: "/academy#ai-basics-professionals", permanent: true },
      { source: "/academy/students", destination: "/academy#ai-basics-graduates", permanent: true },
      { source: "/academy/kids", destination: "/academy#ai-unlocked", permanent: true },
    ];
  },
};

export default nextConfig;
