import type { EmaValues, Trend } from "@/types";

/**
 * Determine trend from last price vs EMAs.
 *
 * Bullish  — price above majority of available EMAs (and ideally EMA stack up)
 * Bearish  — price below majority of available EMAs
 * Neutral  — mixed / insufficient data
 */
export function determineTrend(
  lastPrice: number,
  emas: EmaValues
): Trend {
  const levels = [emas.ema7, emas.ema20, emas.ema50, emas.ema200].filter(
    (v): v is number => v != null && Number.isFinite(v)
  );

  if (levels.length === 0) return "Neutral";

  let above = 0;
  let below = 0;
  for (const ema of levels) {
    if (lastPrice > ema) above++;
    else if (lastPrice < ema) below++;
  }

  // Strong signal when price is clearly above/below most EMAs
  if (above >= Math.ceil(levels.length * 0.75)) return "Bullish";
  if (below >= Math.ceil(levels.length * 0.75)) return "Bearish";

  // Secondary: classic stack check (short > mid > long)
  if (
    emas.ema7 != null &&
    emas.ema20 != null &&
    emas.ema50 != null &&
    lastPrice > emas.ema7 &&
    emas.ema7 > emas.ema20 &&
    emas.ema20 > emas.ema50
  ) {
    return "Bullish";
  }

  if (
    emas.ema7 != null &&
    emas.ema20 != null &&
    emas.ema50 != null &&
    lastPrice < emas.ema7 &&
    emas.ema7 < emas.ema20 &&
    emas.ema20 < emas.ema50
  ) {
    return "Bearish";
  }

  return "Neutral";
}
