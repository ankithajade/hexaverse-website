import { useId, useState } from 'react';

const STAR = 'M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z';

/** Read-only stars; supports fractional values (4.3 → four and a third). */
export function Stars({ value = 0, size = 16, label }) {
  const id = useId();
  const pct = Math.max(0, Math.min(5, value)) / 5;
  return (
    <span className="stars" role="img" aria-label={label || `${value.toFixed(1)} out of 5 stars`} style={{ '--size': `${size}px` }}>
      <svg viewBox="0 0 120 24" width={size * 5} height={size} aria-hidden="true">
        <defs>
          <clipPath id={`clip-${id}`}><rect x="0" y="0" width={120 * pct} height="24" /></clipPath>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={STAR} transform={`translate(${i * 24} 0)`} className="stars__empty" />)}
        <g clipPath={`url(#clip-${id})`}>
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={STAR} transform={`translate(${i * 24} 0)`} className="stars__full" />)}
        </g>
      </svg>
    </span>
  );
}

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];

/** Accessible star input: a radio group, keyboard friendly, with hover preview. */
export function StarInput({ name, value, onChange, label, required, error }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value || 0;
  const id = useId();
  return (
    <fieldset className={`star-input${error ? ' has-error' : ''}`} aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="field__label">{label}{required && <span className="req" aria-hidden="true"> *</span>}</legend>
      <div className="star-input__row" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={`star-input__star${n <= shown ? ' is-on' : ''}`} onMouseEnter={() => setHover(n)}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} required={required && n === 1} className="sr-only" />
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
            <span className="sr-only">{n} star{n > 1 ? 's' : ''}: {WORDS[n]}</span>
          </label>
        ))}
        <span className="star-input__word mono" aria-hidden="true">{shown ? `${shown}/5 · ${WORDS[shown]}` : 'tap to rate'}</span>
      </div>
      {error && <p className="field__error" id={`${id}-err`}>{error}</p>}
    </fieldset>
  );
}
