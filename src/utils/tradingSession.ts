import {
  IST_OFFSET_MINUTES,
  MARKET_CLOSE_HOUR_IST,
  MARKET_CLOSE_MINUTE_IST,
  MARKET_OPEN_HOUR_IST,
  MARKET_OPEN_MINUTE_IST,
} from "@/config/constants";
import type { Candle } from "@/types";

/** Convert a UTC Date to IST wall-clock components */
export function toIstParts(date: Date = new Date()) {
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60_000;
  const ist = new Date(utcMs + IST_OFFSET_MINUTES * 60_000);
  return {
    year: ist.getFullYear(),
    month: ist.getMonth(),
    day: ist.getDate(),
    hour: ist.getHours(),
    minute: ist.getMinutes(),
    second: ist.getSeconds(),
    dayOfWeek: ist.getDay(), // 0=Sun … 6=Sat
    date: ist,
  };
}

/** Format YYYY-MM-DD in IST */
export function formatIstDate(date: Date = new Date()): string {
  const p = toIstParts(date);
  const mm = String(p.month + 1).padStart(2, "0");
  const dd = String(p.day).padStart(2, "0");
  return `${p.year}-${mm}-${dd}`;
}

export function isWeekendIst(date: Date = new Date()): boolean {
  const { dayOfWeek } = toIstParts(date);
  return dayOfWeek === 0 || dayOfWeek === 6;
}

/**
 * Whether Indian cash market is currently open (approx).
 * Does not account for exchange holidays — those are inferred from candle gaps.
 */
export function isMarketOpenIst(date: Date = new Date()): boolean {
  if (isWeekendIst(date)) return false;
  const { hour, minute } = toIstParts(date);
  const mins = hour * 60 + minute;
  const open = MARKET_OPEN_HOUR_IST * 60 + MARKET_OPEN_MINUTE_IST;
  const close = MARKET_CLOSE_HOUR_IST * 60 + MARKET_CLOSE_MINUTE_IST;
  return mins >= open && mins < close;
}

/**
 * Pick the latest completed candle for display.
 * - Drops any future / incomplete bar when possible
 * - For prev_day: returns the last fully completed daily session
 */
export function getLatestCompletedCandle(
  candles: Candle[],
  options?: { excludeToday?: boolean }
): Candle | null {
  if (!candles.length) return null;

  const sorted = [...candles].sort((a, b) => a.timestamp - b.timestamp);
  const now = Date.now();

  // Drop bars that haven't closed yet (timestamp in the future or ongoing)
  let completed = sorted.filter((c) => c.timestamp <= now);
  if (!completed.length) completed = sorted;

  if (options?.excludeToday) {
    const todayIst = formatIstDate(new Date());
    const withoutToday = completed.filter(
      (c) => formatIstDate(new Date(c.timestamp)) !== todayIst
    );
    if (withoutToday.length) return withoutToday[withoutToday.length - 1];
  }

  return completed[completed.length - 1];
}

/**
 * Session date string for a candle (IST).
 */
export function sessionDateFromCandle(candle: Candle): string {
  return formatIstDate(new Date(candle.timestamp));
}
