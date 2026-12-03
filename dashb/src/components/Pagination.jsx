import { PAGE_SIZES } from "../services/tracksApi";
function pageNumbers(page, totalPages) {
  const pages = new Set([1, totalPages]);
  for (let p = page - 2; p <= page + 2; p++) if (p >= 1 && p <= totalPages) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…" + p);
    result.push(p);
  });
  return result;
}

export default function Pagination({ page, totalPages, limit, onPageChange, onLimitChange }) {
  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        ← Prev
      </button>

      <ol className="pagination__pages">
        {pageNumbers(page, totalPages).map((p) =>
          typeof p === "string" ? (
            <li key={p} aria-hidden="true">…</li>
          ) : (
            <li key={p}>
              <button
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? "page" : undefined}
                className={p === page ? "active" : ""}
              >
                {p}
              </button>
            </li>
          ),
        )}
      </ol>

      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
        Next →
      </button>

      <label className="pagination__size">
        On page
        <select value={limit} onChange={(e) => onLimitChange(e.target.value)}>
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>
      </label>
    </nav>
  );
}
