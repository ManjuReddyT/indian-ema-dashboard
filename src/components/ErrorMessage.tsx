"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: Props) {
  return (
    <div
      className="mx-auto max-w-lg rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center"
      role="alert"
    >
      <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-red-400" />
      <h3 className="mb-1 text-base font-semibold text-red-300">
        Unable to load market data
      </h3>
      <p className="mb-4 text-sm text-terminal-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-500/30"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}
