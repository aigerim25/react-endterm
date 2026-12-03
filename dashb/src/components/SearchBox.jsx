import { useEffect, useState } from "react"
import { useDebounce } from "../hooks/useDebounce"

export default function SearchBox({ value, onSearch }) {
  const [text, setText] = useState(value);
  const debouncedText = useDebounce(text, 400);

  useEffect(() => {
    if (debouncedText.trim() !== value) onSearch(debouncedText.trim());
  }, [debouncedText]);

  useEffect(() => {
    setText((current) => (current.trim() === value ? current : value));
  }, [value]);

  return (
    <label className="search-box">
      <span className="visually-hidden">Search</span>
      <span className="search-box__icon" aria-hidden="true">⌕</span>
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Song, artist or lyrics"
      />
    </label>
  );
}
