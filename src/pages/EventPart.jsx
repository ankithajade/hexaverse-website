import { Link, Navigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCalendar, FiMapPin, FiUsers, FiFileText, FiCreditCard } from 'react-icons/fi';
import { getEvent, site } from '../lib/content';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import Breadcrumbs from '../components/Breadcrumbs';
import Markdown from '../components/Markdown';
import ShareBar from '../components/ShareBar';
import ScrollReveal from '../components/ScrollReveal';
import NotFound from './NotFound';

/** A single week / mega event inside a multi-part fest (e.g. HexaVerse's AI & ML week). */
export default function EventPart() {
  const { slug, part: partSlug } = useParams();
  const event = getEvent(slug);
  const part = event?.parts.find((p) => p.slug === partSlug);
  useSeo(part ? metaFor.eventPart(event, part) : metaFor.notFound());

  if (!event) return <NotFound />;
  if (!part) return <NotFound />;
  if (part.linkTo) return <Navigate to={part.linkTo} replace />;

  const pages = event.parts.filter((p) => !p.linkTo);
  const i = pages.findIndex((p) => p.slug === part.slug);
  const prev = pages[i - 1];
  const next = pages[i + 1];

  return (
    <article className="part-page" style={{ '--part': part.color }}>
      <header className="part-hero">
        <div className="bg-grid grid-paper grid-paper--fade" aria-hidden="true" />
        <div className="container part-hero__inner">
          <div>
            <Breadcrumbs items={[{ label: 'events', to: '/events' }, { label: event.slug, to: `/events/${event.slug}` }, { label: part.slug }]} />
            <p className="part-hero__label mono"><span className="part-hero__sq" aria-hidden="true" />{part.label} · {event.title}</p>
            <h1 className="part-hero__title">{part.title}</h1>
            <p className="part-hero__dept">{part.department}</p>
            <p className="lead">{part.summary}</p>
            <p className="part-hero__when mono"><FiCalendar aria-hidden="true" /> {part.dates}</p>
          </div>
          {part.image && (
            <div className="part-hero__art">
              <img src={part.image} alt={`${part.title} cube face, from the HexaVerse identity`} width="360" height="360" />
            </div>
          )}
        </div>
      </header>

      <div className="container container--mid part-body">
        <p className="part-note mono">
          <span className="accent">note:</span> {event.title} has ended. Below are the event briefs as they were published before each event.
        </p>
        {part.items.map((item) => (
          <ScrollReveal as="section" key={item.id} id={item.id} className="part-item" aria-labelledby={`${item.id}-h`}>
            <div className="part-item__head">
              <span className="part-item__type mono">{item.type}</span>
              <h2 id={`${item.id}-h`} className="part-item__title">{item.title}</h2>
            </div>
            <dl className="part-item__facts">
              <div><dt><FiCalendar aria-hidden="true" /> Dates</dt><dd>{item.dates}</dd></div>
              {item.venue && <div><dt><FiMapPin aria-hidden="true" /> Venue</dt><dd>{item.venue}</dd></div>}
              {item.format && <div><dt><FiUsers aria-hidden="true" /> Format</dt><dd>{item.format}</dd></div>}
              {item.fee && <div><dt><FiCreditCard aria-hidden="true" /> Fee</dt><dd>{item.fee}</dd></div>}
            </dl>
            <Markdown>{item.description}</Markdown>
            {item.rulebook && (
              <a href={item.rulebook} target="_blank" rel="noopener noreferrer" className="file part-item__file">
                <FiFileText aria-hidden="true" />
                <span className="file__name">{item.type === 'Workshop' ? 'Workshop brief' : 'Rulebook'} (PDF)</span>
                <span className="file__kind mono">PDF</span>
              </a>
            )}
          </ScrollReveal>
        ))}

        <div className="part-foot">
          <ShareBar title={`${part.title} · ${event.title}`} url={`${site.url}/events/${event.slug}/${part.slug}`} />
          <Link to={`/events/${event.slug}`} className="btn btn--ghost">Back to {event.title}</Link>
        </div>
      </div>

      <nav className="container ev-pager" aria-label={`More from ${event.title}`}>
        {prev ? (
          <Link to={`/events/${event.slug}/${prev.slug}`} className="pager pager--prev" style={{ '--part': prev.color }}>
            <span className="mono muted"><FiArrowLeft aria-hidden="true" /> {prev.label}</span>
            <span className="pager__title">{prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/events/${event.slug}/${next.slug}`} className="pager pager--next" style={{ '--part': next.color }}>
            <span className="mono muted">{next.label} <FiArrowRight aria-hidden="true" /></span>
            <span className="pager__title">{next.title}</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
