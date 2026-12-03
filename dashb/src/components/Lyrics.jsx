import { useEffect, useMemo, useRef } from "react";

export default function Lyrics({ text, progress, duration, onSeekLine }) {
  const lines = useMemo(() => text.split("\n").map((l) => l.trim()), [text]);
  const sung = useMemo(
    () => lines.map((line, i) => (line ? i : -1)).filter((i) => i >= 0),
    [lines],
  );

  const live = progress != null;
  const activePos = live ? Math.min(sung.length - 1, Math.floor(progress * sung.length)) : -1;
  const activeIndex = activePos >= 0 ? sung[activePos] : -1;

  const boxRef = useRef(null);
  const activeRef = useRef(null);
  useEffect(() => {
    const box = boxRef.current;
    const line = activeRef.current;
    if (!box || !line) return;
    box.scrollTo({ top: line.offsetTop - box.clientHeight / 2 + line.clientHeight / 2, behavior: "smooth" });
  }, [activeIndex]);

  return (
    <div ref={boxRef} className={`lyrics${live ? " lyrics--live" : ""}`}>
      {lines.map((line, i) => {
        if (!line) return <div key={i} className="lyrics__gap" />;
        const pos = sung.indexOf(i);
        const state = i === activeIndex ? "active" : live && pos < activePos ? "past" : "";
        return (
          <button
            key={i}
            type="button"
            ref={i === activeIndex ? activeRef : null}
            className={`lyrics__line ${state}`}
            onClick={() => onSeekLine?.((pos / sung.length) * (duration || 0))}
            aria-current={i === activeIndex ? "true" : undefined}
          >
            {line}
          </button>
        );
      })}
    </div>
  );
}
