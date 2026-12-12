import { Link } from 'react-router-dom';
import { FiMapPin, FiArrowUpRight } from 'react-icons/fi';
import { EventCover, TypeTag, StatusBadge } from './EventBits';
import { Stars } from './Stars';
import { dateBlock, formatDateRange } from '../lib/format';

export default function EventCard({ event, rating, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  const d = dateBlock(event.start);
  return (
    <article className={`event-card${event.flagship ? ' event-card--flagship' : ''}`}>
      <div className="event-card__media">
        <EventCover event={event} />
        <div className="event-card__date mono" aria-hidden="true">
          {/* Month-only events ("November 2026") show the month instead of a day. */}
          <span className="event-card__day">{event.dateDisplay ? d.month : d.day}</span>
          <span className="event-card__mon">{event.dateDisplay ? d.year : d.month}</span>
        </div>
        {event.flagship && <span className="event-card__flag mono">★ flagship</span>}
      </div>
      <div className="event-card__body">
        <div className="event-card__meta">
          <TypeTag type={event.type} />
          {event.status && <StatusBadge status={event.status} />}
        </div>
        <H className="event-card__title">
          <Link to={`/events/${event.slug}`} className="event-card__link">{event.title}</Link>
        </H>
        <p className="event-card__summary">{event.summary}</p>
        <div className="event-card__foot">
          <span className="event-card__when mono">{formatDateRange(event.start, event.end, event)}</span>
          {event.venue && <span className="event-card__where"><FiMapPin aria-hidden="true" /> {event.venue.split(',')[0]}</span>}
          {rating && rating.count > 0 && (
            <span className="event-card__rating">
              <Stars value={rating.average} size={12} />
              <span className="mono">{rating.average.toFixed(1)}</span>
            </span>
          )}
        </div>
      </div>
      <FiArrowUpRight className="event-card__arrow" aria-hidden="true" />
    </article>
  );
}
