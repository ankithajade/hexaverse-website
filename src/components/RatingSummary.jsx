import { Link } from 'react-router-dom';
import { FiStar } from 'react-icons/fi';
import { Stars } from './Stars';
import { hasRated } from '../lib/ratings';
import { plural } from '../lib/format';

/**
 * Average rating, count and a 5→1 distribution from attendee feedback.
 * Only shown once an event has started; before that there's nothing to rate.
 */
export default function RatingSummary({ event, rating, loading }) {
  const rated = hasRated(event.slug);
  const cta = rated
    ? <p className="rating__thanks mono">✓ you rated this event, thank you</p>
    : <Link to={`/feedback?event=${event.slug}`} className="btn btn--ghost btn--sm"><FiStar aria-hidden="true" /> Rate this event</Link>;

  if (loading) {
    return <div className="rating rating--loading" aria-busy="true"><span className="skeleton" style={{ width: 180, height: 44 }} /></div>;
  }

  if (!rating || !rating.count) {
    return (
      <div className="rating rating--empty">
        <div>
          <p className="rating__headline">No ratings yet</p>
          <p className="muted">Were you there? Your rating helps us plan the next one.</p>
        </div>
        {cta}
      </div>
    );
  }

  const total = rating.count;
  const breakdown = rating.breakdown || {};
  const hasBreakdown = Object.values(breakdown).some((v) => v > 0);

  return (
    <div className="rating">
      <div className="rating__score">
        <span className="rating__avg mono tabular">{rating.average.toFixed(1)}</span>
        <div>
          <Stars value={rating.average} size={18} />
          <p className="rating__count">{plural(total, 'rating')} from attendees</p>
        </div>
      </div>
      {hasBreakdown && (
        <ul className="rating__bars" role="list" aria-label="Rating distribution">
          {[5, 4, 3, 2, 1].map((n) => {
            const c = breakdown[n] || 0;
            const pct = total ? Math.round((c / total) * 100) : 0;
            return (
              <li key={n} className="rating__bar">
                <span className="mono">{n}★</span>
                <span className="rating__track"><span className="rating__fill" style={{ '--w': `${pct}%` }} /></span>
                <span className="mono muted tabular" aria-label={`${c} ratings`}>{pct}%</span>
              </li>
            );
          })}
        </ul>
      )}
      {cta}
    </div>
  );
}
