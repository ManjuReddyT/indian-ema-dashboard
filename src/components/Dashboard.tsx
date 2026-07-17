"use client";

import { useCallback, useState } from "react";
import { DEFAULT_INDEX_ID } from "@/config/indices";
import { DEFAULT_TIMEFRAME_ID } from "@/config/timeframes";
import type {
  ChartEmaVisibility,
  IndexId,
  TimeframeId,
  ViewMode,
} from "@/types";
import { useTheme } from "@/hooks/useTheme";
import { useSnapshot, useTableData } from "@/hooks/useMarketData";
import { exportTableCsv, exportTableExcel } from "@/utils/export";
import { Header } from "./Header";
import { Toolbar } from "./Toolbar";
import { EmaTable } from "./EmaTable";
import { ChartView } from "./ChartView";
import { EmaToggle } from "./EmaToggle";
import { LoadingSpinner } from "./LoadingSpinner";
import { ErrorMessage } from "./ErrorMessage";

const DEFAULT_EMA_VIS: ChartEmaVisibility = {
  ema7: true,
  ema20: true,
  ema50: true,
  ema200: true,
};

export function Dashboard() {
  const { theme, toggleTheme } = useTheme();
  const [indexId, setIndexId] = useState<IndexId>(DEFAULT_INDEX_ID);
  const [timeframe, setTimeframe] = useState<TimeframeId>(DEFAULT_TIMEFRAME_ID);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [search, setSearch] = useState("");
  const [emaVisibility, setEmaVisibility] =
    useState<ChartEmaVisibility>(DEFAULT_EMA_VIS);

  const table = useTableData(indexId, viewMode === "table");
  const chart = useSnapshot(indexId, timeframe, viewMode === "graph");

  const loading = viewMode === "table" ? table.loading : chart.loading;
  const error = viewMode === "table" ? table.error : chart.error;
  const lastUpdated =
    viewMode === "table" ? table.lastUpdated : chart.snapshot?.lastUpdated ?? null;
  const provider =
    viewMode === "table" ? table.provider : chart.snapshot?.provider ?? null;

  const handleRefresh = useCallback(() => {
    if (viewMode === "table") table.refresh();
    else chart.refresh();
  }, [viewMode, table, chart]);

  const handleExportCsv = useCallback(() => {
    exportTableCsv(table.rows, table.indexName || indexId);
  }, [table.rows, table.indexName, indexId]);

  const handleExportExcel = useCallback(() => {
    void exportTableExcel(table.rows, table.indexName || indexId);
  }, [table.rows, table.indexName, indexId]);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-terminal-bg text-terminal-fg">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        lastUpdated={lastUpdated}
        provider={provider}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-4 px-4 py-4 sm:px-6 sm:py-6">
        <Toolbar
          indexId={indexId}
          onIndexChange={setIndexId}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onRefresh={handleRefresh}
          loading={loading}
          search={search}
          onSearchChange={setSearch}
          onExportCsv={handleExportCsv}
          onExportExcel={handleExportExcel}
          showTimeframe={viewMode === "graph"}
          showSearch={viewMode === "table"}
          showExport={viewMode === "table"}
        />

        {viewMode === "graph" && (
          <div className="card p-4">
            <EmaToggle value={emaVisibility} onChange={setEmaVisibility} />
          </div>
        )}

        {loading && !error && (
          <LoadingSpinner
            label={
              viewMode === "table"
                ? "Fetching multi-timeframe EMA data…"
                : "Fetching candles & computing EMAs…"
            }
          />
        )}

        {error && !loading && (
          <ErrorMessage message={error} onRetry={handleRefresh} />
        )}

        {!loading && !error && viewMode === "table" && (
          <EmaTable rows={table.rows} search={search} />
        )}

        {!loading && !error && viewMode === "graph" && chart.snapshot && (
          <ChartView
            snapshot={chart.snapshot}
            emaVisibility={emaVisibility}
            theme={theme}
          />
        )}

        <footer className="pb-6 pt-2 text-center text-[11px] text-terminal-muted">
          Real market data · EMAs computed locally · Not investment advice ·
          Prices may be delayed by the data provider
        </footer>
      </main>
    </div>
  );
}
