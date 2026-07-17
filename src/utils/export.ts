import type { TableRow } from "@/types";
import { formatPrice } from "./format";

function rowsToCsv(rows: TableRow[]): string {
  const headers = [
    "Timeframe",
    "Last Price",
    "EMA 7",
    "EMA 20",
    "EMA 50",
    "EMA 200",
    "Trend",
    "Session Date",
    "Last Updated",
  ];

  const lines = rows.map((r) =>
    [
      r.timeframeLabel,
      r.lastPrice,
      r.ema7 ?? "",
      r.ema20 ?? "",
      r.ema50 ?? "",
      r.ema200 ?? "",
      r.trend,
      r.sessionDate,
      r.lastUpdated,
    ]
      .map((cell) => {
        const s = String(cell);
        return s.includes(",") || s.includes('"')
          ? `"${s.replace(/"/g, '""')}"`
          : s;
      })
      .join(",")
  );

  return [headers.join(","), ...lines].join("\n");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportTableCsv(rows: TableRow[], indexName: string) {
  const csv = rowsToCsv(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const safe = indexName.replace(/\s+/g, "_");
  downloadBlob(blob, `${safe}_EMA_${Date.now()}.csv`);
}

export async function exportTableExcel(rows: TableRow[], indexName: string) {
  const XLSX = await import("xlsx");
  const data = rows.map((r) => ({
    Timeframe: r.timeframeLabel,
    "Last Price": r.lastPrice,
    "EMA 7": r.ema7,
    "EMA 20": r.ema20,
    "EMA 50": r.ema50,
    "EMA 200": r.ema200,
    Trend: r.trend,
    "Session Date": r.sessionDate,
    "Last Updated": r.lastUpdated,
  }));

  const sheet = XLSX.utils.json_to_sheet(data);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "EMA Analysis");
  const safe = indexName.replace(/\s+/g, "_");
  XLSX.writeFile(book, `${safe}_EMA_${Date.now()}.xlsx`);
}

/** Human-readable summary line for clipboard / export headers */
export function tableSummaryLine(
  indexName: string,
  rows: TableRow[]
): string {
  if (!rows.length) return `${indexName}: no data`;
  const first = rows[0];
  return `${indexName} | Last ${formatPrice(first.lastPrice)} | Updated ${first.lastUpdated}`;
}
