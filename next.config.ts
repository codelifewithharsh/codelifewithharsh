import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  poweredByHeader: false,
  // Front desk tracing: Node-only OpenTelemetry packages, loaded at runtime.
  serverExternalPackages: ["@opentelemetry/sdk-node", "@langfuse/otel", "@grpc/grpc-js"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      { source: "/:path*", headers: base },
      // Everything except the chat iframe, whose allowed parents are set per
      // business in middleware.ts (CSP frame-ancestors).
      { source: "/((?!desk/embed).*)", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/academy/basics", destination: "/academy#ai-basics-professionals", statusCode: 301 },
      { source: "/academy/students", destination: "/academy#ai-basics-graduates", statusCode: 301 },
      { source: "/academy/kids", destination: "/academy#ai-unlocked", statusCode: 301 },
    ];
  },
};

export default nextConfig;
