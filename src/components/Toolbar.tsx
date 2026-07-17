"use client";

import {
  Download,
  FileSpreadsheet,
  RefreshCw,
  Search,
} from "lucide-react";
import type { IndexId, TimeframeId, ViewMode } from "@/types";
import { IndexSelector } from "./IndexSelector";
import { TimeframeSelector } from "./TimeframeSelector";
import { ViewToggle } from "./ViewToggle";
import { clsx } from "@/utils/format";

interface Props {
  indexId: IndexId;
  onIndexChange: (id: IndexId) => void;
  timeframe: TimeframeId;
  onTimeframeChange: (id: TimeframeId) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onRefresh: () => void;
  loading?: boolean;
  search?: string;
  onSearchChange?: (q: string) => void;
  onExportCsv?: () => void;
  onExportExcel?: () => void;
  showTimeframe?: boolean;
  showSearch?: boolean;
  showExport?: boolean;
}

export function Toolbar({
  indexId,
  onIndexChange,
  timeframe,
  onTimeframeChange,
  viewMode,
  onViewModeChange,
  onRefresh,
  loading,
  search,
  onSearchChange,
  onExportCsv,
  onExportExcel,
  showTimeframe = true,
  showSearch = false,
  showExport = false,
}: Props) {
  return (
    <div className="card flex flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-4">
        <IndexSelector
          value={indexId}
          onChange={onIndexChange}
          disabled={loading}
        />

        {showTimeframe && (
          <TimeframeSelector
            value={timeframe}
            onChange={onTimeframeChange}
            disabled={loading}
            variant={viewMode === "graph" ? "chips" : "select"}
          />
        )}

        <ViewToggle value={viewMode} onChange={onViewModeChange} />

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {showSearch && onSearchChange && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-terminal-muted" />
              <input
                type="search"
                value={search ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search…"
                className="input-field w-36 pl-8 sm:w-44"
                aria-label="Search table"
              />
            </div>
          )}

          {showExport && (
            <>
              <button
                type="button"
                onClick={onExportCsv}
                className="btn-secondary"
                title="Export CSV"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">CSV</span>
              </button>
              <button
                type="button"
                onClick={onExportExcel}
                className="btn-secondary"
                title="Export Excel"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Excel</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="btn-primary"
            title="Refresh data"
          >
            <RefreshCw
              className={clsx("h-3.5 w-3.5", loading && "animate-spin")}
            />
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}
