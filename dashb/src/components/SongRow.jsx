import { useState } from 'react'

function SongRow ({ index, title, song, likedSongs, addToLikedSongs, removeFromLikedSongs, isCurrent, isPlaying, onPlay }) {
    const isFavorite = likedSongs.some(item => item.id === song.id)
    const [isMenu, setIsMenu] = useState(false)

    function toggleFavorite() {
        if (isFavorite) removeFromLikedSongs(song)
        else addToLikedSongs(song)
        setIsMenu(false)
    }

    return (
        <section className="song-lists">
            <div className="song-rows">
                <button
                    type="button"
                    className="index song-play"
                    onClick={onPlay}
                    aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
                >
                    <span className="song-play__number">
                        {isCurrent ? (
                            <span className={`eq${isPlaying ? '' : ' eq--paused'}`} aria-hidden="true"><i/><i/><i/></span>
                        ) : index + 1}
                    </span>
                    <span className="song-play__icon" aria-hidden="true">{isPlaying ? '❚❚' : '▶'}</span>
                </button>
                <p className="song-title">{title}</p>
                <span>{song.artist}</span>
                <span>{song.album}</span>
                <span>{song.duration}</span>
                <div className="heart-dots">
                    <button
                        type="button"
                        className="favorite-button"
                        onClick={toggleFavorite}
                        aria-label={isFavorite ? 'Remove from liked songs' : 'Add to liked songs'}
                        aria-pressed={isFavorite}
                    >
                        {isFavorite ? "♥" : "♡"}
                    </button>
                    <button type="button" className="dots-button" onClick={() => setIsMenu(!isMenu)} aria-label="More" aria-expanded={isMenu}>
                        •••
                    </button>
                    {isMenu && (
                        <div className="song-details">
                            <button type="button" className="fav-playlist" onClick={() => { onPlay(); setIsMenu(false) }}>
                                ▶ Play
                            </button>
                            <button type="button" className="fav-playlist" onClick={toggleFavorite}>
                                {isFavorite ? '♡ Remove from favorites' : '♥ Add to favorites'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}
export default SongRow;
