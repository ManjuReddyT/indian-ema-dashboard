import { getIndexById } from "@/config/indices";
import { getTimeframeById, TABLE_TIMEFRAMES } from "@/config/timeframes";
import { CACHE_TTL_MS } from "@/config/constants";
import type {
  Candle,
  IndexId,
  MarketSnapshot,
  MultiTimeframeResponse,
  TableRow,
  TimeframeId,
} from "@/types";
import { calculateAllEmas } from "./emaCalculator";
import { cacheKey, marketDataCache } from "./cache";
import { getMarketDataProvider, ProviderError } from "./providers";
import { determineTrend } from "@/utils/trend";
import {
  getLatestCompletedCandle,
  sessionDateFromCandle,
} from "@/utils/tradingSession";

export interface GetSnapshotOptions {
  indexId: IndexId;
  timeframe: TimeframeId;
  forceRefresh?: boolean;
}

/**
 * Market Data Service — single entry point for the app.
 * Responsibilities: download candles, normalize, cache, compute EMAs.
 */
export class MarketDataService {
  private provider = getMarketDataProvider();

  async getSnapshot(options: GetSnapshotOptions): Promise<MarketSnapshot> {
    const { indexId, timeframe, forceRefresh } = options;
    const index = getIndexById(indexId);
    const tf = getTimeframeById(timeframe);

    if (!index) {
      throw new ProviderError(`Unknown index: ${indexId}`, "BAD_REQUEST", "service");
    }
    if (!tf) {
      throw new ProviderError(
        `Unknown timeframe: ${timeframe}`,
        "BAD_REQUEST",
        "service"
      );
    }

    const key = cacheKey(["snap", this.provider.name, indexId, timeframe]);
    if (!forceRefresh) {
      const cached = marketDataCache.get<MarketSnapshot>(key);
      if (cached) {
        return { ...cached, isStale: false };
      }
    }

    const candles = await this.provider.fetchCandles({ index, timeframe: tf });
    const snapshot = this.buildSnapshot(indexId, index.name, timeframe, tf.label, candles);

    marketDataCache.set(key, snapshot, CACHE_TTL_MS);
    return snapshot;
  }

  /**
   * Build multi-timeframe table rows for one index.
   * Fetches timeframes in parallel; partial failures become error rows skipped.
   */
  async getMultiTimeframeTable(
    indexId: IndexId,
    forceRefresh = false
  ): Promise<MultiTimeframeResponse> {
    const index = getIndexById(indexId);
    if (!index) {
      throw new ProviderError(`Unknown index: ${indexId}`, "BAD_REQUEST", "service");
    }

    const results = await Promise.allSettled(
      TABLE_TIMEFRAMES.map((tf) =>
        this.getSnapshot({ indexId, timeframe: tf, forceRefresh })
      )
    );

    const rows: TableRow[] = [];
    let lastUpdated = new Date().toISOString();

    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const timeframe = TABLE_TIMEFRAMES[i];
      const tfConfig = getTimeframeById(timeframe)!;

      if (result.status === "fulfilled") {
        const s = result.value;
        rows.push({
          timeframe: s.timeframe,
          timeframeLabel: s.timeframeLabel,
          lastPrice: s.lastPrice,
          ema7: s.emas.ema7,
          ema20: s.emas.ema20,
          ema50: s.emas.ema50,
          ema200: s.emas.ema200,
          trend: s.trend,
          sessionDate: s.sessionDate,
          lastUpdated: s.lastUpdated,
        });
        lastUpdated = s.lastUpdated;
      } else {
        // Keep row structure with null EMAs so the UI can show partial data
        console.error(
          `[marketData] Failed ${indexId}/${timeframe}:`,
          result.reason
        );
        rows.push({
          timeframe,
          timeframeLabel: tfConfig.label,
          lastPrice: NaN,
          ema7: null,
          ema20: null,
          ema50: null,
          ema200: null,
          trend: "Neutral",
          sessionDate: "—",
          lastUpdated: new Date().toISOString(),
        });
      }
    }

    return {
      success: true,
      indexId,
      indexName: index.name,
      rows,
      lastUpdated,
      provider: this.provider.name,
    };
  }

  private buildSnapshot(
    indexId: IndexId,
    indexName: string,
    timeframe: TimeframeId,
    timeframeLabel: string,
    candles: Candle[]
  ): MarketSnapshot {
    const excludeToday = timeframe === "prev_day";
    const lastCandle = getLatestCompletedCandle(candles, { excludeToday });

    if (!lastCandle) {
      throw new ProviderError(
        "No completed candles available for this session",
        "NO_DATA",
        this.provider.name
      );
    }

    // For prev_day, trim series to end at the previous session candle
    let seriesCandles = candles;
    if (excludeToday) {
      const idx = candles.findIndex((c) => c.timestamp === lastCandle.timestamp);
      if (idx >= 0) seriesCandles = candles.slice(0, idx + 1);
    }

    const { series, values } = calculateAllEmas(seriesCandles);
    const lastPrice = lastCandle.close;
    const trend = determineTrend(lastPrice, values);

    return {
      indexId,
      indexName,
      timeframe,
      timeframeLabel,
      lastPrice,
      lastCandle,
      emas: values,
      trend,
      candles: seriesCandles,
      emaSeries: series,
      sessionDate: sessionDateFromCandle(lastCandle),
      lastUpdated: new Date().toISOString(),
      provider: this.provider.name,
      isStale: false,
    };
  }
}

/** Singleton used by API routes */
export const marketDataService = new MarketDataService();
