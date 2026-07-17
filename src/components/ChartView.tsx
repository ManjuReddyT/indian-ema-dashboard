"use client";

import { useEffect, useRef, useState } from "react";
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type LineData,
  type Time,
  type UTCTimestamp,
  ColorType,
  CrosshairMode,
} from "lightweight-charts";
import type { ChartEmaVisibility, MarketSnapshot } from "@/types";
import { formatPrice } from "@/utils/format";
import { Maximize2, RotateCcw, ZoomIn } from "lucide-react";
import { getTimeframeById } from "@/config/timeframes";

interface Props {
  snapshot: MarketSnapshot;
  emaVisibility: ChartEmaVisibility;
  theme: "dark" | "light";
}

const EMA_COLORS = {
  ema7: "#f59e0b",
  ema20: "#3b82f6",
  ema50: "#a855f7",
  ema200: "#ef4444",
} as const;

export function ChartView({ snapshot, emaVisibility, theme }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const lineSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const emaSeriesRefs = useRef<
    Partial<Record<keyof ChartEmaVisibility, ISeriesApi<"Line">>>
  >({});
  const [tooltip, setTooltip] = useState<string | null>(null);
  const isDark = theme === "dark";

  // Create / destroy chart
  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: {
          type: ColorType.Solid,
          color: isDark ? "#0f1419" : "#ffffff",
        },
        textColor: isDark ? "#94a3b8" : "#475569",
        fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
      },
      grid: {
        vertLines: { color: isDark ? "#1e293b" : "#e2e8f0" },
        horzLines: { color: isDark ? "#1e293b" : "#e2e8f0" },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: {
        borderColor: isDark ? "#1e293b" : "#e2e8f0",
      },
      timeScale: {
        borderColor: isDark ? "#1e293b" : "#e2e8f0",
        timeVisible: getTimeframeById(snapshot.timeframe)?.isIntraday ?? false,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderUpColor: "#22c55e",
      borderDownColor: "#ef4444",
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });
    candleSeriesRef.current = candleSeries;

    // Fallback close line (hidden by default; used if candle data thin)
    const closeLine = chart.addSeries(LineSeries, {
      color: isDark ? "#38bdf8" : "#0284c7",
      lineWidth: 1,
      visible: false,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    lineSeriesRef.current = closeLine;

    for (const key of Object.keys(EMA_COLORS) as Array<
      keyof ChartEmaVisibility
    >) {
      const series = chart.addSeries(LineSeries, {
        color: EMA_COLORS[key],
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
        title: key.toUpperCase().replace("EMA", "EMA "),
      });
      emaSeriesRefs.current[key] = series;
    }

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.point) {
        setTooltip(null);
        return;
      }
      const data = param.seriesData.get(candleSeries) as
        | CandlestickData
        | undefined;
      if (!data || data.open == null) {
        setTooltip(null);
        return;
      }

      const ts =
        typeof param.time === "number"
          ? param.time * 1000
          : Date.now();
      const when = new Date(ts).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      const emaBits: string[] = [];
      for (const key of Object.keys(EMA_COLORS) as Array<
        keyof ChartEmaVisibility
      >) {
        const s = emaSeriesRefs.current[key];
        if (!s || !emaVisibility[key]) continue;
        const point = param.seriesData.get(s) as LineData | undefined;
        if (point && typeof point.value === "number") {
          emaBits.push(
            `${key.toUpperCase().replace("EMA", "EMA ")}: ${formatPrice(point.value)}`
          );
        }
      }

      setTooltip(
        [
          when,
          `O ${formatPrice(data.open)}  H ${formatPrice(data.high)}`,
          `L ${formatPrice(data.low)}  C ${formatPrice(data.close)}`,
          ...emaBits,
        ].join(" · ")
      );
    });

    return () => {
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      lineSeriesRef.current = null;
      emaSeriesRefs.current = {};
    };
    // Recreate when theme or timeframe changes significantly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDark, snapshot.timeframe]);

  // Push data + EMA visibility
  useEffect(() => {
    const candleSeries = candleSeriesRef.current;
    const chart = chartRef.current;
    if (!candleSeries || !chart) return;

    const candleData: CandlestickData[] = snapshot.candles.map((c) => ({
      time: Math.floor(c.timestamp / 1000) as UTCTimestamp,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    // Deduplicate times (lightweight-charts requires unique ascending times)
    const deduped = dedupeByTime(candleData);
    candleSeries.setData(deduped);

    if (lineSeriesRef.current) {
      lineSeriesRef.current.setData(
        deduped.map((c) => ({ time: c.time, value: c.close }))
      );
      // Show close line if very few candles
      lineSeriesRef.current.applyOptions({ visible: deduped.length < 3 });
    }

    const seriesMap = {
      ema7: snapshot.emaSeries.ema7,
      ema20: snapshot.emaSeries.ema20,
      ema50: snapshot.emaSeries.ema50,
      ema200: snapshot.emaSeries.ema200,
    } as const;

    for (const key of Object.keys(seriesMap) as Array<
      keyof ChartEmaVisibility
    >) {
      const series = emaSeriesRefs.current[key];
      if (!series) continue;
      const values = seriesMap[key];
      const lineData: LineData[] = [];
      for (let i = 0; i < snapshot.candles.length; i++) {
        const v = values[i];
        if (v == null) continue;
        lineData.push({
          time: Math.floor(snapshot.candles[i].timestamp / 1000) as UTCTimestamp,
          value: v,
        });
      }
      series.setData(dedupeByTime(lineData));
      series.applyOptions({ visible: emaVisibility[key] });
    }

    chart.timeScale().fitContent();
  }, [snapshot, emaVisibility]);

  function resetZoom() {
    chartRef.current?.timeScale().fitContent();
  }

  function zoomIn() {
    const ts = chartRef.current?.timeScale();
    if (!ts) return;
    const range = ts.getVisibleLogicalRange();
    if (!range) return;
    const mid = (range.from + range.to) / 2;
    const half = ((range.to - range.from) / 2) * 0.7;
    ts.setVisibleLogicalRange({ from: mid - half, to: mid + half });
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-terminal-border px-4 py-2.5">
        <div>
          <h2 className="text-sm font-semibold text-terminal-fg">
            {snapshot.indexName} · {snapshot.timeframeLabel}
          </h2>
          <p className="text-xs text-terminal-muted">
            Last{" "}
            <span className="font-mono text-terminal-fg">
              {formatPrice(snapshot.lastPrice)}
            </span>{" "}
            · Session {snapshot.sessionDate} ·{" "}
            <span
              className={
                snapshot.trend === "Bullish"
                  ? "text-emerald-400"
                  : snapshot.trend === "Bearish"
                    ? "text-red-400"
                    : "text-slate-300"
              }
            >
              {snapshot.trend}
            </span>
          </p>
        </div>
        <div className="flex gap-1.5">
          <button type="button" className="btn-icon" onClick={zoomIn} title="Zoom in">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="btn-icon"
            onClick={resetZoom}
            title="Reset zoom"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="btn-icon"
            title="Fullscreen"
            onClick={() => {
              containerRef.current?.parentElement?.requestFullscreen?.();
            }}
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {tooltip && (
        <div className="border-b border-terminal-border bg-terminal-elevated/50 px-4 py-1.5 font-mono text-[11px] text-terminal-muted">
          {tooltip}
        </div>
      )}

      <div
        ref={containerRef}
        className="h-[420px] w-full sm:h-[520px] lg:h-[560px]"
      />

      <div className="flex flex-wrap gap-3 border-t border-terminal-border px-4 py-2 text-[11px] text-terminal-muted">
        <Legend color="#22c55e" label="Candle Up" />
        <Legend color="#ef4444" label="Candle Down" />
        {emaVisibility.ema7 && <Legend color={EMA_COLORS.ema7} label="EMA 7" />}
        {emaVisibility.ema20 && (
          <Legend color={EMA_COLORS.ema20} label="EMA 20" />
        )}
        {emaVisibility.ema50 && (
          <Legend color={EMA_COLORS.ema50} label="EMA 50" />
        )}
        {emaVisibility.ema200 && (
          <Legend color={EMA_COLORS.ema200} label="EMA 200" />
        )}
        <span className="ml-auto">
          Scroll to zoom · Drag to pan · {snapshot.candles.length} bars
        </span>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}

function timeKey(t: Time): string | number {
  if (typeof t === "number" || typeof t === "string") return t;
  return `${t.year}-${t.month}-${t.day}`;
}

function timeSortValue(t: Time): number {
  if (typeof t === "number") return t;
  if (typeof t === "string") return Date.parse(t) / 1000 || 0;
  return Date.UTC(t.year, t.month - 1, t.day) / 1000;
}

function dedupeByTime<T extends { time: Time }>(data: T[]): T[] {
  const map = new Map<string | number, T>();
  for (const d of data) {
    map.set(timeKey(d.time), d);
  }
  return Array.from(map.values()).sort(
    (a, b) => timeSortValue(a.time) - timeSortValue(b.time)
  );
}
