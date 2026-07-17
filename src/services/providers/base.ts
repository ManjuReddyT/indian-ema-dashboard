import type { Candle, IndexConfig, TimeframeConfig, TimeframeId } from "@/types";

export interface FetchCandlesParams {
  index: IndexConfig;
  timeframe: TimeframeConfig;
}

export interface MarketDataProvider {
  /** Unique provider id e.g. "yahoo" | "nse" | "upstox" */
  readonly name: string;

  /**
   * Fetch normalized OHLC candles for an index + timeframe.
   * Implementations must never return mock data.
   */
  fetchCandles(params: FetchCandlesParams): Promise<Candle[]>;

  /** Optional health probe */
  healthCheck?(): Promise<{ ok: boolean; latencyMs: number; message?: string }>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly provider: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries: number;
    baseDelayMs: number;
    label: string;
  }
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const isLast = attempt === options.maxRetries;
      const retryable = isRetryableError(err);
      if (isLast || !retryable) break;
      const delay = options.baseDelayMs * Math.pow(2, attempt);
      await sleep(delay);
    }
  }
  throw lastError;
}

function isRetryableError(err: unknown): boolean {
  if (err instanceof ProviderError) {
    if (err.status === 429) return true;
    if (err.status && err.status >= 500) return true;
    if (err.code === "TIMEOUT" || err.code === "NETWORK") return true;
  }
  if (err instanceof TypeError) return true; // fetch network failures
  return false;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Resample candles into fixed-size buckets (e.g. 2m → 3m).
 */
export function resampleCandles(
  candles: Candle[],
  bucketMs: number
): Candle[] {
  if (!candles.length || bucketMs <= 0) return candles;

  const sorted = [...candles].sort((a, b) => a.timestamp - b.timestamp);
  const buckets = new Map<number, Candle[]>();

  for (const c of sorted) {
    const key = Math.floor(c.timestamp / bucketMs) * bucketMs;
    const list = buckets.get(key) ?? [];
    list.push(c);
    buckets.set(key, list);
  }

  const result: Candle[] = [];
  for (const [ts, group] of [...buckets.entries()].sort((a, b) => a[0] - b[0])) {
    const open = group[0].open;
    const close = group[group.length - 1].close;
    const high = Math.max(...group.map((g) => g.high));
    const low = Math.min(...group.map((g) => g.low));
    const volume = group.reduce((s, g) => s + (g.volume || 0), 0);
    result.push({ timestamp: ts, open, high, low, close, volume });
  }
  return result;
}

export function timeframeBucketMs(id: TimeframeId): number | null {
  switch (id) {
    case "3m":
      return 3 * 60 * 1000;
    case "5m":
      return 5 * 60 * 1000;
    case "15m":
      return 15 * 60 * 1000;
    case "1h":
      return 60 * 60 * 1000;
    case "1d":
    case "prev_day":
      return 24 * 60 * 60 * 1000;
    default:
      return null;
  }
}
