import { useCallback, useEffect, useRef, useState } from "react";
import { getTracks } from "../services/tracksApi";

const CACHE_TTL = 60_000;
const cache = new Map();

export function useTracks(apiQuery) {
  const cached = cache.get(apiQuery);
  const [state, setState] = useState(() => ({
    result: cached && Date.now() - cached.time < CACHE_TTL ? cached.result : null,
    isLoading: !cached,
    error: null,
  }));
  const [reloadKey, setReloadKey] = useState(0);
  const lastRequestId = useRef(0);

  useEffect(() => {
    if (apiQuery == null) return;
    const hit = cache.get(apiQuery);
    if (hit && Date.now() - hit.time < CACHE_TTL) {
      setState({ result: hit.result, isLoading: false, error: null });
      return;
    }

    const controller = new AbortController();
    const requestId = ++lastRequestId.current;
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    getTracks(apiQuery, { signal: controller.signal })
      .then((result) => {
        if (requestId !== lastRequestId.current) return; 
        cache.set(apiQuery, { result, time: Date.now() });
        setState({ result, isLoading: false, error: null });
      })
      .catch((error) => {
        if (error.name === "AbortError" || requestId !== lastRequestId.current) return;
        setState((prev) => ({ ...prev, isLoading: false, error }));
      });

    return () => controller.abort();
  }, [apiQuery, reloadKey]);

  const retry = useCallback(() => {
    cache.delete(apiQuery);
    setReloadKey((k) => k + 1);
  }, [apiQuery]);

  const { result, isLoading, error } = state;
  return {
    tracks: result?.data ?? [],
    total: result?.total ?? 0,
    page: result?.page ?? 1,
    totalPages: result?.totalPages ?? 1,
    fromCache: result?.fromCache ?? false,
    isLoading,
    isFirstLoad: isLoading && !result,
    error,
    retry,
  };
}
