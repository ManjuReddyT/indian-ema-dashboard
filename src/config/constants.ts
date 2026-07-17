/** Cache TTL for historical market data (ms) */
export const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Max retries for transient provider failures */
export const PROVIDER_MAX_RETRIES = 3;

/** Base delay between retries (ms); doubles each attempt */
export const PROVIDER_RETRY_BASE_MS = 500;

/** Request timeout for upstream market APIs (ms) */
export const PROVIDER_TIMEOUT_MS = 15_000;

/** Default EMA periods */
export const EMA_PERIODS = [7, 20, 50, 200] as const;

/** App display name */
export const APP_NAME = "Indian EMA Dashboard";

/** App tagline */
export const APP_TAGLINE = "Multi-timeframe EMA analysis for Indian indices";

/** Default data provider key */
export const DEFAULT_PROVIDER =
  process.env.MARKET_DATA_PROVIDER ?? "yahoo";

/**
 * Indian market session (IST = UTC+5:30)
 * Regular: 09:15 – 15:30 IST
 */
export const MARKET_OPEN_HOUR_IST = 9;
export const MARKET_OPEN_MINUTE_IST = 15;
export const MARKET_CLOSE_HOUR_IST = 15;
export const MARKET_CLOSE_MINUTE_IST = 30;

/** IST offset in minutes from UTC */
export const IST_OFFSET_MINUTES = 330;
