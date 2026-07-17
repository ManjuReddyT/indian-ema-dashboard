/**
 * Indicator registry metadata.
 * The EMA engine is fully implemented; others are scaffolded for extension.
 */
export const INDICATOR_REGISTRY = {
  ema: {
    id: "ema",
    name: "Exponential Moving Average",
    periods: [7, 20, 50, 200],
    implemented: true,
  },
  sma: {
    id: "sma",
    name: "Simple Moving Average",
    periods: [20, 50, 200],
    implemented: false,
  },
  rsi: {
    id: "rsi",
    name: "Relative Strength Index",
    periods: [14],
    implemented: false,
  },
  macd: {
    id: "macd",
    name: "MACD",
    periods: [12, 26, 9],
    implemented: false,
  },
  vwap: {
    id: "vwap",
    name: "VWAP",
    periods: [],
    implemented: false,
  },
  supertrend: {
    id: "supertrend",
    name: "Supertrend",
    periods: [10],
    implemented: false,
  },
  bollinger: {
    id: "bollinger",
    name: "Bollinger Bands",
    periods: [20],
    implemented: false,
  },
  atr: {
    id: "atr",
    name: "Average True Range",
    periods: [14],
    implemented: false,
  },
  adx: {
    id: "adx",
    name: "Average Directional Index",
    periods: [14],
    implemented: false,
  },
  ichimoku: {
    id: "ichimoku",
    name: "Ichimoku Cloud",
    periods: [9, 26, 52],
    implemented: false,
  },
  pivot: {
    id: "pivot",
    name: "Pivot Points",
    periods: [],
    implemented: false,
  },
} as const;
