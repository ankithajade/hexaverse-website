import { Link, Navigate, useParams } from 'react-router-dom';
import { FiMapPin, FiCalendar, FiUsers, FiArrowUpRight, FiArrowRight, FiArrowLeft, FiFileText, FiStar, FiLayers, FiTag, FiAward } from 'react-icons/fi';
import { getEvent, events, eventStatus, parseDate, legacyEventRedirect, albums, posts, site, EVENT_TYPES } from '../lib/content';
import { formatDateRange, formatTimeRange, formatDate, dateBlock, relativeDays } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import { useEventRating } from '../lib/ratings';
import { useNow } from '../hooks/useNow';
import Breadcrumbs from '../components/Breadcrumbs';
import Markdown from '../components/Markdown';
import { EventCover, TypeTag, StatusBadge } from '../components/EventBits';
import Countdown from '../components/Countdown';
import AddToCalendar from '../components/AddToCalendar';
import ShareBar from '../components/ShareBar';
import RatingSummary from '../components/RatingSummary';
import PhotoGrid from '../components/PhotoGrid';
import PersonCard from '../components/Person';
import ScrollReveal from '../components/ScrollReveal';
import Img from '../components/Img';
import AnimatedNumber from '../components/AnimatedNumber';
import NotFound from './NotFound';

function Section({ id, label, title, children }) {
  return (
    <ScrollReveal as="section" className="ev-section" aria-labelledby={`${id}-h`} id={id}>
      <p className="path-label"><span className="path-label__prefix">#</span>{label}</p>
      <h2 id={`${id}-h`} className="ev-section__title">{title}</h2>
      {children}
    </ScrollReveal>
  );
}

function RegistrationBlock({ event, status, now }) {
  const reg = event.registration;
  if (status === 'past') return null;
  const deadline = reg.deadline ? parseDate(reg.deadline, true) : null;
  const closed = deadline && now > deadline;
  return (
    <div className="ev-register">
      {status === 'upcoming' && <Countdown to={event.start} />}
      {reg.url && !closed && (
        <>
          <a href={reg.url} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg ev-register__btn">
            Register now <FiArrowUpRight aria-hidden="true" />
          </a>
          {deadline && <p className="ev-register__note mono">Registration closes {formatDate(reg.deadline)} ({relativeDays(reg.deadline, now)})</p>}
        </>
      )}
      {reg.url && closed && <p className="ev-register__closed mono">Registration closed on {formatDate(reg.deadline)}.</p>}
      {!reg.url && <p className="ev-register__note mono">Registration details coming soon. Watch {site.socials[0]?.handle || 'our socials'}.</p>}
      {reg.fee && <p className="ev-register__note mono">Fee: {reg.fee}</p>}
      <AddToCalendar event={event} url={`${site.url}/events/${event.slug}`} />
    </div>
  );
}

function Schedule({ items, base, parts = [] }) {
  const linkFor = (slug) => {
    const part = parts.find((x) => x.slug === slug);
    return part ? part.linkTo || `${base}/${part.slug}` : null;
  };
  const byDate = items.reduce((acc, it) => { (acc[it.date] ||= []).push(it); return acc; }, {});
  return (
    <ol className="sched" role="list">
      {Object.entries(byDate).map(([date, rows]) => {
        const d = dateBlock(date);
        return (
          <li key={date} className="sched__day">
            <div className="sched__date mono">
              <span className="sched__d">{d.day}</span>
              <span className="sched__m">{d.month} · {d.weekday}</span>
            </div>
            <ul className="sched__items" role="list">
              {rows.map((r, i) => (
                <li key={i} className="sched__item">
                  {r.time && <span className="sched__time mono">{r.time}</span>}
                  {linkFor(r.part)
                    ? <Link to={linkFor(r.part)} className="sched__title sched__title--link">{r.title}</Link>
                    : <span className="sched__title">{r.title}</span>}
                  {r.tag && <span className="sched__tag mono">{r.tag}</span>}
                  {r.detail && <span className="sched__detail muted">{r.detail}</span>}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}

const PLACE = { 1: '1st', 2: '2nd', 3: '3rd' };

function Winners({ winners }) {
  return (
    <ol className="winners" role="list">
      {winners.map((w, i) => (
        <li key={i} className={`winner winner--${w.place || i + 1}`}>
          <span className="winner__place mono">{w.placeLabel || PLACE[w.place] || PLACE[i + 1] || `#${i + 1}`}</span>
          <FiAward className="winner__icon" aria-hidden="true" />
          <p className="winner__team">{w.team || w.name}</p>
          {w.members?.length > 0 && <p className="winner__members muted">{w.members.join(', ')}</p>}
          {w.project && <p className="winner__project">{w.project}</p>}
          {w.category && <p className="winner__cat mono">{w.category}</p>}
        </li>
      ))}
    </ol>
  );
}

export default function EventDetail() {
  const { slug } = useParams();
  const event = getEvent(slug);
  const now = useNow(30000);
  const { rating, loading } = useEventRating(event);
  useSeo(event ? metaFor.event(event) : metaFor.notFound());

  if (!event) {
    const to = legacyEventRedirect(slug);
    return to ? <Navigate to={to} replace /> : <NotFound />;
  }

  const status = eventStatus(event, now);
  const type = EVENT_TYPES[event.type];
  const parent = event.parentEvent ? getEvent(event.parentEvent) : null;
  const eventAlbums = albums.filter((a) => event.albums.includes(a.slug) || a.event === event.slug);
  const photos = eventAlbums.flatMap((a) => a.photos);
  const related = posts.filter((p) => p.event === event.slug);
  const idx = events.findIndex((e) => e.slug === event.slug);
  const newer = events[idx - 1];
  const older = events[idx + 1];
  const time = formatTimeRange(event.start, event.end);
  const url = `${site.url}/events/${event.slug}`;
  const mapUrl = event.venueMapUrl || (event.venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}` : '');

  const glance = [
    { icon: FiCalendar, label: 'When', value: formatDateRange(event.start, event.end, event), sub: time },
    event.venue && { icon: FiMapPin, label: 'Where', value: event.venue, href: mapUrl },
    event.format && { icon: FiLayers, label: 'Format', value: event.format },
    event.audience && { icon: FiUsers, label: 'Open to', value: event.audience },
    { icon: FiTag, label: 'Type', value: type.label },
  ].filter(Boolean);

  const toc = [
    ['about', 'About'],
    event.parts.length && ['programme', 'Programme'],
    event.schedule.length && ['schedule', 'Schedule'],
    event.speakers.length && ['speakers', 'Speakers'],
    event.winners.length && ['winners', 'Winners'],
    status !== 'upcoming' && ['rating', 'Ratings'],
    photos.length && ['photos', 'Photos'],
    event.resources.length && ['resources', 'Resources'],
  ].filter(Boolean);

  return (
    <article className="ev" style={{ '--tag': type.color }}>
      <header className="ev-hero">
        <div className="bg-grid grid-paper grid-paper--fade" aria-hidden="true" />
        <div className="container ev-hero__inner">
          <Breadcrumbs items={[{ label: 'events', to: '/events' }, ...(parent ? [{ label: parent.slug, to: `/events/${parent.slug}` }] : []), { label: event.slug }]} />
          <div className="ev-hero__grid">
            <div className="ev-hero__text">
              <div className="cluster">
                <TypeTag type={event.type} />
                <StatusBadge status={status} />
                {event.flagship && <span className="ev-flag mono">★ flagship event</span>}
              </div>
              <h1 className="ev-hero__title">{event.title}</h1>
              {event.tagline && <p className="ev-hero__tagline">{event.tagline}</p>}
              <p className="ev-hero__when mono">
                <FiCalendar aria-hidden="true" /> {formatDateRange(event.start, event.end, event)}{time && ` · ${time}`}
                {event.venue && <><span className="sep" aria-hidden="true">/</span><FiMapPin aria-hidden="true" /> {event.venue}</>}
              </p>
              {parent && (
                <p className="ev-parent">
                  Part of <Link to={`/events/${parent.slug}`} className="link">{parent.title}</Link>
                </p>
              )}
            </div>
            <div className="ev-hero__media">
              <EventCover event={event} eager sizes="(min-width: 960px) 45vw, 100vw" />
            </div>
          </div>
        </div>
      </header>

      {event.highlights.length > 0 && (
        <div className="ev-highlights">
          <dl className="container ev-highlights__row">
            {event.highlights.map((h) => (
              <div key={h.label} className="ev-highlight">
                <dt>{h.label}</dt>
                <dd className="mono tabular">{typeof h.value === 'number' ? <AnimatedNumber value={h.value} /> : h.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="container ev-layout">
        <div className="ev-main">
          {toc.length > 2 && (
            <nav className="ev-toc mono" aria-label="On this page">
              {toc.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
            </nav>
          )}

          <Section id="about" label="about" title={status === 'past' ? 'What happened' : 'About the event'}>
            <Markdown>{event.description || event.summary}</Markdown>
          </Section>

          {event.parts.length > 0 && (
            <Section id="programme" label="programme" title="The programme">
              <ul className="parts" role="list">
                {event.parts.map((p) => (
                  <li key={p.slug}>
                    <Link to={p.linkTo || `/events/${event.slug}/${p.slug}`} className="part" style={{ '--part': p.color }}>
                      <span className="part__label mono">{p.label}</span>
                      {p.image ? <img src={p.image} alt="" className="part__img" loading="lazy" width="96" height="96" /> : <span className="part__sq" aria-hidden="true" />}
                      <span className="part__title">{p.title}</span>
                      <span className="part__meta muted">{p.dates}</span>
                      <span className="part__dept">{p.department}</span>
                      <FiArrowUpRight className="part__arrow" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {event.schedule.length > 0 && (
            <Section id="schedule" label="schedule" title="Schedule">
              <Schedule items={event.schedule} base={`/events/${event.slug}`} parts={event.parts} />
            </Section>
          )}

          {event.speakers.length > 0 && (
            <Section id="speakers" label="speakers" title="Speakers & mentors">
              <div className="people-grid">
                {event.speakers.map((s) => <PersonCard key={s.name} person={{ ...s, role: [s.role, s.org].filter(Boolean).join(', ') }} />)}
              </div>
            </Section>
          )}

          {event.winners.length > 0 && (
            <Section id="winners" label="winners" title="Winners">
              <Winners winners={event.winners} />
            </Section>
          )}

          {status !== 'upcoming' && (
            <Section id="rating" label="ratings" title="What attendees said">
              <RatingSummary event={event} rating={rating} loading={loading} />
            </Section>
          )}

          {photos.length > 0 && (
            <Section id="photos" label="photos" title="Photos">
              <PhotoGrid photos={photos} title={event.title} limit={6} />
              <div className="cluster" style={{ marginTop: 16 }}>
                {eventAlbums.map((a) => (
                  <Link key={a.slug} to={`/gallery/${a.slug}`} className="btn btn--ghost">
                    View all {a.photos.length} photos <FiArrowRight aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </Section>
          )}

          {event.resources.length > 0 && (
            <Section id="resources" label="resources" title="Briefs, slides & recordings">
              <ul className="files" role="list">
                {event.resources.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="file">
                      <FiFileText aria-hidden="true" />
                      <span className="file__name">{r.label}</span>
                      <span className="file__kind mono">{(r.kind || 'link').toUpperCase()}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {related.length > 0 && (
            <Section id="notes" label="builder-notes" title="Read the recap">
              {related.map((p) => (
                <Link key={p.slug} to={`/blog/${p.slug}`} className="related-post">
                  {p.cover && <Img src={p.cover} alt="" sizes="160px" ratio="4 / 3" />}
                  <span>
                    <span className="mono muted">{formatDate(p.date)} · {p.minutes} min read</span>
                    <span className="related-post__title">{p.title}</span>
                  </span>
                  <FiArrowRight aria-hidden="true" />
                </Link>
              ))}
            </Section>
          )}
        </div>

        <aside className="ev-aside" aria-label="Event at a glance">
          <div className="glance">
            <p className="path-label"><span className="path-label__prefix">&gt;_</span>at a glance</p>
            <dl className="glance__list">
              {glance.map((g) => (
                <div key={g.label} className="glance__row">
                  <dt><g.icon aria-hidden="true" /> {g.label}</dt>
                  <dd>
                    {g.href ? <a href={g.href} target="_blank" rel="noopener noreferrer" className="link">{g.value}</a> : g.value}
                    {g.sub && <span className="glance__sub mono">{g.sub}</span>}
                  </dd>
                </div>
              ))}
              {status !== 'upcoming' && rating?.count > 0 && (
                <div className="glance__row">
                  <dt><FiStar aria-hidden="true" /> Rated</dt>
                  <dd><a href="#rating" className="link">{rating.average.toFixed(1)} / 5 from {rating.count}</a></dd>
                </div>
              )}
            </dl>
            <RegistrationBlock event={event} status={status} now={now} />
            {status === 'past' && (
              <Link to={`/feedback?event=${event.slug}`} className="btn btn--ghost glance__fb">Attended? Rate it</Link>
            )}
            {event.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn btn--ghost glance__fb">
                {l.label} <FiArrowUpRight aria-hidden="true" />
              </a>
            ))}
            <ShareBar title={event.title} url={url} />
          </div>
        </aside>
      </div>

      <nav className="container ev-pager" aria-label="More events">
        {older ? (
          <Link to={`/events/${older.slug}`} className="pager pager--prev">
            <span className="mono muted"><FiArrowLeft aria-hidden="true" /> earlier</span>
            <span className="pager__title">{older.title}</span>
          </Link>
        ) : <span />}
        {newer ? (
          <Link to={`/events/${newer.slug}`} className="pager pager--next">
            <span className="mono muted">later <FiArrowRight aria-hidden="true" /></span>
            <span className="pager__title">{newer.title}</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
