export default function CategoryTiles({ categories, onSelect }) {
  return (
    <div className="tiles">
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          className="tile"
          style={{ "--tile-color": c.color }}
          onClick={() => onSelect(c.id)}
        >
          {c.cover && <img className="tile__img" src={c.cover} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} />}
          <span className="tile__title">{c.title}</span>
          <span className="tile__count">{c.count} songs</span>
        </button>
      ))}
    </div>
  );
}