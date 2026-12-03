import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { usePlaylists } from "../hooks/useAlbum.js";
import { useDebounce } from "../hooks/useDebounce.js";
import AlbumsTile from "../components/AlbumsTile.jsx";

const LIMIT = 10; 
const GENRES = ["Alternative pop", "Dance Hits", "Retrowave", "Covers", "Soundtrack", "Pop", "Q-pop (Qazaq-pop)", "Rap"];
const DECADES = [1980, 2000, 2010, 2020];

function Albums() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const decade = searchParams.get("decade") || "";
  const sort = searchParams.get("sort") || "name";
  const page = Number(searchParams.get("page")) || 1;

  const query = new URLSearchParams({ search, genre, decade, sort, page, limit: LIMIT }).toString();
  const { albums, totalPages, loading, error } = usePlaylists(query);


  const [text, setText] = useState(search);
  const debouncedText = useDebounce(text, 400);
  useEffect(() => {
    if (debouncedText.trim() !== search) updateParam("search", debouncedText.trim());

  }, [debouncedText]);
  useEffect(() => {
    setText((current) => (current.trim() === search ? current : search)); 
  }, [search]);

  const activeFilters = [genre, decade].filter(Boolean).length;
  const hasAnything = search || activeFilters || sort !== "name";

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page"); 
    setSearchParams(next, { replace: key === "search" });
  }

  function goToPage(p) {
    updateParam("page", String(p));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="albums-page">
      <header className="albums-page__header">
        <h1>Albums</h1>
        <p className="muted">Collections picked by Verse</p>
      </header>

      <label className="search-box">
        <span className="visually-hidden">Search albums</span>
        <span className="search-box__icon" aria-hidden="true">⌕</span>
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search albums by title or artist" />
      </label>

      <section className="filters" aria-label="Filters and sorting">
        <div className="filters__bar">
          <button
            type="button"
            className={`filters__toggle${activeFilters ? " has-active" : ""}`}
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls="album-filters"
          >
            ☰ Filters{activeFilters ? ` (${activeFilters})` : ""}
          </button>

          <label className="filters__field">
            <span>Sort</span>
            <select value={sort} onChange={(e) => updateParam("sort", e.target.value)}>
              <option value="name">Title A–Z</option>
              <option value="name-desc">Title Z–A</option>
              <option value="year-desc">Newest first</option>
              <option value="year">Oldest first</option>
              <option value="songs-desc">Most songs</option>
            </select>
          </label>

          {hasAnything && (
            <button type="button" className="filters__reset" onClick={() => setSearchParams({})}>
              Reset
            </button>
          )}
        </div>

        {filtersOpen && (
          <div className="filters__grid" id="album-filters">
            <label className="filters__field">
              <span>Genre</span>
              <select value={genre} onChange={(e) => updateParam("genre", e.target.value)}>
                <option value="">All genres</option>
                {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
            <label className="filters__field">
              <span>Decade</span>
              <select value={decade} onChange={(e) => updateParam("decade", e.target.value)}>
                <option value="">All years</option>
                {DECADES.map((d) => <option key={d} value={d}>{d}s</option>)}
              </select>
            </label>
          </div>
        )}
      </section>

      {error && (
        <div className="state state--error" role="alert">
          <p>Could not load albums: {error}</p>
        </div>
      )}

      {loading && !error && (
        <div className="album-grid" aria-busy="true" aria-label="Loading">
          {Array.from({ length: LIMIT }, (_, i) => <div key={i} className="album-tile album-tile--skeleton" />)}
        </div>
      )}

      {!loading && !error && albums.length === 0 && (
        <div className="state">
          <p>No albums found. Try another search or reset the filters.</p>
          <button type="button" onClick={() => setSearchParams({})}>Reset all</button>
        </div>
      )}

      {!loading && !error && albums.length > 0 && (
        <div className="album-grid">
          {albums.map((album) => <AlbumsTile key={album.id} album={album} />)}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)}>← Prev</button>
          <ol className="pagination__pages">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <li key={p}>
                <button
                  type="button"
                  className={p === page ? "active" : ""}
                  aria-current={p === page ? "page" : undefined}
                  onClick={() => goToPage(p)}
                >
                  {p}
                </button>
              </li>
            ))}
          </ol>
          <button type="button" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>Next →</button>
        </nav>
      )}
    </div>
  );
}

export default Albums;
