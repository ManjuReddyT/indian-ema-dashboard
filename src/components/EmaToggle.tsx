"use client";

import type { ChartEmaVisibility } from "@/types";
import { clsx } from "@/utils/format";

const EMA_OPTIONS: Array<{
  key: keyof ChartEmaVisibility;
  label: string;
  color: string;
}> = [
  { key: "ema7", label: "EMA 7", color: "#f59e0b" },
  { key: "ema20", label: "EMA 20", color: "#3b82f6" },
  { key: "ema50", label: "EMA 50", color: "#a855f7" },
  { key: "ema200", label: "EMA 200", color: "#ef4444" },
];

interface Props {
  value: ChartEmaVisibility;
  onChange: (next: ChartEmaVisibility) => void;
}

export function EmaToggle({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-terminal-muted">
        EMA Lines
      </span>
      <div className="flex flex-wrap gap-1.5">
        {EMA_OPTIONS.map(({ key, label, color }) => {
          const active = value[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange({ ...value, [key]: !active })}
              className={clsx(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
                active
                  ? "border-transparent bg-terminal-elevated text-terminal-fg"
                  : "border-terminal-border text-terminal-muted opacity-60 hover:opacity-100"
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: active ? color : "#64748b" }}
              />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
