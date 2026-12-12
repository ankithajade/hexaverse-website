import { useId } from 'react';

/** Labelled form control with hint, error and character count. */
export function Field({ label, hint, error, required, children, count, max, optional }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <div className="field__top">
        <label className="field__label" htmlFor={id}>
          {label}
          {required && <span className="req" aria-hidden="true"> *</span>}
          {optional && <span className="field__opt"> (optional)</span>}
        </label>
        {max && <span className={`field__count mono${count > max ? ' is-over' : ''}`} aria-hidden="true">{count}/{max}</span>}
      </div>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, required })}
      {hint && !error && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="field__error" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  );
}

/** Off-screen trap field: humans never see it, naive bots fill it in. */
export function Honeypot({ value, onChange }) {
  return (
    <div className="hp" aria-hidden="true">
      <label>
        Leave this field empty
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function FormNotice({ status, error, successTitle, successText, onReset }) {
  if (status === 'success') {
    return (
      <div className="form-notice form-notice--ok" role="status">
        <p className="form-notice__title"><span className="mono">200 OK</span> {successTitle}</p>
        <p>{successText}</p>
        {onReset && <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>Send another</button>}
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="form-notice form-notice--err" role="alert">
        <p className="form-notice__title"><span className="mono">ERR</span> That didn&apos;t go through.</p>
        <p>{error}</p>
      </div>
    );
  }
  return null;
}
