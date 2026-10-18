// Next.js instrumentation hook: starts Langfuse tracing for the front desk when
// its keys are set. The NEXT_RUNTIME check must wrap the import (not return
// early) so the bundler drops the Node-only OpenTelemetry SDK from other builds.

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initTracing } = await import("./lib/desk/observability/langfuse");
    initTracing();
  }
}
