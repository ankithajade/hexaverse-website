import { FiCalendar } from 'react-icons/fi';
import { downloadIcs, googleCalendarUrl } from '../lib/calendar';

export default function AddToCalendar({ event, url }) {
  return (
    <div className="cal cluster">
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => downloadIcs(event, url)}>
        <FiCalendar aria-hidden="true" /> Add to calendar (.ics)
      </button>
      <a className="btn btn--ghost btn--sm" href={googleCalendarUrl(event, url)} target="_blank" rel="noopener noreferrer">
        Google Calendar
      </a>
    </div>
  );
}
