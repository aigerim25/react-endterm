export default function Notice({ notice, onClose }) {
  if (!notice) return null;
  return (
    <div className={`notice notice--${notice.type}`} role={notice.type === "error" ? "alert" : "status"} aria-live="polite">
      <span>{notice.type === "success" ? "✓" : "!"} {notice.text}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Close message">✕</button>
      )}
    </div>
  );
}
