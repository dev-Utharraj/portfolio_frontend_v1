"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { describeError } from "@/lib/api/http";

interface Settled<T> {
  key: string;
  data: T | null;
  error: string | null;
}

/**
 * Loads data whenever `key` changes and ignores replies that arrive out of order. While a new key
 * loads, the previous data stays available so tables don't flash empty.
 */
export function useApi<T>(key: string, load: () => Promise<T>) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [version, setVersion] = useState(0);
  const latestLoad = useRef(load);
  const requestKey = `${version}:${key}`;

  useEffect(() => {
    latestLoad.current = load;
  });

  useEffect(() => {
    let active = true;
    latestLoad.current().then(
      (data) => {
        if (active) setSettled({ key: requestKey, data, error: null });
      },
      (error: unknown) => {
        if (active) setSettled({ key: requestKey, data: null, error: describeError(error) });
      },
    );
    return () => {
      active = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const loading = settled?.key !== requestKey;

  return {
    data: settled?.data ?? null,
    error: loading ? null : (settled?.error ?? null),
    loading,
    reload,
  };
}
