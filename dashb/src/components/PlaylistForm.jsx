import { useState } from "react";
import { validatePlaylist, NAME_MAX, DESCRIPTION_MAX } from "../services/playlistsApi";

export default function PlaylistForm({ initial = { name: "", description: "" }, existing = [], currentId = null, submitText = "Create", pending, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});

  const errors = { ...validatePlaylist(values, existing, currentId), ...serverErrors };
  const showError = (field) => (touched[field] || touched.submit) && errors[field];

  const change = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setServerErrors({});
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ submit: true });
    if (Object.keys(validatePlaylist(values, existing, currentId)).length) return;
    try {
      await onSubmit(values);
    } catch (err) {
      if (err.fields) setServerErrors(err.fields);
    }
  }

  return (
    <form className="pl-form" onSubmit={handleSubmit} noValidate>
      <label className="pl-form__field">
        <span>Name</span>
        <input
          value={values.name}
          onChange={change("name")}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          maxLength={NAME_MAX + 10}
          placeholder="e.g. Night drive"
          aria-invalid={Boolean(showError("name"))}
          aria-describedby="pl-name-error"
          autoFocus
        />
        <small id="pl-name-error" className="pl-form__error">{showError("name") || ""}</small>
      </label>

      <label className="pl-form__field">
        <span>Description <em>(optional)</em></span>
        <textarea
          rows={2}
          value={values.description}
          onChange={change("description")}
          onBlur={() => setTouched((t) => ({ ...t, description: true }))}
          aria-invalid={Boolean(showError("description"))}
          aria-describedby="pl-desc-error"
        />
        <small id="pl-desc-error" className={showError("description") ? "pl-form__error" : "pl-form__hint"}>
          {showError("description") || `${values.description.length}/${DESCRIPTION_MAX}`}
        </small>
      </label>

      <div className="pl-form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? "Saving…" : submitText}
        </button>
        {onCancel && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
