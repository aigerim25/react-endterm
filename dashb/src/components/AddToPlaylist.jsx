import { useEffect, useRef, useState } from "react";
import { useAddToPlaylist } from "../hooks/useAddToPlaylist";

export default function AddToPlaylist({ trackId, compact = false }) {
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const { playlists, isLoading, pending, message, load, add, createWithTrack } = useAddToPlaylist(trackId);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggleMenu = () => {
    if (!open) load();
    setOpen((o) => !o);
  };

  async function handleCreate(e) {
    e.preventDefault();
    if (await createWithTrack(newName)) setNewName("");
  }

  return (
    <div className="add-pl" ref={ref}>
      <button
        type="button"
        className={compact ? "add-pl__btn add-pl__btn--icon" : "btn"}
        onClick={toggleMenu}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Add to playlist"
        title="Add to playlist"
      >
        {compact ? "+" : "+ Add to playlist"}
      </button>

      {open && (
        <div className="add-pl__menu" role="menu">
          <p className="add-pl__title">Add to playlist</p>
          {isLoading && <p className="add-pl__muted">Loading…</p>}
          {!isLoading && playlists?.length === 0 && <p className="add-pl__muted">No playlists yet</p>}
          {!isLoading &&
            playlists?.map((p) => {
              const has = p.trackIds.includes(trackId);
              return (
                <button key={p.id} type="button" role="menuitem" className="add-pl__item" disabled={has || pending === p.id} onClick={() => add(p)}>
                  <span>{p.name}</span>
                  <small>{has ? "✓ added" : pending === p.id ? "…" : `${p.trackIds.length} songs`}</small>
                </button>
              );
            })}

          <form className="add-pl__new" onSubmit={handleCreate}>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New playlist name" aria-label="New playlist name" />
            <button type="submit" className="btn btn--primary" disabled={pending === "new" || newName.trim().length < 2}>
              Create
            </button>
          </form>

          {message && <p className={`add-pl__msg add-pl__msg--${message.type}`} role="status">{message.text}</p>}
        </div>
      )}
    </div>
  );
}
