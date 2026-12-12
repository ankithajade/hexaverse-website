import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { events, withStatus, parseDate, EVENT_TYPES, site } from '../lib/content';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import { useAllRatings } from '../lib/ratings';
import { useNow } from '../hooks/useNow';
import { useReducedMotion } from '../hooks/useMediaQuery';
import PageHeader from '../components/PageHeader';
import EventCard from '../components/EventCard';
import EmptyState from '../components/EmptyState';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
];

export default function Events() {
  useSeo(metaFor.events());
  const now = useNow(60000);
  const reduced = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const ratings = useAllRatings();

  const all = useMemo(() => withStatus(events, now), [now]);
  const upcoming = all.filter((e) => e.status !== 'past').sort((a, b) => parseDate(a.start) - parseDate(b.start));
  const past = all.filter((e) => e.status === 'past');

  // Default to "past" when nothing is coming up, so the page never opens empty.
  const tab = params.get('tab') === 'past' || params.get('tab') === 'upcoming' ? params.get('tab') : upcoming.length ? 'upcoming' : 'past';
  const type = EVENT_TYPES[params.get('type')] ? params.get('type') : 'all';
  const list = tab === 'upcoming' ? upcoming : past;
  const shown = type === 'all' ? list : list.filter((e) => e.type === type);
  const counts = Object.fromEntries(Object.keys(EVENT_TYPES).map((t) => [t, list.filter((e) => e.type === t).length]));

  const update = (next) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p, { replace: true, preventScrollReset: true });
  };

  // Group past events by year for scannability.
  const groups = tab === 'past'
    ? Object.entries(shown.reduce((acc, e) => { const y = String(parseDate(e.start).getFullYear()); (acc[y] ||= []).push(e); return acc; }, {})).sort((a, b) => b[0] - a[0])
    : [['', shown]];

  const onTabKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = tab === 'upcoming' ? 'past' : 'upcoming';
    update({ tab: next, type: null });
    requestAnimationFrame(() => document.getElementById(`tab-${next}`)?.focus());
  };

  return (
    <>
      <PageHeader
        path="events"
        title="Events"
        lead="Workshops, hackathons, fests, talks and outreach. Everything we've run, and everything coming up."
      />
      <section className="section section--tight">
        <div className="container">
          <div className="events-bar">
            <LayoutGroup id="event-tabs">
              <div className="tabs" role="tablist" aria-label="Upcoming or past events">
                {TABS.map((t) => {
                  const n = t.id === 'upcoming' ? upcoming.length : past.length;
                  const selected = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      id={`tab-${t.id}`}
                      type="button"
                      role="tab"
                      className="tab"
                      aria-selected={selected}
                      aria-controls="events-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => update({ tab: t.id, type: null })}
                      onKeyDown={onTabKey}
                    >
                      {selected && <motion.span layoutId="tab-bg" className="tab__bg" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                      <span>{t.label}</span>
                      <span className="tab__count">{n}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
            <div className="chips" role="group" aria-label="Filter by type">
              <button type="button" className="chip" aria-pressed={type === 'all'} onClick={() => update({ type: null })}>
                All <span className="chip__n">{list.length}</span>
              </button>
              {Object.entries(EVENT_TYPES).map(([id, t]) => (
                <button
                  key={id}
                  type="button"
                  className="chip"
                  style={{ '--tag': t.color }}
                  aria-pressed={type === id}
                  disabled={!counts[id] && type !== id}
                  onClick={() => update({ type: type === id ? null : id })}
                >
                  <span className="chip__sq" aria-hidden="true" />{t.label} <span className="chip__n">{counts[id]}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">{shown.length} {tab} {type === 'all' ? '' : EVENT_TYPES[type].label.toLowerCase()} events</p>

          <div id="events-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="events-panel">
            {shown.length === 0 ? (
              <EmptyState
                command={`ls ./events --${tab}${type !== 'all' ? ` --type=${type}` : ''}`}
                title={tab === 'upcoming' ? 'Nothing scheduled just yet' : 'No past events of this type'}
                action={tab === 'upcoming'
                  ? <div className="cluster" style={{ justifyContent: 'center' }}>
                      <button type="button" className="btn btn--primary" onClick={() => update({ tab: 'past', type: null })}>Browse past events</button>
                      {site.socials[0]?.url && <a className="btn btn--ghost" href={site.socials[0].url} target="_blank" rel="noopener noreferrer">Get notified on Instagram</a>}
                    </div>
                  : <button type="button" className="btn btn--ghost" onClick={() => update({ type: null })}>Clear filter</button>}
              >
                {tab === 'upcoming' ? 'Our next events get announced here and on Instagram first. Meanwhile, see what we have run so far.' : 'Try another type, or see everything.'}
              </EmptyState>
            ) : (
              groups.map(([year, items]) => (
                <div key={year || 'all'} className="events-group">
                  {year && <h2 className="events-group__year mono"><span className="accent">/</span>{year}<span className="muted"> · {items.length} {items.length === 1 ? 'event' : 'events'}</span></h2>}
                  <motion.ul className="events-grid" role="list" layout={!reduced}>
                    <AnimatePresence initial={false} mode="popLayout">
                      {items.map((e) => (
                        <motion.li
                          key={e.slug}
                          layout={!reduced}
                          initial={reduced ? false : { opacity: 0, scale: 0.97 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={reduced ? undefined : { opacity: 0, scale: 0.97 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <EventCard event={e} rating={ratings.data[e.slug] || (e.rating.count ? e.rating : null)} headingLevel={year ? 3 : 2} />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </motion.ul>
                </div>
              ))
            )}
          </div>

          <p className="events-note muted">
            All times are in IST. Want to run an event with us? <Link to="/contact" className="link">Get in touch</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
