import { useCallback, useState } from "react";
import { useAuth } from "./useAuth";
import { getPlaylists, addTrackToPlaylist, createPlaylist } from "../services/playlistsApi";

export function useAddToPlaylist(trackId) {
  const { user } = useAuth();
  const userId = user?.uid ?? null;
  const [playlists, setPlaylists] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      setPlaylists(await getPlaylists(userId));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const add = useCallback(
    async (playlist) => {
      setPending(playlist.id);
      try {
        const updated = await addTrackToPlaylist(userId, playlist.id, trackId);
        setPlaylists((list) => list.map((p) => (p.id === updated.id ? updated : p)));
        setMessage({ type: "success", text: `Added to “${playlist.name}”` });
      } catch (err) {
        setMessage({ type: "error", text: err.message });
      } finally {
        setPending(null);
      }
    },
    [userId, trackId],
  );

  const createWithTrack = useCallback(
    async (name) => {
      setPending("new");
      try {
        const playlist = await createPlaylist(userId, { name, trackIds: [trackId] });
        setPlaylists((list) => [playlist, ...(list ?? [])]);
        setMessage({ type: "success", text: `Created “${playlist.name}”` });
        return true;
      } catch (err) {
        setMessage({ type: "error", text: err.message });
        return false;
      } finally {
        setPending(null);
      }
    },
    [userId, trackId],
  );

  return { playlists, isLoading, pending, message, load, add, createWithTrack };
}
