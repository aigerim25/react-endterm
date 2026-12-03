import { useEffect, useRef, useState } from "react";
import { usePlayer } from "../hooks/usePlayer";
import { useAuth } from "../hooks/useAuth";
import { validateAuthForm, PASSWORD_RULES } from "../utils/validateAuthForm";

export default function PreviewAuthModal() {
  const { current, previewEnded, isGuest, toggle } = usePlayer();
  const { login, signup, loginWithGoogle, pending, error, clearError } = useAuth();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState({ email: "", password: "", confirmPassword: "" });
  const [touched, setTouched] = useState(false);
  const dialogRef = useRef(null);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (previewEnded && isGuest) setOpen(true);
  }, [previewEnded, isGuest]);

  useEffect(() => {
    if (!open) return;
    firstInputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, mode]);

  function close() {
    setOpen(false);
    setTouched(false);
    clearError?.();
  }

  function switchMode(next) {
    setMode(next);
    setTouched(false);
    clearError?.();
  }

  const isSignup = mode === "signup";
  const errors = validateAuthForm(values, { isSignup });
  const show = (field) => touched && errors[field];

  async function afterSuccess(ok) {
    if (!ok) return;
    setOpen(false);
    setValues({ email: "", password: "", confirmPassword: "" });
    setTimeout(() => toggle(), 200);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length) return;
    const ok = isSignup
      ? await signup(values.email.trim(), values.password)
      : await login(values.email.trim(), values.password);
    afterSuccess(ok);
  }

  const change = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (error) clearError?.();
  };

  if (!open) return null;

  return (
    <div className="auth-modal__backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div
        ref={dialogRef}
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <button type="button" className="auth-modal__close" onClick={close} aria-label="Close">✕</button>

        <div className="auth-modal__art">
          {current?.cover && <img src={current.cover} alt="" />}
          <div className="auth-modal__art-text">
            <span className="auth-modal__badge">Preview ended</span>
            <strong>{current?.title ?? "Your song"}</strong>
            <span>{current?.artists ?? current?.artist ?? ""}</span>
          </div>
        </div>

        <div className="auth-modal__body">
          <h2 id="auth-modal-title">{isSignup ? "Create your account" : "Keep listening"}</h2>
          <p className="auth-modal__lead">
            {isSignup
              ? "Sign up for free to play full songs and save your playlists."
              : "Log in to play the full song. It will continue right where it stopped."}
          </p>

          <div className="auth-modal__tabs" role="tablist">
            <button type="button" role="tab" aria-selected={!isSignup} className={!isSignup ? "on" : ""} onClick={() => switchMode("login")}>
              Log in
            </button>
            <button type="button" role="tab" aria-selected={isSignup} className={isSignup ? "on" : ""} onClick={() => switchMode("signup")}>
              Sign up
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="auth-modal__form">
            <label className="auth-modal__field">
              <span>Email</span>
              <input
                ref={firstInputRef}
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={change("email")}
                aria-invalid={Boolean(show("email"))}
                placeholder="name@mail.com"
              />
              {show("email") && <small className="auth-modal__error">{errors.email}</small>}
            </label>

            <label className="auth-modal__field">
              <span>Password</span>
              <input
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={values.password}
                onChange={change("password")}
                aria-invalid={Boolean(show("password"))}
                placeholder={isSignup ? "8+ characters, a number and a symbol" : "Your password"}
              />
              {show("password") && <small className="auth-modal__error">{errors.password}</small>}
            </label>

            {isSignup && (
              <>
                <ul className="auth-modal__rules" aria-label="Password rules">
                  {PASSWORD_RULES.map((rule) => (
                    <li key={rule.id} className={rule.test(values.password) ? "ok" : ""}>
                      {rule.test(values.password) ? "✓" : "○"} {rule.label}
                    </li>
                  ))}
                </ul>
                <label className="auth-modal__field">
                  <span>Confirm password</span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={values.confirmPassword}
                    onChange={change("confirmPassword")}
                    aria-invalid={Boolean(show("confirmPassword"))}
                  />
                  {show("confirmPassword") && <small className="auth-modal__error">{errors.confirmPassword}</small>}
                </label>
              </>
            )}

            {error && <p className="auth-modal__server-error" role="alert">{error.message ?? String(error)}</p>}

            <button type="submit" className="auth-modal__submit" disabled={pending}>
              {pending ? "Please wait…" : isSignup ? "Sign up and play" : "Log in and play"}
            </button>
          </form>

          {loginWithGoogle && (
            <>
              <div className="auth-modal__or"><span>or</span></div>
              <button type="button" className="auth-modal__google" disabled={pending} onClick={async () => afterSuccess(await loginWithGoogle())}>
                <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                Continue with Google
              </button>
            </>
          )}

          <button type="button" className="auth-modal__later" onClick={close}>Maybe later</button>
        </div>
      </div>
    </div>
  );
}
