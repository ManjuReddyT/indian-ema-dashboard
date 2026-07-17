"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  IndexId,
  MarketSnapshot,
  MultiTimeframeResponse,
  TableRow,
  TimeframeId,
} from "@/types";

interface UseTableDataResult {
  rows: TableRow[];
  indexName: string;
  lastUpdated: string | null;
  provider: string | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

interface UseSnapshotResult {
  snapshot: MarketSnapshot | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useTableData(
  indexId: IndexId,
  enabled = true
): UseTableDataResult {
  const [rows, setRows] = useState<TableRow[]>([]);
  const [indexName, setIndexName] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    async function load(force = tick > 0) {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          index: indexId,
          mode: "table",
        });
        if (force) params.set("refresh", "1");

        const res = await fetch(`/api/market-data?${params}`, {
          signal: controller.signal,
        });
        const json = await res.json();

        if (!res.ok || json.success === false) {
          throw new Error(json.error ?? `Request failed (${res.status})`);
        }

        const data = json as MultiTimeframeResponse;
        setRows(data.rows);
        setIndexName(data.indexName);
        setLastUpdated(data.lastUpdated);
        setProvider(data.provider);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load(tick > 0);
    return () => controller.abort();
  }, [indexId, tick, enabled]);

  return { rows, indexName, lastUpdated, provider, loading, error, refresh };
}

export function useSnapshot(
  indexId: IndexId,
  timeframe: TimeframeId,
  enabled = true
): UseSnapshotResult {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    async function load(force = tick > 0) {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          index: indexId,
          timeframe,
          mode: "snapshot",
        });
        if (force) params.set("refresh", "1");

        const res = await fetch(`/api/market-data?${params}`, {
          signal: controller.signal,
        });
        const json = await res.json();

        if (!res.ok || json.success === false) {
          throw new Error(json.error ?? `Request failed (${res.status})`);
        }

        setSnapshot(json.data as MarketSnapshot);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load data");
        setSnapshot(null);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load(tick > 0);
    return () => controller.abort();
  }, [indexId, timeframe, tick, enabled]);

  return { snapshot, loading, error, refresh };
}
