import { useState } from "react";
import { MIX_LENGTHS } from "../services/playlistsApi";

export default function SmartMixForm({ categories, pending, onSubmit, onCancel }) {
  const [selected, setSelected] = useState([]);
  const [minutes, setMinutes] = useState(30);
  const [onlyLyrics, setOnlyLyrics] = useState(false);
  const [variety, setVariety] = useState(true);
  const [error, setError] = useState("");

  const toggle = (id) => {
    setError("");
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  };

  function handleSubmit(e) {
    e.preventDefault();
    if (selected.length === 0) {
      setError("Choose at least one category");
      return;
    }
    onSubmit({ categories: selected, minutes, onlyLyrics, maxPerArtist: variety ? 2 : 99 }).catch(() => {});
  }

  return (
    <form className="pl-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="pl-form__fieldset">
        <legend>Mood</legend>
        <div className="chips">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip${selected.includes(c.id) ? " chip--on" : ""}`}
              style={{ "--chip-color": c.color }}
              aria-pressed={selected.includes(c.id)}
              onClick={() => toggle(c.id)}
            >
              {c.title}
            </button>
          ))}
        </div>
        {error && <small className="pl-form__error" role="alert">{error}</small>}
      </fieldset>

      <fieldset className="pl-form__fieldset">
        <legend>Length</legend>
        <div className="segmented">
          {MIX_LENGTHS.map((m) => (
            <label key={m} className={minutes === m ? "on" : ""}>
              <input type="radio" name="minutes" value={m} checked={minutes === m} onChange={() => setMinutes(m)} />
              {m} min
            </label>
          ))}
        </div>
      </fieldset>

      <label className="pl-form__check">
        <input type="checkbox" checked={onlyLyrics} onChange={(e) => setOnlyLyrics(e.target.checked)} />
        Only songs with lyrics
      </label>
      <label className="pl-form__check">
        <input type="checkbox" checked={variety} onChange={(e) => setVariety(e.target.checked)} />
        Max 2 songs per artist
      </label>

      <div className="pl-form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? "Mixing…" : "✨ Generate playlist"}
        </button>
        {onCancel && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
