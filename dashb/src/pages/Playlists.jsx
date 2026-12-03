import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePlaylists } from "../hooks/usePlaylists";
import { useFilterOptions } from "../hooks/useFilterOptions";
import PlaylistForm from "../components/PlaylistForm";
import SmartMixForm from "../components/SmartMixForm";
import Notice from "../components/Notice";

export default function Playlists() {
  const { playlists, isLoading, error, retry, pending, notice, clearNotice, create, smartMix } = usePlaylists();
  const { categories } = useFilterOptions();
  const [mode, setMode] = useState(null); 
  const navigate = useNavigate();

  const handleCreate = async (values) => {
    const playlist = await create(values);
    setMode(null);
    navigate(`/playlists/${playlist.id}`);
  };

  const handleMix = async (options) => {
    const { playlist } = await smartMix(options, categories);
    setMode(null);
    navigate(`/playlists/${playlist.id}`, { state: { justMixed: true } });
  };

  return (
    <div className="playlists-page">
      <header className="playlists-page__header">
        <div>
          <h1>Your playlists</h1>
          <p className="muted">Create your own or let Smart Mix build one for you.</p>
        </div>
        <div className="playlists-page__actions">
          <button type="button" className="btn btn--primary" onClick={() => setMode(mode === "new" ? null : "new")} aria-expanded={mode === "new"}>
            + New playlist
          </button>
          <button type="button" className="btn btn--mix" onClick={() => setMode(mode === "mix" ? null : "mix")} aria-expanded={mode === "mix"}>
            ✨ Smart Mix
          </button>
        </div>
      </header>

      <Notice notice={notice} onClose={clearNotice} />

      {mode === "new" && (
        <section className="panel" aria-labelledby="new-title">
          <h2 id="new-title">New playlist</h2>
          <PlaylistForm existing={playlists} pending={pending === "create"} onSubmit={handleCreate} onCancel={() => setMode(null)} />
        </section>
      )}

      {mode === "mix" && (
        <section className="panel panel--mix" aria-labelledby="mix-title">
          <h2 id="mix-title">✨ Smart Mix</h2>
          <p className="muted">Pick a mood and a length. We will choose matching songs, mix artists and save it as a new playlist.</p>
          <SmartMixForm categories={categories} pending={pending === "mix"} onSubmit={handleMix} onCancel={() => setMode(null)} />
        </section>
      )}

      {error && (
        <div className="state state--error" role="alert">
          <p>Could not load playlists: {error.message}</p>
          <button type="button" className="btn" onClick={retry}>Try again</button>
        </div>
      )}

      {isLoading && !error && (
        <div className="pl-grid" aria-busy="true">
          {[1, 2, 3].map((i) => <div key={i} className="pl-card pl-card--skeleton" />)}
        </div>
      )}

      {!isLoading && !error && playlists.length === 0 && (
        <div className="state">
          <p>You have no playlists yet.</p>
          <p className="muted">Start with “+ New playlist”, try “✨ Smart Mix”, or add songs from Search.</p>
        </div>
      )}

      {!isLoading && playlists.length > 0 && (
        <div className="pl-grid">
          {playlists.map((p) => (
            <Link key={p.id} to={`/playlists/${p.id}`} className="pl-card">
              <span className="pl-card__art" aria-hidden="true">{p.source === "smart-mix" ? "✨" : "♫"}</span>
              <span className="pl-card__name">{p.name}</span>
              <span className="pl-card__meta">
                {p.trackIds.length} {p.trackIds.length === 1 ? "song" : "songs"}
                {p.source === "smart-mix" && " · Smart Mix"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
