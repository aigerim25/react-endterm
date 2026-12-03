import { useState } from "react";

const LANG_NAMES = { en: "English", fr: "French", es: "Spanish", de: "Dutch", it: "Italian", ru: "Russia" };

function Select({ label, value, onChange, children }) {
  return (
    <label className="filters__field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}

export default function TrackFilters({ params, options, onChange, onReset, activeFilters, hideCategory }) {
  const [open, setOpen] = useState(false);
  const set = (key) => (value) => onChange({ [key]: value });

  return (
    <section className="filters" aria-label="Filter and sort">
      <div className="filters__bar">
        <button
          type="button"
          className={`filters__toggle${activeFilters ? " has-active" : ""}`}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="filters-panel"
        >
          ☰ Filters{activeFilters ? ` (${activeFilters})` : ""}
        </button>

        <Select label="Sort" value={params.sort} onChange={set("sort")}>
          <option value="popular">By popularity</option>
          <option value="title">By name</option>
          <option value="year">By years</option>
          <option value="duration">By duration</option>
        </Select>

        <button
          type="button"
          className="filters__order"
          onClick={() => onChange({ order: params.order === "asc" ? "desc" : "asc" })}
        >
          {params.order === "asc" ? "↑ In ascending order" : "↓ In descending order"}
        </button>

        {activeFilters > 0 && (
          <button type="button" className="filters__reset" onClick={onReset}>
            Reset
          </button>
        )}
      </div>

      {open && (
      <div className="filters__grid" id="filters-panel">
        {!hideCategory && (
        <Select label="Category" value={params.category} onChange={set("category")}>
          <option value="">All</option>
          {options.categories.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </Select>
        )}
        <Select label="Genre" value={params.genre} onChange={set("genre")}>
          <option value="">All</option>
          {options.genres.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </Select>

        <Select label="Decade" value={params.decade} onChange={set("decade")}>
          <option value="">All</option>
          {options.decades.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>

        <Select label="Length" value={params.length} onChange={set("length")}>
          <option value="">Any</option>
          <option value="short">Up to 3 minutes</option>
          <option value="medium">3-5 minutes</option>
          <option value="long">More than 5 minutes</option>
        </Select>

        <Select label="Vocal" value={params.vocal} onChange={set("vocal")}>
          <option value="">No matter</option>
          <option value="vocal">With vocal</option>
          <option value="instrumental">Instrumental</option>
        </Select>

        <Select label="Language" value={params.lang} onChange={set("lang")}>
          <option value="">Any</option>
          {options.languages.map((l) => (
            <option key={l} value={l}>{LANG_NAMES[l] ?? l}</option>
          ))}
        </Select>

        <label className="filters__check">
          <input
            type="checkbox"
            checked={params.lyrics === "1"}
            onChange={(e) => onChange({ lyrics: e.target.checked ? "1" : "" })}
          />
          Only with lyrics
        </label>
      </div>

      )}
    </section>
  );
}
