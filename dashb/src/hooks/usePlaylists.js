import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import {
  getPlaylists, createPlaylist, updatePlaylist, deletePlaylist, createSmartMix,
} from "../services/playlistsApi";

export function usePlaylists() {
  const { user } = useAuth();
  const userId = user?.uid ?? null;

  const [playlists, setPlaylists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState(null); 

  const load = useCallback(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    getPlaylists(userId)
      .then((list) => !cancelled && setPlaylists(list))
      .catch((err) => !cancelled && setError(err))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(load, [load]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const run = useCallback(async (key, action, successText) => {
    setPending(key);
    setNotice(null);
    try {
      const result = await action();
      setNotice({ type: "success", text: typeof successText === "function" ? successText(result) : successText });
      return result;
    } catch (err) {
      setNotice({ type: "error", text: err.message });
      throw err;
    } finally {
      setPending(null);
    }
  }, []);

  const create = useCallback(
    (data) =>
      run("create", async () => {
        const playlist = await createPlaylist(userId, data);
        setPlaylists((list) => [playlist, ...list]);
        return playlist;
      }, (p) => `Playlist “${p.name}” created`),
    [run, userId],
  );

  const update = useCallback(
    (id, data) =>
      run(`update:${id}`, async () => {
        const playlist = await updatePlaylist(userId, id, data);
        setPlaylists((list) => list.map((p) => (p.id === id ? playlist : p)));
        return playlist;
      }, "Changes saved"),
    [run, userId],
  );

  const remove = useCallback(
    (id) =>
      run(`delete:${id}`, async () => {
        await deletePlaylist(userId, id);
        setPlaylists((list) => list.filter((p) => p.id !== id));
      }, "Playlist deleted"),
    [run, userId],
  );

  const smartMix = useCallback(
    (options, categories) =>
      run("mix", async () => {
        const result = await createSmartMix(userId, options, categories);
        setPlaylists((list) => [result.playlist, ...list]);
        return result;
      }, ({ playlist, summary }) =>
        `“${playlist.name}” is ready: ${summary.songs} songs, ${Math.round(summary.seconds / 60)} min`),
    [run, userId],
  );

  return {
    playlists, isLoading, error, retry: load,
    pending, notice, clearNotice: () => setNotice(null),
    create, update, remove, smartMix,
  };
}
