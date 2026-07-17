import type { Candle, EmaSeries, EmaValues, Indicator, IndicatorResult } from "@/types";
import { EMA_PERIODS } from "@/config/constants";

/**
 * Compute Exponential Moving Average series for a single period.
 * Seeds with SMA of the first `period` closes, then applies:
 *   EMA_t = close_t * k + EMA_{t-1} * (1 - k)
 *   k = 2 / (period + 1)
 */
export function calculateEmaSeries(
  closes: number[],
  period: number
): (number | null)[] {
  const result: (number | null)[] = new Array(closes.length).fill(null);
  if (closes.length < period || period <= 0) return result;

  const k = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += closes[i];
  }

  let ema = sum / period;
  result[period - 1] = ema;

  for (let i = period; i < closes.length; i++) {
    ema = closes[i] * k + ema * (1 - k);
    result[i] = ema;
  }

  return result;
}

/** Latest non-null value from a series */
export function latestValue(series: (number | null)[]): number | null {
  for (let i = series.length - 1; i >= 0; i--) {
    if (series[i] != null) return series[i];
  }
  return null;
}

/**
 * Calculate all standard EMA series (7, 20, 50, 200) from OHLC candles.
 */
export function calculateAllEmas(candles: Candle[]): {
  series: EmaSeries;
  values: EmaValues;
} {
  const closes = candles.map((c) => c.close);

  const ema7 = calculateEmaSeries(closes, 7);
  const ema20 = calculateEmaSeries(closes, 20);
  const ema50 = calculateEmaSeries(closes, 50);
  const ema200 = calculateEmaSeries(closes, 200);

  return {
    series: { ema7, ema20, ema50, ema200 },
    values: {
      ema7: latestValue(ema7),
      ema20: latestValue(ema20),
      ema50: latestValue(ema50),
      ema200: latestValue(ema200),
    },
  };
}

/**
 * EMA Indicator adapter for the pluggable indicator engine.
 */
export class EmaIndicator implements Indicator {
  readonly id = "ema";
  readonly name = "Exponential Moving Average";
  readonly description =
    "Locally computed EMAs (7, 20, 50, 200) from OHLC close prices";
  readonly minPeriods = Math.max(...EMA_PERIODS);

  calculate(candles: Candle[]): IndicatorResult {
    const { series, values } = calculateAllEmas(candles);
    return {
      id: this.id,
      name: this.name,
      values: {
        ema7: values.ema7,
        ema20: values.ema20,
        ema50: values.ema50,
        ema200: values.ema200,
      },
      series: {
        ema7: series.ema7,
        ema20: series.ema20,
        ema50: series.ema50,
        ema200: series.ema200,
      },
    };
  }
}

/** Registry of active indicators — extend here for SMA, RSI, etc. */
export const indicatorRegistry: Indicator[] = [new EmaIndicator()];

export function runIndicators(candles: Candle[]): IndicatorResult[] {
  return indicatorRegistry.map((ind) => ind.calculate(candles));
}
