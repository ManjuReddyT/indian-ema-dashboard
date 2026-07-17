# Indian Stock Index EMA Dashboard

Production-ready web application for Indian stock market traders to analyze **Exponential Moving Averages (EMAs)** of major Indian indices across multiple timeframes.

Built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**. Designed for GitHub hosting and **Vercel** deployment.

> **No mock or hardcoded market data.** Historical OHLC is fetched from a live provider (Yahoo Finance by default). All EMA values are computed locally from that OHLC.

---

## Features

- **Index selector** — NIFTY 50, BANK NIFTY, FINNIFTY, NIFTY NEXT 50, MIDCAP 100/50, SMALLCAP 100, SENSEX, BANKEX
- **Timeframes** — Previous Trading Day, 3m, 5m, 15m, 1h, 1 Day
- **Local EMA engine** — EMA 7 / 20 / 50 / 200 from OHLC closes
- **Table view** — sticky header, sortable columns, search, CSV & Excel export, color-coded price vs EMA, auto trend (Bullish / Bearish / Neutral)
- **Graph view** — interactive candlestick chart (TradingView Lightweight Charts), EMA overlays with toggles, zoom / pan / reset, crosshair tooltips
- **Provider abstraction** — swap Yahoo Finance for NSE / Upstox / Kite / Angel later without UI changes
- **Caching** — 5-minute in-memory TTL + HTTP cache headers
- **Resilience** — retries on transient failures, rate-limit handling, friendly errors & loading states
- **Themes** — dark (default) and light, responsive for mobile / tablet / desktop

---

## Tech Stack

| Layer        | Technology                                      |
| ------------ | ----------------------------------------------- |
| Framework    | Next.js 16 (App Router)                         |
| Language     | TypeScript                                      |
| UI           | React 19 + Tailwind CSS 4                       |
| Charts       | lightweight-charts v5                           |
| Export       | xlsx                                            |
| Deploy       | Vercel (`bom1` Mumbai region recommended)       |
| Data (default) | Yahoo Finance chart API                       |

---

## Folder Structure

```text
src/
  app/
    api/
      market-data/route.ts   # Multi-timeframe table + single snapshot
      health/route.ts        # Provider health probe
    layout.tsx
    page.tsx
    globals.css
  components/
    Header.tsx
    Dashboard.tsx
    IndexSelector.tsx
    TimeframeSelector.tsx
    ViewToggle.tsx
    Toolbar.tsx
    EmaTable.tsx
    ChartView.tsx
    EmaToggle.tsx
    SettingsMenu.tsx
    LoadingSpinner.tsx
    ErrorMessage.tsx
  config/
    indices.ts               # Configurable index list + Yahoo symbols
    timeframes.ts
    constants.ts
    indicators.ts            # Registry (EMA live; SMA/RSI/… scaffolded)
  services/
    marketDataService.ts     # Orchestration: fetch → cache → EMA → snapshot
    emaCalculator.ts         # Pure EMA math + indicator interface
    cache.ts
    providers/
      base.ts                # Provider contract + retry helpers
      yahooFinance.ts        # Live Yahoo Finance implementation
      index.ts               # Provider factory
  hooks/
    useMarketData.ts
    useTheme.ts
  types/
  utils/
    trend.ts
    tradingSession.ts        # IST session helpers
    format.ts
    export.ts
```

---

## Installation

```bash
# Clone
git clone <your-repo-url> indian-ema-dashboard
cd indian-ema-dashboard

# Install
npm install

# Env (optional)
cp .env.example .env.local
```

---

## Environment Variables

| Variable                 | Default   | Description                                              |
| ------------------------ | --------- | -------------------------------------------------------- |
| `MARKET_DATA_PROVIDER`   | `yahoo`   | Active provider key (`yahoo`; future: `nse`, `upstox`…)  |
| `YAHOO_FINANCE_BASE_URL` | Yahoo chart API | Override base URL for the Yahoo chart endpoint    |

Provider-specific API keys (Upstox, Kite, Angel) are reserved in `.env.example` for future use.

---

## Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful endpoints:

- `GET /api/market-data?index=NIFTY50&mode=table` — multi-timeframe EMA table
- `GET /api/market-data?index=NIFTY50&timeframe=1d&mode=snapshot` — chart snapshot
- `GET /api/health` — provider health check

---

## Building

```bash
npm run build
npm start
```

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Framework preset: **Next.js** (auto-detected).
4. Optional env: `MARKET_DATA_PROVIDER=yahoo`.
5. Deploy. `vercel.json` targets the **Mumbai (`bom1`)** region for lower latency to Indian users.

CLI alternative:

```bash
npx vercel
```

---

## Data Provider Configuration

### Default: Yahoo Finance

No API key required. Symbols are mapped in `src/config/indices.ts` (e.g. NIFTY 50 → `^NSEI`).

### Switching providers

1. Implement `MarketDataProvider` in `src/services/providers/` (see `base.ts`).
2. Register it in `src/services/providers/index.ts`.
3. Set `MARKET_DATA_PROVIDER=<your-key>` in the environment.

UI and EMA calculation code stay unchanged.

### Notes on Indian market data

- Yahoo intervals do not include native **3 minutes**; the app requests **2m** bars and resamples to 3m.
- **Previous Trading Day** uses daily bars and excludes today’s incomplete session when possible.
- Some mid/small-cap Yahoo symbols can be sparse or temporarily unavailable; the table still returns partial rows for other timeframes.

---

## EMA Calculation

```text
k = 2 / (period + 1)
Seed  = SMA of first `period` closes
EMA_t = close_t * k + EMA_{t-1} * (1 - k)
```

Implemented in `src/services/emaCalculator.ts`. The indicator registry is designed so SMA, RSI, MACD, VWAP, Supertrend, Bollinger Bands, ATR, ADX, Ichimoku, and Pivot Points can be added by implementing the same `Indicator` interface.

---

## Trend Logic

- **Bullish** — last price above ≥75% of available EMAs (or classic short-above-long stack)
- **Bearish** — last price below ≥75% of available EMAs (or inverse stack)
- **Neutral** — mixed signals

In the table, EMA cells are **green** when price is above that EMA and **red** when below.

---

## Future Roadmap

- [ ] Additional providers (official NSE, Upstox, Zerodha Kite, Angel One)
- [ ] SMA, RSI, MACD, VWAP, Supertrend, Bollinger, ATR, ADX, Ichimoku, pivots
- [ ] Trading signals (EMA crossovers, golden/death cross)
- [ ] Price / EMA alerts and daily summaries
- [ ] User watchlist and pin favorites
- [ ] Multi-index comparison charts
- [ ] Drawing tools, Fibonacci, S/R, fullscreen chart export (PNG)

---

## Scripts

| Command        | Description              |
| -------------- | ------------------------ |
| `npm run dev`  | Development server       |
| `npm run build`| Production build         |
| `npm start`    | Start production server  |
| `npm run lint` | ESLint                   |

---

## Disclaimer

This application is for educational and informational purposes only. It is **not** investment advice. Market data may be delayed or incomplete depending on the upstream provider. Always verify prices with your broker before trading.

---

## License

MIT
