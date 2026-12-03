import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { usePlaylist } from "../hooks/usePlaylist";
import { usePlayer } from "../hooks/usePlayer";
import { toPlayerSong, formatDuration } from "../services/trackPlayer";
import PlaylistForm from "../components/PlaylistForm";
import ConfirmButton from "../components/ConfirmButton";
import Notice from "../components/Notice";

export default function PlaylistDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { playlist, isLoading, error, notFound, retry, pending, notice, rename, removeTrack, remove } = usePlaylist(id);
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  const [editing, setEditing] = useState(false);

  if (isLoading) return <div className="panel pl-hero--skeleton" aria-busy="true" />;

  if (notFound) {
    return (
      <div className="state">
        <h1>Playlist not found</h1>
        <p>It may have been deleted.</p>
        <Link to="/playlists">← All playlists</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state state--error" role="alert">
        <p>Could not load the playlist: {error.message}</p>
        <button type="button" className="btn" onClick={retry}>Try again</button>
      </div>
    );
  }

  const { tracks } = playlist;
  const totalSeconds = tracks.reduce((sum, t) => sum + t.duration, 0);
  const queue = tracks.map(toPlayerSong);
  const playAt = (index) => playQueue(queue, index, { title: playlist.name });

  const handleDelete = async () => {
    await remove();
    navigate("/playlists", { replace: true });
  };

  return (
    <div className="playlist-page">
      <Link to="/playlists" className="back-link">← All playlists</Link>

      {state?.justMixed && playlist.source === "smart-mix" && (
        <div className="notice notice--success" role="status">
          ✨ Smart Mix is ready: {tracks.length} songs, {Math.round(totalSeconds / 60)} min, {new Set(tracks.map((t) => t.artist)).size} artists
        </div>
      )}
      <Notice notice={notice} />

      <header className="pl-hero">
        <div className="pl-hero__art" aria-hidden="true">
          {tracks.slice(0, 4).map((t) => <img key={t.id} src={t.cover} alt="" />)}
          {tracks.length === 0 && <span>♫</span>}
        </div>

        <div className="pl-hero__info">
          <p className="pl-hero__label">{playlist.source === "smart-mix" ? "Smart Mix" : "Playlist"}</p>
          {editing ? (
            <PlaylistForm
              initial={{ name: playlist.name, description: playlist.description }}
              currentId={playlist.id}
              submitText="Save"
              pending={pending === "update"}
              onSubmit={async (values) => {
                await rename(values);
                setEditing(false);
              }}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <>
              <h1 className="pl-hero__title">{playlist.name}</h1>
              {playlist.description && <p className="muted">{playlist.description}</p>}
              <p className="muted">
                {tracks.length} {tracks.length === 1 ? "song" : "songs"} · {formatDuration(totalSeconds)}
              </p>
              <div className="pl-hero__actions">
                <button type="button" className="btn btn--primary" onClick={() => playAt(0)} disabled={!tracks.length}>
                  ▶ Play all
                </button>
                <button type="button" className="btn" onClick={() => setEditing(true)}>✎ Edit</button>
                <ConfirmButton onConfirm={handleDelete} disabled={pending === "delete"}>🗑 Delete</ConfirmButton>
              </div>
            </>
          )}
        </div>
      </header>

      {tracks.length === 0 ? (
        <div className="state">
          <p>This playlist is empty.</p>
          <Link to="/tracks" className="btn btn--primary">Find songs</Link>
        </div>
      ) : (
        <ol className="pl-tracks">
          {tracks.map((t, i) => {
            const isCurrent = current?.id === t.id;
            return (
              <li key={t.id} className={isCurrent ? "is-current" : ""}>
                <button
                  type="button"
                  className="pl-tracks__play"
                  onClick={() => (isCurrent ? toggle() : playAt(i))}
                  aria-label={isCurrent && isPlaying ? `Pause ${t.title}` : `Play ${t.title}`}
                >
                  {isCurrent && isPlaying ? "❚❚" : i + 1}
                </button>
                <img src={t.cover} alt="" width="44" height="44" loading="lazy" />
                <div className="pl-tracks__info">
                  <Link to={`/tracks/${t.id}`}>{t.title}</Link>
                  <span className="muted">{t.artist}</span>
                </div>
                <span className="muted pl-tracks__time">{formatDuration(t.duration)}</span>
                <button
                  type="button"
                  className="pl-tracks__remove"
                  onClick={() => removeTrack(t.id)}
                  disabled={pending === `remove:${t.id}`}
                  aria-label={`Remove ${t.title} from playlist`}
                  title="Remove"
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
