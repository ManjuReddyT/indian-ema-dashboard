import { NextResponse } from "next/server";
import { getMarketDataProvider } from "@/services/providers";

export const dynamic = "force-dynamic";

export async function GET() {
  const provider = getMarketDataProvider();
  const health = provider.healthCheck
    ? await provider.healthCheck()
    : { ok: true, latencyMs: 0, message: "No health check implemented" };

  return NextResponse.json({
    status: health.ok ? "ok" : "degraded",
    provider: provider.name,
    ...health,
    timestamp: new Date().toISOString(),
  });
}
