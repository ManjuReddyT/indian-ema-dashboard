import type { TimeframeConfig, TimeframeId } from "@/types";

/**
 * Supported analysis timeframes.
 * Yahoo Finance does not offer a native 3m interval; we request 2m and
 * resample to 3-minute candles when needed.
 */
export const TIMEFRAMES: TimeframeConfig[] = [
  {
    id: "prev_day",
    label: "Previous Trading Day",
    yahooInterval: "1d",
    yahooRange: "3mo",
    minBars: 250,
    isIntraday: false,
  },
  {
    id: "3m",
    label: "3 Minutes",
    yahooInterval: "2m",
    yahooRange: "5d",
    minBars: 250,
    isIntraday: true,
  },
  {
    id: "5m",
    label: "5 Minutes",
    yahooInterval: "5m",
    yahooRange: "10d",
    minBars: 250,
    isIntraday: true,
  },
  {
    id: "15m",
    label: "15 Minutes",
    yahooInterval: "15m",
    yahooRange: "30d",
    minBars: 250,
    isIntraday: true,
  },
  {
    id: "1h",
    label: "1 Hour",
    yahooInterval: "60m",
    yahooRange: "3mo",
    minBars: 250,
    isIntraday: true,
  },
  {
    id: "1d",
    label: "1 Day",
    yahooInterval: "1d",
    yahooRange: "2y",
    minBars: 250,
    isIntraday: false,
  },
];

export const DEFAULT_TIMEFRAME_ID: TimeframeId = "1d";

/** All timeframes shown in the multi-timeframe table view */
export const TABLE_TIMEFRAMES: TimeframeId[] = [
  "prev_day",
  "3m",
  "5m",
  "15m",
  "1h",
  "1d",
];

export function getTimeframeById(id: TimeframeId): TimeframeConfig | undefined {
  return TIMEFRAMES.find((t) => t.id === id);
}

export function isValidTimeframeId(id: string): id is TimeframeId {
  return TIMEFRAMES.some((t) => t.id === id);
}
