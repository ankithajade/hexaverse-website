import { EVENT_TYPES } from '../lib/content-core';
import Img from './Img';

export function TypeTag({ type, className = '' }) {
  const t = EVENT_TYPES[type] || EVENT_TYPES.workshop;
  return (
    <span className={`type-tag ${className}`.trim()} style={{ '--tag': t.color }}>
      <span className="type-tag__sq" aria-hidden="true" />
      {t.label}
    </span>
  );
}

const STATUS = {
  upcoming: { label: 'Upcoming', cls: 'status--upcoming' },
  live: { label: 'Happening now', cls: 'status--live' },
  past: { label: 'Completed', cls: 'status--past' },
};

export function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.upcoming;
  return (
    <span className={`status ${s.cls}`}>
      <span className="status__dot" aria-hidden="true" />
      {s.label}
    </span>
  );
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
}

/**
 * Event artwork. Uses the cover photo when there is one; otherwise draws a
 * unique pixel pattern from the event's slug, in its type colour, so cards
 * never show an empty grey box.
 */
export function EventCover({ event, sizes = '(min-width: 900px) 33vw, 100vw', eager = false, className = '' }) {
  const t = EVENT_TYPES[event.type] || EVENT_TYPES.workshop;
  if (event.cover) {
    return (
      <div className={`event-cover ${className}`.trim()}>
        <Img src={event.cover} alt="" sizes={sizes} eager={eager} ratio="16 / 9" />
      </div>
    );
  }
  const rand = hash(event.slug);
  const cols = 16;
  const rows = 9;
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const r = rand();
      // Denser towards the right edge, like the work is "spilling out".
      const p = 0.08 + (x / cols) * 0.38;
      if (r < p) cells.push({ x, y, o: r < p * 0.35 ? 1 : r < p * 0.7 ? 0.55 : 0.22 });
    }
  }
  const spark = cells.length ? cells[Math.floor(rand() * cells.length)] : null;
  return (
    <div className={`event-cover event-cover--art ${className}`.trim()} style={{ '--tag': t.color }} aria-hidden="true">
      <svg viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
        {cells.map((c, i) => (
          <rect key={i} x={c.x + 0.06} y={c.y + 0.06} width="0.88" height="0.88" fill="var(--tag)" opacity={c.o} />
        ))}
        {spark && <rect x={spark.x + 0.06} y={spark.y + 0.06} width="0.88" height="0.88" fill="var(--orange)" />}
      </svg>
      <span className="event-cover__label mono">/{event.type}</span>
    </div>
  );
}
