"use client";

import { INDICES } from "@/config/indices";
import type { IndexId } from "@/types";
import { clsx } from "@/utils/format";

interface Props {
  value: IndexId;
  onChange: (id: IndexId) => void;
  disabled?: boolean;
}

export function IndexSelector({ value, onChange, disabled }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="index-select"
        className="text-[11px] font-semibold uppercase tracking-wider text-terminal-muted"
      >
        Index
      </label>
      <select
        id="index-select"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as IndexId)}
        className={clsx(
          "select-field min-w-[180px]",
          disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        {INDICES.map((idx) => (
          <option key={idx.id} value={idx.id}>
            {idx.name} ({idx.exchange})
          </option>
        ))}
      </select>
    </div>
  );
}
