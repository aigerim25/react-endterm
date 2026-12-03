import { memo } from "react";
import { Link } from "react-router";

function AlbumsTile({ album, onPlay, isPlaying = false }) {
  const songs = album.songs?.length ?? 0;
  return (
    <article className="album-tile">
      <div className="album-tile__cover">
        <Link to={`/albums/${album.id}`} tabIndex={-1} aria-hidden="true" className="album-tile__cover-link">
          {album.cover ? <img src={album.cover} alt="" loading="lazy" /> : <span className="album-tile__placeholder">♪</span>}
        </Link>
        {onPlay && (
          <button
            type="button"
            className={`album-tile__play${isPlaying ? " visible" : ""}`}
            onClick={() => onPlay(album)}
            disabled={!songs}
            aria-label={isPlaying ? `Pause ${album.title}` : `Play ${album.title}`}
          >
            {isPlaying ? "❚❚" : "▶"}
          </button>
        )}
      </div>
      <Link to={`/albums/${album.id}`} className="album-tile__link">
        <h3 className="album-tile__title" title={album.title}>{album.title}</h3>
        <p className="album-tile__artists">{album.artists}</p>
        <p className="album-tile__meta">
          {[album.year, album.genre, songs ? `${songs} songs` : null].filter(Boolean).join(" · ")}
        </p>
      </Link>
    </article>
  );
}

export default memo(AlbumsTile);
