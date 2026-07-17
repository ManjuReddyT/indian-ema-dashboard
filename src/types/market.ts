/** Unified OHLC candle used across all providers */
export interface Candle {
  /** Unix timestamp in milliseconds (UTC) */
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type IndexId =
  | "NIFTY50"
  | "BANKNIFTY"
  | "FINNIFTY"
  | "NIFTYNEXT50"
  | "NIFTYMIDCAP100"
  | "NIFTYMIDCAP50"
  | "NIFTYSMALLCAP100"
  | "SENSEX"
  | "BANKEX";

export type TimeframeId =
  | "prev_day"
  | "3m"
  | "5m"
  | "15m"
  | "1h"
  | "1d";

export type Trend = "Bullish" | "Bearish" | "Neutral";

export type ViewMode = "table" | "graph";

export type ThemeMode = "dark" | "light";

export interface IndexConfig {
  id: IndexId;
  name: string;
  shortName: string;
  exchange: "NSE" | "BSE";
  /** Yahoo Finance symbol (default provider) */
  yahooSymbol: string;
  /** Optional alternate symbols for future providers */
  nseSymbol?: string;
  upstoxSymbol?: string;
}

export interface TimeframeConfig {
  id: TimeframeId;
  label: string;
  /** Yahoo interval string when applicable */
  yahooInterval?: string;
  /** How far back to request data */
  yahooRange?: string;
  /** Number of bars needed for EMA-200 + buffer */
  minBars: number;
  isIntraday: boolean;
}

export interface EmaValues {
  ema7: number | null;
  ema20: number | null;
  ema50: number | null;
  ema200: number | null;
}

export interface EmaSeries {
  ema7: (number | null)[];
  ema20: (number | null)[];
  ema50: (number | null)[];
  ema200: (number | null)[];
}

export interface MarketSnapshot {
  indexId: IndexId;
  indexName: string;
  timeframe: TimeframeId;
  timeframeLabel: string;
  lastPrice: number;
  lastCandle: Candle;
  emas: EmaValues;
  trend: Trend;
  candles: Candle[];
  emaSeries: EmaSeries;
  sessionDate: string;
  lastUpdated: string;
  provider: string;
  isStale: boolean;
}

export interface TableRow {
  timeframe: TimeframeId;
  timeframeLabel: string;
  lastPrice: number;
  ema7: number | null;
  ema20: number | null;
  ema50: number | null;
  ema200: number | null;
  trend: Trend;
  sessionDate: string;
  lastUpdated: string;
}

export interface MarketDataRequest {
  indexId: IndexId;
  timeframe: TimeframeId;
  /** Bypass cache when true */
  forceRefresh?: boolean;
}

export interface MarketDataResponse {
  success: true;
  data: MarketSnapshot;
}

export interface MarketDataError {
  success: false;
  error: string;
  code?: string;
}

export type MarketApiResponse = MarketDataResponse | MarketDataError;

export interface MultiTimeframeResponse {
  success: true;
  indexId: IndexId;
  indexName: string;
  rows: TableRow[];
  lastUpdated: string;
  provider: string;
}

export interface ProviderHealth {
  name: string;
  available: boolean;
  latencyMs?: number;
  message?: string;
}

export type EmaPeriod = 7 | 20 | 50 | 200;

export interface ChartEmaVisibility {
  ema7: boolean;
  ema20: boolean;
  ema50: boolean;
  ema200: boolean;
}
