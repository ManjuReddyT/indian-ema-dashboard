import type { Candle } from "./market";

/**
 * Indicator engine contract.
 * New indicators (SMA, RSI, MACD, etc.) implement this interface.
 */
export interface IndicatorResult {
  id: string;
  name: string;
  /** Latest computed values keyed by series name */
  values: Record<string, number | null>;
  /** Full series aligned to candle index (null where not yet available) */
  series: Record<string, (number | null)[]>;
}

export interface Indicator {
  id: string;
  name: string;
  description?: string;
  /** Minimum candles required to produce a value */
  minPeriods: number;
  calculate(candles: Candle[]): IndicatorResult;
}

export type FutureIndicatorId =
  | "sma"
  | "rsi"
  | "macd"
  | "vwap"
  | "supertrend"
  | "bollinger"
  | "atr"
  | "adx"
  | "ichimoku"
  | "pivot";
