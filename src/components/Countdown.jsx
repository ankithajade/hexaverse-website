import { useEffect, useState } from 'react';
import { parseDate } from '../lib/content-core';

function diff(target, now) {
  const ms = Math.max(0, target - now);
  return {
    done: ms === 0,
    days: Math.floor(ms / 86400000),
    hours: Math.floor(ms / 3600000) % 24,
    minutes: Math.floor(ms / 60000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
  };
}

function Unit({ value, label }) {
  const v = String(value).padStart(2, '0');
  return (
    <div className="countdown__unit">
      <span className="countdown__num mono tabular" key={v}>{v}</span>
      <span className="countdown__label">{label}</span>
    </div>
  );
}

/** Live countdown to an event start (IST). Announces only coarse changes to screen readers. */
export default function Countdown({ to, onDone }) {
  const target = parseDate(to);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!target) return null;
  const t = diff(target, now);
  if (t.done) return onDone ? onDone() : null;
  return (
    <div className="countdown" role="timer" aria-label={`Starts in ${t.days} days, ${t.hours} hours and ${t.minutes} minutes`}>
      <Unit value={t.days} label="days" />
      <span className="countdown__sep" aria-hidden="true">:</span>
      <Unit value={t.hours} label="hrs" />
      <span className="countdown__sep" aria-hidden="true">:</span>
      <Unit value={t.minutes} label="min" />
      <span className="countdown__sep" aria-hidden="true">:</span>
      <Unit value={t.seconds} label="sec" />
    </div>
  );
}
