export default function CategoryBanner({ category, total, onBack }) {
  return (
    <header className="banner" style={{ "--tile-color": category.color }}>
      {category.cover && <img className="banner__img" src={category.cover} alt="" onError={(e) => e.currentTarget.remove()} />}
      <button type="button" className="banner__back" onClick={onBack}>
        ← All categories
      </button>
      <p className="banner__label">Category</p>
      <h1 className="banner__title">{category.title}</h1>
      <p className="banner__count">{total} songs</p>
    </header>
  );
}