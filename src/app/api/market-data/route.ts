import { NextRequest, NextResponse } from "next/server";
import { isValidIndexId } from "@/config/indices";
import { isValidTimeframeId } from "@/config/timeframes";
import { marketDataService } from "@/services/marketDataService";
import { ProviderError } from "@/services/providers";
import type { IndexId, TimeframeId } from "@/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/market-data
 *
 * Query params:
 *   index     – IndexId (required)
 *   timeframe – TimeframeId (optional; omit for multi-timeframe table)
 *   refresh   – "1" to bypass cache
 *   mode      – "snapshot" | "table" (default: table when no timeframe)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const indexParam = searchParams.get("index");
  const timeframeParam = searchParams.get("timeframe");
  const refresh = searchParams.get("refresh") === "1";
  const mode = searchParams.get("mode");

  if (!indexParam || !isValidIndexId(indexParam)) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid or missing index parameter",
        code: "BAD_REQUEST",
      },
      { status: 400 }
    );
  }

  const indexId = indexParam as IndexId;

  try {
    // Multi-timeframe table
    if (mode === "table" || !timeframeParam) {
      const data = await marketDataService.getMultiTimeframeTable(
        indexId,
        refresh
      );
      return NextResponse.json(data, {
        headers: cacheHeaders(),
      });
    }

    if (!isValidTimeframeId(timeframeParam)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid timeframe parameter",
          code: "BAD_REQUEST",
        },
        { status: 400 }
      );
    }

    const snapshot = await marketDataService.getSnapshot({
      indexId,
      timeframe: timeframeParam as TimeframeId,
      forceRefresh: refresh,
    });

    return NextResponse.json(
      { success: true, data: snapshot },
      { headers: cacheHeaders() }
    );
  } catch (err) {
    console.error("[api/market-data]", err);

    if (err instanceof ProviderError) {
      const status =
        err.code === "RATE_LIMIT"
          ? 429
          : err.code === "BAD_REQUEST"
            ? 400
            : err.code === "NO_DATA"
              ? 404
              : 502;

      return NextResponse.json(
        {
          success: false,
          error: err.message,
          code: err.code,
          provider: err.provider,
        },
        { status }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "Unexpected error fetching market data",
        code: "INTERNAL",
      },
      { status: 500 }
    );
  }
}

function cacheHeaders(): HeadersInit {
  return {
    "Cache-Control": "public, s-maxage=60, stale-while-revalidate=240",
  };
}
