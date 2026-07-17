import type { IndexConfig, IndexId } from "@/types";

/**
 * Configurable list of supported Indian stock indices.
 * Add or remove entries here — UI and API pick this up automatically.
 */
export const INDICES: IndexConfig[] = [
  {
    id: "NIFTY50",
    name: "NIFTY 50",
    shortName: "NIFTY",
    exchange: "NSE",
    yahooSymbol: "^NSEI",
    nseSymbol: "NIFTY 50",
  },
  {
    id: "BANKNIFTY",
    name: "BANK NIFTY",
    shortName: "BANKNIFTY",
    exchange: "NSE",
    yahooSymbol: "^NSEBANK",
    nseSymbol: "NIFTY BANK",
  },
  {
    id: "FINNIFTY",
    name: "FINNIFTY",
    shortName: "FINNIFTY",
    exchange: "NSE",
    yahooSymbol: "NIFTY_FIN_SERVICE.NS",
    nseSymbol: "NIFTY FIN SERVICE",
  },
  {
    id: "NIFTYNEXT50",
    name: "NIFTY NEXT 50",
    shortName: "NEXT50",
    exchange: "NSE",
    yahooSymbol: "^NSMIDCP",
    nseSymbol: "NIFTY NEXT 50",
  },
  {
    id: "NIFTYMIDCAP100",
    name: "NIFTY MIDCAP 100",
    shortName: "MIDCAP100",
    exchange: "NSE",
    yahooSymbol: "NIFTY_MIDCAP_100.NS",
    nseSymbol: "NIFTY MIDCAP 100",
  },
  {
    id: "NIFTYMIDCAP50",
    name: "NIFTY MIDCAP 50",
    shortName: "MIDCAP50",
    exchange: "NSE",
    yahooSymbol: "NIFTYMIDCAP50.NS",
    nseSymbol: "NIFTY MIDCAP 50",
  },
  {
    id: "NIFTYSMALLCAP100",
    name: "NIFTY SMALLCAP 100",
    shortName: "SMLCAP100",
    exchange: "NSE",
    yahooSymbol: "NIFTYSMLCAP100.NS",
    nseSymbol: "NIFTY SMLCAP 100",
  },
  {
    id: "SENSEX",
    name: "SENSEX",
    shortName: "SENSEX",
    exchange: "BSE",
    yahooSymbol: "^BSESN",
    nseSymbol: "SENSEX",
  },
  {
    id: "BANKEX",
    name: "BANKEX",
    shortName: "BANKEX",
    exchange: "BSE",
    yahooSymbol: "BSE-BANK.BO",
    nseSymbol: "BANKEX",
  },
];

export const DEFAULT_INDEX_ID: IndexId = "NIFTY50";

export function getIndexById(id: IndexId): IndexConfig | undefined {
  return INDICES.find((i) => i.id === id);
}

export function isValidIndexId(id: string): id is IndexId {
  return INDICES.some((i) => i.id === id);
}
