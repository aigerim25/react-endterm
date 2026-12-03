import { memo } from "react";
import { Link } from "react-router";
import { formatDuration } from "../services/trackPlayer";

function TrackCard({ track, isCurrent, isPlaying, onPlay }) {
  return (
    <article className={`track-card${isCurrent ? " track-card--current" : ""}`}>
      <div className="track-card__cover">
        <img src={track.cover} alt="" loading="lazy" width="300" height="300" />
        <button
          type="button"
          className="track-card__play"
          onClick={() => onPlay(track)}
          aria-label={isCurrent && isPlaying ? `Pause: ${track.title}` : `Play: ${track.title}`}
        >
          {isCurrent && isPlaying ? "❚❚" : "▶"}
        </button>
      </div>

      <Link to={`/tracks/${track.id}`} className="track-card__title" title={track.title}>
        {track.title}
      </Link>
      <p className="track-card__artist">{track.artist}</p>

      <div className="track-card__meta">
        <span>{track.year}</span>
        <span>{formatDuration(track.duration)}</span>
        {track.hasLyrics && <span className="track-card__chip">Lyrics</span>}
      </div>
    </article>
  );
}

export default memo(TrackCard);
