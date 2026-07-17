"use client";

import { useMemo, useState } from "react";
import type { TableRow, Trend } from "@/types";
import { formatPrice } from "@/utils/format";
import { clsx } from "@/utils/format";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

type SortKey =
  | "timeframe"
  | "lastPrice"
  | "ema7"
  | "ema20"
  | "ema50"
  | "ema200"
  | "trend";

type SortDir = "asc" | "desc";

interface Props {
  rows: TableRow[];
  search?: string;
}

const COLUMNS: Array<{ key: SortKey; label: string; align?: "left" | "right" }> =
  [
    { key: "timeframe", label: "Timeframe", align: "left" },
    { key: "lastPrice", label: "Last Price", align: "right" },
    { key: "ema7", label: "EMA 7", align: "right" },
    { key: "ema20", label: "EMA 20", align: "right" },
    { key: "ema50", label: "EMA 50", align: "right" },
    { key: "ema200", label: "EMA 200", align: "right" },
    { key: "trend", label: "Trend", align: "left" },
  ];

function trendBadge(trend: Trend) {
  const styles: Record<Trend, string> = {
    Bullish: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30",
    Bearish: "bg-red-500/15 text-red-400 ring-red-500/30",
    Neutral: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
  };
  return (
    <span
      className={clsx(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        styles[trend]
      )}
    >
      {trend}
    </span>
  );
}

function EmaCell({
  price,
  ema,
}: {
  price: number;
  ema: number | null;
}) {
  if (ema == null || !Number.isFinite(ema) || !Number.isFinite(price)) {
    return <span className="text-terminal-muted">—</span>;
  }
  const above = price > ema;
  return (
    <span
      className={clsx(
        "font-mono tabular-nums",
        above ? "text-emerald-400" : "text-red-400"
      )}
      title={above ? "Price above EMA" : "Price below EMA"}
    >
      {formatPrice(ema)}
    </span>
  );
}

export function EmaTable({ rows, search = "" }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("timeframe");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = rows.filter((r) => Number.isFinite(r.lastPrice) || r.ema7 != null);
    if (q) {
      list = list.filter(
        (r) =>
          r.timeframeLabel.toLowerCase().includes(q) ||
          r.trend.toLowerCase().includes(q) ||
          r.sessionDate.toLowerCase().includes(q)
      );
    }

    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "string" && typeof bv === "string") {
        return av.localeCompare(bv) * dir;
      }
      const an = typeof av === "number" ? av : Number.NEGATIVE_INFINITY;
      const bn = typeof bv === "number" ? bv : Number.NEGATIVE_INFINITY;
      if (!Number.isFinite(an) && !Number.isFinite(bn)) return 0;
      if (!Number.isFinite(an)) return 1;
      if (!Number.isFinite(bn)) return -1;
      return (an - bn) * dir;
    });
  }, [rows, search, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "timeframe" || key === "trend" ? "asc" : "desc");
    }
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col)
      return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-terminal-accent" />
    ) : (
      <ArrowDown className="h-3 w-3 text-terminal-accent" />
    );
  }

  if (!filtered.length) {
    return (
      <div className="card p-10 text-center text-sm text-terminal-muted">
        No rows match your filters. Try another index or clear search.
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-terminal-border bg-terminal-elevated/95 backdrop-blur">
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className={clsx(
                    "px-4 py-3 font-semibold text-terminal-muted",
                    col.align === "right" ? "text-right" : "text-left"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className={clsx(
                      "inline-flex items-center gap-1.5 transition hover:text-terminal-fg",
                      col.align === "right" && "flex-row-reverse"
                    )}
                  >
                    {col.label}
                    <SortIcon col={col.key} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.timeframe}
                className="border-b border-terminal-border/60 transition hover:bg-terminal-elevated/40"
              >
                <td className="px-4 py-3 font-medium text-terminal-fg">
                  <div>{row.timeframeLabel}</div>
                  <div className="text-[10px] font-normal text-terminal-muted">
                    Session {row.sessionDate}
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-terminal-fg">
                  {Number.isFinite(row.lastPrice)
                    ? formatPrice(row.lastPrice)
                    : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <EmaCell price={row.lastPrice} ema={row.ema7} />
                </td>
                <td className="px-4 py-3 text-right">
                  <EmaCell price={row.lastPrice} ema={row.ema20} />
                </td>
                <td className="px-4 py-3 text-right">
                  <EmaCell price={row.lastPrice} ema={row.ema50} />
                </td>
                <td className="px-4 py-3 text-right">
                  <EmaCell price={row.lastPrice} ema={row.ema200} />
                </td>
                <td className="px-4 py-3">{trendBadge(row.trend)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-terminal-border px-4 py-2 text-[11px] text-terminal-muted">
        Green EMA = price above · Red EMA = price below ·{" "}
        {filtered.length} timeframe{filtered.length === 1 ? "" : "s"}
      </div>
    </div>
  );
}
