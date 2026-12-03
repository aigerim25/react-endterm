import { useCallback } from "react";
import TrackCard from "../components/TrackCard";
import TrackFilters from "../components/TrackFilters";
import SearchBox from "../components/SearchBox";
import CategoryTiles from "../components/CategoryTiles";
import CategoryBanner from "../components/CategoryBanner";
import Pagination from "../components/Pagination";
import { useTrackSearchParam } from "../hooks/useTrackSearchParam";
import { useTracks } from "../hooks/useTracks";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { usePlayer } from "../hooks/usePlayer";
import { toPlayerSong } from "../services/trackPlayer";

export default function Tracks() {
  const { params, apiQuery, update, reset, activeFilters, isBrowsing } = useTrackSearchParam();
  const options = useFilterOptions();
  const { tracks, total, page, totalPages, isLoading, isFirstLoad, error, retry, fromCache } =
    useTracks(isBrowsing ? null : apiQuery);
  const { current, isPlaying, playQueue, toggle } = usePlayer();

  const category = options.categories.find((c) => c.id === params.category);

  const handlePlay = useCallback(
    (track) => {
      if (current?.id === track.id) return toggle();
      playQueue(tracks.map(toPlayerSong), tracks.indexOf(track), {});
    },
    [current?.id, toggle, tracks, playQueue],
  );

  const goToPage = (p) => {
    update({ page: p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFilters = () =>
    update({ genre: "", decade: "", length: "", vocal: "", lyrics: "", lang: "", sort: "", order: "" });

  return (
    <div className="tracks-page">
      {category ? (
        <CategoryBanner category={category} total={total} onBack={reset} />
      ) : (
        <h1 className="tracks-page__title">Search</h1>
      )}

      <SearchBox value={params.q} onSearch={(q) => update({ q }, { replace: true })} />

      {isBrowsing ? (
        <section aria-labelledby="tiles-title">
          <h2 id="tiles-title" className="tracks-page__subtitle">Search by category</h2>
          <CategoryTiles categories={options.categories} onSelect={(id) => update({ category: id })} />
          <button type="button" className="tracks-page__all" onClick={() => update({ sort: "title", order: "asc" })}>
            Show all the songs →
          </button>
        </section>
      ) : (
        <>
          <TrackFilters
            params={params}
            options={options}
            onChange={update}
            onReset={category ? resetFilters : reset}
            activeFilters={activeFilters}
            hideCategory={Boolean(category)}
          />

          {!isFirstLoad && !error && !category && (
            <p className="tracks-page__count" aria-live="polite">
              Found: {total}
              {fromCache && " · saved data"}
            </p>
          )}

          {error && (
            <div className="state state--error" role="alert">
              <p>The songs could not be loaded: {error.message}</p>
              <button type="button" onClick={retry}>Retry</button>
            </div>
          )}

          {isFirstLoad && !error && (
            <div className="track-grid" aria-busy="true" aria-label="Loading">
              {Array.from({ length: Number(params.limit) }, (_, i) => (
                <div key={i} className="track-card track-card--skeleton" />
              ))}
            </div>
          )}

          {!isFirstLoad && !error && tracks.length === 0 && (
            <div className="state">
              <p>Nothing was found. Try changing the query or the filters.</p>
              <button type="button" onClick={reset}>Reset</button>
            </div>
          )}

          {!isFirstLoad && tracks.length > 0 && (
            <>
              <div className={`track-grid${isLoading ? " track-grid--loading" : ""}`} aria-busy={isLoading}>
                {tracks.map((track) => (
                  <TrackCard
                    key={track.id}
                    track={track}
                    isCurrent={current?.id === track.id}
                    isPlaying={isPlaying}
                    onPlay={handlePlay}
                  />
                ))}
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                limit={params.limit}
                onPageChange={goToPage}
                onLimitChange={(limit) => update({ limit })}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
