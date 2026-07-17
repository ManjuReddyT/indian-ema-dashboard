"use client";

import { BarChart3, Table2 } from "lucide-react";
import type { ViewMode } from "@/types";
import { clsx } from "@/utils/format";

interface Props {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewToggle({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-terminal-muted">
        View
      </span>
      <div
        className="inline-flex rounded-xl border border-terminal-border bg-terminal-elevated p-1"
        role="group"
        aria-label="View mode"
      >
        <button
          type="button"
          onClick={() => onChange("table")}
          className={clsx(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
            value === "table"
              ? "bg-terminal-accent text-white shadow"
              : "text-terminal-muted hover:text-terminal-fg"
          )}
        >
          <Table2 className="h-3.5 w-3.5" />
          Table
        </button>
        <button
          type="button"
          onClick={() => onChange("graph")}
          className={clsx(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
            value === "graph"
              ? "bg-terminal-accent text-white shadow"
              : "text-terminal-muted hover:text-terminal-fg"
          )}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Graph
        </button>
      </div>
    </div>
  );
}
