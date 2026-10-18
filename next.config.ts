import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  // Front desk tracing: Node-only OpenTelemetry packages, loaded at runtime.
  serverExternalPackages: ["@opentelemetry/sdk-node", "@langfuse/otel", "@grpc/grpc-js"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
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
