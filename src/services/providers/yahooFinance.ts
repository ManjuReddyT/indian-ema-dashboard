import {
  PROVIDER_MAX_RETRIES,
  PROVIDER_RETRY_BASE_MS,
  PROVIDER_TIMEOUT_MS,
} from "@/config/constants";
import type { Candle } from "@/types";
import {
  type FetchCandlesParams,
  type MarketDataProvider,
  ProviderError,
  resampleCandles,
  withRetry,
} from "./base";

/**
 * Yahoo Finance chart API provider.
 * Uses the public chart endpoint — no API key required.
 *
 * Docs (unofficial): https://query1.finance.yahoo.com/v8/finance/chart/{symbol}
 */
export class YahooFinanceProvider implements MarketDataProvider {
  readonly name = "yahoo";

  private readonly baseUrl =
    process.env.YAHOO_FINANCE_BASE_URL ??
    "https://query1.finance.yahoo.com/v8/finance/chart";

  async fetchCandles({ index, timeframe }: FetchCandlesParams): Promise<Candle[]> {
    const symbol = encodeURIComponent(index.yahooSymbol);
    const interval = timeframe.yahooInterval ?? "1d";
    const range = timeframe.yahooRange ?? "1y";

    const url = `${this.baseUrl}/${symbol}?interval=${interval}&range=${range}&includePrePost=false&events=div%2Csplit`;

    const candles = await withRetry(() => this.requestCandles(url), {
      maxRetries: PROVIDER_MAX_RETRIES,
      baseDelayMs: PROVIDER_RETRY_BASE_MS,
      label: `yahoo:${index.id}:${timeframe.id}`,
    });

    // Resample 2m bars into true 3-minute candles when requested
    if (timeframe.id === "3m") {
      return resampleCandles(candles, 3 * 60 * 1000);
    }

    return candles;
  }

  async healthCheck() {
    const start = Date.now();
    try {
      const url = `${this.baseUrl}/%5ENSEI?interval=1d&range=5d`;
      await this.requestCandles(url);
      return { ok: true, latencyMs: Date.now() - start };
    } catch (err) {
      return {
        ok: false,
        latencyMs: Date.now() - start,
        message: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  private async requestCandles(url: string): Promise<Candle[]> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; IndianEMADashboard/1.0; +https://github.com)",
          Accept: "application/json",
        },
        // Avoid Next.js fetch data cache interfering with our own TTL cache
        cache: "no-store",
      });

      if (res.status === 429) {
        throw new ProviderError(
          "Yahoo Finance rate limit reached. Please try again shortly.",
          "RATE_LIMIT",
          this.name,
          429
        );
      }

      if (!res.ok) {
        throw new ProviderError(
          `Yahoo Finance returned HTTP ${res.status}`,
          "HTTP_ERROR",
          this.name,
          res.status
        );
      }

      const json = (await res.json()) as YahooChartResponse;
      return normalizeYahooResponse(json, this.name);
    } catch (err) {
      if (err instanceof ProviderError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new ProviderError(
          "Yahoo Finance request timed out",
          "TIMEOUT",
          this.name
        );
      }
      throw new ProviderError(
        err instanceof Error ? err.message : "Network error contacting Yahoo Finance",
        "NETWORK",
        this.name
      );
    } finally {
      clearTimeout(timer);
    }
  }
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: Array<number | null>;
          high?: Array<number | null>;
          low?: Array<number | null>;
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
      meta?: { symbol?: string; regularMarketPrice?: number };
    }>;
    error?: { code?: string; description?: string } | null;
  };
}

function normalizeYahooResponse(
  json: YahooChartResponse,
  provider: string
): Candle[] {
  const result = json.chart?.result?.[0];
  if (!result) {
    const desc = json.chart?.error?.description ?? "No chart data returned";
    throw new ProviderError(desc, "NO_DATA", provider);
  }

  const timestamps = result.timestamp ?? [];
  const quote = result.indicators?.quote?.[0];
  if (!timestamps.length || !quote) {
    throw new ProviderError(
      "Empty candle series from Yahoo Finance",
      "NO_DATA",
      provider
    );
  }

  const candles: Candle[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const open = quote.open?.[i];
    const high = quote.high?.[i];
    const low = quote.low?.[i];
    const close = quote.close?.[i];
    const volume = quote.volume?.[i] ?? 0;

    // Skip incomplete / null bars
    if (
      open == null ||
      high == null ||
      low == null ||
      close == null ||
      !Number.isFinite(open) ||
      !Number.isFinite(high) ||
      !Number.isFinite(low) ||
      !Number.isFinite(close)
    ) {
      continue;
    }

    candles.push({
      timestamp: timestamps[i] * 1000, // Yahoo uses seconds
      open,
      high,
      low,
      close,
      volume: typeof volume === "number" && Number.isFinite(volume) ? volume : 0,
    });
  }

  if (!candles.length) {
    throw new ProviderError(
      "All bars were null/invalid for this symbol/timeframe",
      "NO_DATA",
      provider
    );
  }

  return candles.sort((a, b) => a.timestamp - b.timestamp);
}
