import { Link, useParams, useNavigate } from "react-router";
import { useTrack } from "../hooks/useTrack";
import { usePlayer } from "../hooks/usePlayer";
import { toPlayerSong, formatDuration } from "../services/trackPlayer";
import Lyrics from "../components/Lyrics";
import AddToPlaylist from "../components/AddToPlaylist";

const SPEED = { verylow: "Very slow", low: "Slow", medium: "Medium", high: "Fast", veryhigh: "Very fast" };
const LANG = { en: "English", fr: "French", es: "Spanish", de: "German", it: "Italian", ru: "Russian" };

export default function TrackDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { track, isLoading, error, notFound, retry } = useTrack(id);
  const { current, isPlaying, currentTime, duration, playQueue, toggle, seek } = usePlayer();

  if (isLoading) {
    return (
      <div className="track-details" aria-busy="true">
        <div className="track-hero track-hero--skeleton" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="state">
        <h1>Song not found</h1>
        <p>The link may be outdated or contain a typo.</p>
        <Link to="/tracks">← Back to search</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state state--error" role="alert">
        <p>Could not load the song: {error.message}</p>
        <button type="button" onClick={retry}>Try again</button>
      </div>
    );
  }

  const isCurrent = current?.id === track.id;
  const progress = isCurrent && duration ? currentTime / duration : null;

  const fields = [
    ["Artist", track.artist],
    ["Album", track.album],
    ["Released", new Date(track.releaseDate).toLocaleDateString("en-GB")],
    ["Duration", formatDuration(track.duration)],
    ["Genres", track.genres.join(", ") || "—"],
    ["Mood", track.moodTags.join(", ") || "—"],
    ["Instruments", track.instruments.join(", ") || "—"],
    ["Vocals", track.vocal ? "With vocals" : "Instrumental"],
    ["Language", LANG[track.language] ?? track.language ?? "—"],
    ["Tempo", SPEED[track.speed] ?? "—"],
    ["Plays", track.listens.toLocaleString("en-US")],
  ];

  return (
    <div className="track-details">
      <button type="button" className="track-details__back" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <header className="track-hero">
        <img className="track-hero__cover" src={track.cover} alt={`${track.title} cover`} />
        <div className="track-hero__info">
          <p className="track-hero__label">Song</p>
          <h1 className="track-hero__title">{track.title}</h1>
          <p className="track-hero__artist">{track.artist} · {track.year}</p>
          <div className="track-hero__actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => (isCurrent ? toggle() : playQueue([toPlayerSong(track)], 0, {}))}
            >
              {isCurrent && isPlaying ? "❚❚ Pause" : "▶ Play"}
            </button>
            <AddToPlaylist trackId={track.id} />
          </div>
        </div>
      </header>

      <div className="track-details__body">
        <section className="track-details__lyrics" aria-labelledby="lyrics-title">
          <h2 id="lyrics-title">Lyrics</h2>
          {track.lyrics && <p className="lyrics__hint">Tap a line to jump to it</p>}
          {track.lyrics ? (
            <Lyrics
              text={track.lyrics}
              progress={progress}
              duration={isCurrent && duration ? duration : track.duration}
              onSeekLine={(seconds) => {
                if (!isCurrent) playQueue([toPlayerSong(track)], 0, {});
                setTimeout(() => seek(seconds), isCurrent ? 0 : 300);
              }}
            />
          ) : (
            <p className="muted">This song has no lyrics.</p>
          )}
        </section>

        <aside className="track-details__facts" aria-label="About the song">
          <h2>About</h2>
          <dl>
            {fields.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="track-details__license">
            Licensed under{" "}
            <a href={track.license} target="_blank" rel="noreferrer">Creative Commons</a>,{" "}
            <a href={track.shareUrl} target="_blank" rel="noreferrer">view on Jamendo</a>.
          </p>
        </aside>
      </div>
    </div>
  );
}
