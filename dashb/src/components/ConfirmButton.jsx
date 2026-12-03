import { useState } from "react";

export default function ConfirmButton({ onConfirm, children, confirmText = "Yes, delete", disabled, className = "" }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className={`btn btn--danger-ghost ${className}`} onClick={() => setAsking(true)} disabled={disabled}>
        {children}
      </button>
    );
  }
  return (
    <span className="confirm" role="group" aria-label="Confirm delete">
      <span>Sure?</span>
      <button type="button" className="btn btn--danger" onClick={() => { setAsking(false); onConfirm(); }} disabled={disabled}>
        {confirmText}
      </button>
      <button type="button" className="btn" onClick={() => setAsking(false)}>Cancel</button>
    </span>
  );
}
