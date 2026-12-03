import SongRow from './SongRow'
import { usePlayer } from '../hooks/usePlayer'


function AlbumDetails({albumId, title, artists, cover, songs, onClose, addToLikedSongs, likedSongs, removeFromLikedSongs, genre, year, tagline}) {
    const player = usePlayer()
    const isThisAlbum = player.current?.albumTitle === title
    const isPlayingThisAlbum = isThisAlbum && player.isPlaying

    function playFrom(index) {
        player.playQueue(songs, index, { title, artists, cover })
    }

    function handlePlayAlbum() {
        if (isThisAlbum) player.toggle()
        else playFrom(0)
    }
    
    function handlePlaySong(song, index) {
        const isCurrent = isThisAlbum && player.current?.id === song.id
        if (isCurrent) player.toggle()
        else playFrom(index)
    }

    return (
        <section className="album-details">
            <div className="album-details-with-photo">
                <img src={cover} alt={`${title} cover`} className="img"/>
                <div className="album-info">
                    <h3>{title}</h3>
                    <p>{artists}</p>
                    <span className="genre-year">{genre} • {year}</span>
                    <p className="tagline">{tagline}</p>
                    <div className="album-actions">
                        <button
                            type="button"
                            className={`round-play${isPlayingThisAlbum ? ' is-playing' : ''}`}
                            onClick={handlePlayAlbum}
                            disabled={songs.length === 0}
                            aria-label={isPlayingThisAlbum ? `Pause ${title}` : `Play ${title}`}
                        >
                            {isPlayingThisAlbum ? (
                                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
                            ) : (
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>
                            )}
                        </button>
                        <span className="album-actions__label">
                            {isPlayingThisAlbum ? 'Playing' : `${songs.length} songs`}
                        </span>
                    </div>
                </div>
            </div>
            <div className="subtitles">
                <span></span>
                <p>Song</p>
                <p>Artists</p>
                <p>Album</p>
                <p>Time</p>
                <span></span>
            </div>
            <div className="song-list">
                {songs.map((song, index) => {
                    const isCurrent = isThisAlbum && player.current?.id === song.id
                    return (
                        <div
                            key={song.id}
                            className={isCurrent ? 'song-item song-item--current' : 'song-item'}
                            onDoubleClick={() => playFrom(index)}
                        >
                            <SongRow
                                index={index}
                                title={song.title}
                                albumTitle={title}
                                albumArtists={artists}
                                duration={song.duration}
                                addToLikedSongs={addToLikedSongs}
                                song={song}
                                likedSongs={likedSongs}
                                removeFromLikedSongs={removeFromLikedSongs}
                                isCurrent={isCurrent}
                                isPlaying={isCurrent && player.isPlaying}
                                onPlay={() => handlePlaySong(song, index)}
                            />
                        </div>
                    )
                })}
            </div>
            <button className="close-button" onClick={onClose}>← Back</button>
        </section>
    )
}
export default AlbumDetails;
