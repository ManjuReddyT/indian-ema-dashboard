"use client";

import { TIMEFRAMES } from "@/config/timeframes";
import type { TimeframeId } from "@/types";
import { clsx } from "@/utils/format";

interface Props {
  value: TimeframeId;
  onChange: (id: TimeframeId) => void;
  disabled?: boolean;
  /** Compact chip bar for chart mode */
  variant?: "select" | "chips";
}

export function TimeframeSelector({
  value,
  onChange,
  disabled,
  variant = "select",
}: Props) {
  if (variant === "chips") {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-terminal-muted">
          Timeframe
        </span>
        <div className="flex flex-wrap gap-1.5">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(tf.id)}
              className={clsx(
                "rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                value === tf.id
                  ? "bg-terminal-accent text-white shadow-sm"
                  : "bg-terminal-elevated text-terminal-muted hover:bg-terminal-border hover:text-terminal-fg",
                disabled && "opacity-60 cursor-not-allowed"
              )}
            >
              {tf.id === "prev_day" ? "Prev Day" : tf.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="tf-select"
        className="text-[11px] font-semibold uppercase tracking-wider text-terminal-muted"
      >
        Timeframe
      </label>
      <select
        id="tf-select"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as TimeframeId)}
        className={clsx(
          "select-field min-w-[160px]",
          disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        {TIMEFRAMES.map((tf) => (
          <option key={tf.id} value={tf.id}>
            {tf.label}
          </option>
        ))}
      </select>
    </div>
  );
}
