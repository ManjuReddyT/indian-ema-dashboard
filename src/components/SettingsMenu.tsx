"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, Info } from "lucide-react";
import { EMA_PERIODS } from "@/config/constants";
import { INDICES } from "@/config/indices";

interface Props {
  onClose: () => void;
}

export function SettingsMenu({ onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-terminal-border bg-terminal-card p-4 shadow-2xl"
      role="menu"
    >
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-terminal-fg">
        <Info className="h-4 w-4 text-terminal-accent" />
        About & Settings
      </h3>

      <dl className="space-y-2 text-xs text-terminal-muted">
        <div className="flex justify-between gap-2">
          <dt>Indices</dt>
          <dd className="font-mono text-terminal-fg">{INDICES.length}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>EMA periods</dt>
          <dd className="font-mono text-terminal-fg">{EMA_PERIODS.join(", ")}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Cache TTL</dt>
          <dd className="font-mono text-terminal-fg">5 min</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Data source</dt>
          <dd className="font-mono text-terminal-fg">Yahoo Finance</dd>
        </div>
      </dl>

      <p className="mt-3 border-t border-terminal-border pt-3 text-[11px] leading-relaxed text-terminal-muted">
        EMAs are calculated locally from real OHLC history. Not financial advice.
        Data may be delayed.
      </p>

      <a
        href="https://github.com"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1 text-xs text-terminal-accent hover:underline"
      >
        Documentation <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}
