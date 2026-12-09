// Nimantran unit tests (pure functions; no database or network):
//   npx vitest run --config vitest.wedding.config.mts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname),
      // Next.js resolves "server-only" itself; outside Next it throws on import.
      "server-only": path.resolve(import.meta.dirname, "node_modules/server-only/empty.js"),
    },
  },
  test: { include: ["lib/wedding/**/*.test.ts"], environment: "node" },
});
