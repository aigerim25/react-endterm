export function toPlayerSong(track) {
  return {
    id: track.id,
    title: track.title,
    artists: track.artist,
    albumTitle: track.album,
    cover: track.cover,
    audioUrl: track.audio,
    albumId: null, 
  };
}

export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${m}:${s}`;
}
