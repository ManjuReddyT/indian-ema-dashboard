import { DEFAULT_PROVIDER } from "@/config/constants";
import type { MarketDataProvider } from "./base";
import { YahooFinanceProvider } from "./yahooFinance";

/**
 * Provider factory.
 * Switch providers via MARKET_DATA_PROVIDER env var without touching UI code.
 *
 * Planned keys: yahoo | nse | upstox | kite | angel
 */
export function getMarketDataProvider(
  name: string = DEFAULT_PROVIDER
): MarketDataProvider {
  switch (name.toLowerCase()) {
    case "yahoo":
    case "yahoo-finance":
      return new YahooFinanceProvider();

    // Future providers — implement and register here:
    // case "nse":
    //   return new NseProvider();
    // case "upstox":
    //   return new UpstoxProvider();
    // case "kite":
    //   return new KiteProvider();
    // case "angel":
    //   return new AngelOneProvider();

    default:
      console.warn(
        `[marketData] Unknown provider "${name}", falling back to Yahoo Finance`
      );
      return new YahooFinanceProvider();
  }
}

export type { MarketDataProvider } from "./base";
export { ProviderError } from "./base";
