import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import {
  getPlaylist, updatePlaylist, deletePlaylist, removeTrackFromPlaylist,
} from "../services/playlistsApi";

export function usePlaylist(id) {
  const { user } = useAuth();
  const userId = user?.uid ?? null;

  const [playlist, setPlaylist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false; 
    setIsLoading(true);
    setError(null);
    getPlaylist(userId, id)
      .then((data) => !cancelled && setPlaylist(data))
      .catch((err) => !cancelled && setError(err))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [userId, id, reloadKey]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const run = useCallback(async (key, action, successText) => {
    setPending(key);
    try {
      const result = await action();
      if (successText) setNotice({ type: "success", text: successText });
      return result;
    } catch (err) {
      setNotice({ type: "error", text: err.message });
      throw err;
    } finally {
      setPending(null);
    }
  }, []);

  const rename = useCallback(
    (data) =>
      run("update", async () => {
        const updated = await updatePlaylist(userId, id, data);
        setPlaylist((p) => ({ ...p, ...updated }));
      }, "Changes saved"),
    [run, userId, id],
  );

  const removeTrack = useCallback(
    (trackId) =>
      run(`remove:${trackId}`, async () => {
        await removeTrackFromPlaylist(userId, id, trackId);
        setPlaylist((p) => ({
          ...p,
          trackIds: p.trackIds.filter((t) => t !== trackId),
          tracks: p.tracks.filter((t) => t.id !== trackId),
        }));
      }, "Song removed"),
    [run, userId, id],
  );

  const remove = useCallback(() => run("delete", () => deletePlaylist(userId, id)), [run, userId, id]);

  return {
    playlist, isLoading, error,
    notFound: error?.message === "Playlist not found",
    retry: () => setReloadKey((k) => k + 1),
    pending, notice, rename, removeTrack, remove,
  };
}
