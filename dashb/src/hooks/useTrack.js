import { useCallback, useEffect, useState } from "react";
import { getTrackById } from "../services/tracksApi";

export function useTrack(id) {
  const [state, setState] = useState({ track: null, isLoading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ track: null, isLoading: true, error: null });

    getTrackById(id, { signal: controller.signal })
      .then((track) => setState({ track, isLoading: false, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ track: null, isLoading: false, error });
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  const notFound = state.error?.message === "Track not found";

  return { ...state, notFound, retry };
}
