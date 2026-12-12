import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiChevronLeft, FiChevronRight, FiMapPin } from 'react-icons/fi';
import { site, about, stats, upcomingEvents, pastEvents, team, albums, posts, getEvent } from '../lib/content';
import { formatDateRange, formatTimeRange, formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import { useAllRatings } from '../lib/ratings';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { useNow } from '../hooks/useNow';
import SectionHeader from '../components/SectionHeader';
import ScrollReveal from '../components/ScrollReveal';
import AnimatedNumber from '../components/AnimatedNumber';
import CursorGrid from '../components/CursorGrid';
import EventCard from '../components/EventCard';
import { EventCover, TypeTag, StatusBadge } from '../components/EventBits';
import Countdown from '../components/Countdown';
import AddToCalendar from '../components/AddToCalendar';
import Img from '../components/Img';
import { Avatar } from '../components/Person';
import SbgMark from '../components/SbgMark';

/* ── Hero ──────────────────────────────────────────────────────────────── */

function Terminal({ next, recent }) {
  const reduced = useReducedMotion();
  const lines = useMemo(() => [
    { cmd: 'whoami', out: [<>AWS Student Builder Group · <span className="accent">DBIT</span>, Bengaluru</>] },
    { cmd: 'ls ./events --recent', out: [recent.map((e, i) => <Link key={e.slug} to={`/events/${e.slug}`} className="term__file">{e.slug}/{i < recent.length - 1 ? '  ' : ''}</Link>)] },
    {
      cmd: 'cat next-event.txt',
      out: [next
        ? <Link to={`/events/${next.slug}`} className="term__ok">→ {next.title}, {formatDateRange(next.start, next.end, next)}</Link>
        : <span className="term__warn">→ announcing soon. watch <a className="term__file" href={site.socials[0]?.url} target="_blank" rel="noopener noreferrer">{site.socials[0]?.handle}</a></span>],
    },
  ], [next, recent]);
  const [shown, setShown] = useState(reduced ? lines.length : 0);

  useEffect(() => {
    if (reduced || shown >= lines.length) return undefined;
    const id = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 700 : 650);
    return () => clearTimeout(id);
  }, [shown, lines.length, reduced]);

  return (
    <div className="term" aria-label="Club summary" role="group">
      <div className="term__bar">
        <span className="term__dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="term__title mono">~/aws-sbg-dbit — zsh</span>
      </div>
      <div className="term__body mono">
        {lines.slice(0, shown).map((l) => (
          <div key={l.cmd} className="term__block">
            <p><span className="term__ps">~/aws-sbg-dbit $</span> {l.cmd}</p>
            {l.out.map((o, i) => <p key={i} className="term__out">{o}</p>)}
          </div>
        ))}
        <p><span className="term__ps">~/aws-sbg-dbit $</span> <span className="term__caret" aria-hidden="true" /></p>
      </div>
    </div>
  );
}

function Hero({ next, recent }) {
  const ref = useRef(null);
  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title">
      <div className="bg-grid grid-paper grid-paper--fade" aria-hidden="true" />
      <CursorGrid targetRef={ref} peak={0.16} />
      <span className="hero__spark hero__spark--a" aria-hidden="true" />
      <span className="hero__spark hero__spark--b" aria-hidden="true" />
      <div className="hero__inner container">
        <div className="hero__copy">
          <p className="hero__eyebrow mono">
            <span className="hero__pill"><SbgMark size={14} /> AWS Student Builder Group</span>
            <span className="muted">Don Bosco Institute of Technology, Bengaluru</span>
          </p>
          <h1 id="hero-title" className="hero__title">
            <span className="hero__frame" aria-hidden="true">
              <i className="hero__handle hero__handle--tl" /><i className="hero__handle hero__handle--tr" />
              <i className="hero__handle hero__handle--bl" /><i className="hero__handle hero__handle--br" />
              <span className="hero__frame-tag mono">boundary</span>
            </span>
            <span className="hero__line">Build</span>{' '}
            <span className="hero__line hero__line--accent">Beyond</span>{' '}
            <span className="hero__line hero__line--out">Boundaries.</span>
          </h1>
          <p className="hero__lead lead">
            We&apos;re DBIT&apos;s cloud builders&apos; club: students who learn AWS by shipping real things together, whatever their branch or year.
          </p>
          <div className="hero__cta cluster">
            <Link to="/events" className="btn btn--primary btn--lg">Explore events <FiArrowRight aria-hidden="true" /></Link>
            <Link to="/learn" className="btn btn--ghost btn--lg">Start learning AWS</Link>
          </div>
        </div>
        <div className="hero__side">
          <Terminal next={next} recent={recent} />
        </div>
      </div>
    </section>
  );
}

/* ── What we do ────────────────────────────────────────────────────────── */

const PILLAR_LINKS = { learn: '/learn', build: '/events', connect: '/team' };

function Pillars() {
  return (
    <section className="section" aria-labelledby="what-title">
      <div className="container">
        <SectionHeader id="what-title" label="what-we-do" title="Three verbs. One habit." >
          Everything we run comes down to learning, building and connecting, in that order and over and over again.
        </SectionHeader>
        <ScrollReveal stagger className="pillars">
          {about.pillars.map((p, i) => (
            <Link key={p.id} to={PILLAR_LINKS[p.id] || '/about'} className="pillar">
              <span className="pillar__num mono">0{i + 1}</span>
              <h3 className="pillar__title">{p.title}</h3>
              <p className="pillar__text">{p.text}</p>
              <p className="pillar__cmd mono" aria-hidden="true"><span className="accent">$</span> {p.command}<span className="pillar__caret" /></p>
              <FiArrowUpRight className="pillar__arrow" aria-hidden="true" />
            </Link>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Stats ─────────────────────────────────────────────────────────────── */

function Stats() {
  if (!stats.length) return null;
  return (
    <section className="stats-band" aria-label="Club impact in numbers">
      <ScrollReveal stagger className="stats container" as="dl">
        {stats.map((s) => (
          <div key={s.id} className="stat">
            <dt className="stat__label">{s.label}</dt>
            <dd className="stat__value mono tabular"><AnimatedNumber value={s.value} />{s.suffix}</dd>
          </div>
        ))}
      </ScrollReveal>
    </section>
  );
}

/* ── Next event ────────────────────────────────────────────────────────── */

function NextEvent({ next, latest }) {
  return (
    <section className="section section--ruled" aria-labelledby="next-title">
      <div className="container">
        <SectionHeader id="next-title" label="events/next" title={next ? 'Next up' : 'Next build drops soon'} action={<Link to="/events" className="btn btn--text">All events <FiArrowRight aria-hidden="true" /></Link>}>
          {next ? null : 'We announce events on Instagram and here first. Until then, catch up on what we have already run.'}
        </SectionHeader>
        {next ? (
          <ScrollReveal className="next">
            <Link to={`/events/${next.slug}`} className="next__media" tabIndex={-1} aria-hidden="true">
              <EventCover event={next} sizes="(min-width: 900px) 50vw, 100vw" />
            </Link>
            <div className="next__body">
              <div className="cluster"><TypeTag type={next.type} /><StatusBadge status={next.status} /></div>
              <h3 className="next__title"><Link to={`/events/${next.slug}`}>{next.title}</Link></h3>
              <p className="muted">{next.summary}</p>
              <p className="next__when mono">
                {formatDateRange(next.start, next.end, next)}{formatTimeRange(next.start, next.end) && ` · ${formatTimeRange(next.start, next.end)}`}
                {next.venue && <><br /><FiMapPin aria-hidden="true" /> {next.venue}</>}
              </p>
              {next.status === 'upcoming' && <Countdown to={next.start} />}
              <div className="cluster">
                {next.registration.url && <a href={next.registration.url} target="_blank" rel="noopener noreferrer" className="btn btn--primary">Register <FiArrowUpRight aria-hidden="true" /></a>}
                <AddToCalendar event={next} url={`${site.url}/events/${next.slug}`} />
              </div>
            </div>
          </ScrollReveal>
        ) : (
          latest && (
            <ScrollReveal className="next next--empty">
              <div className="next__empty-art grid-paper" aria-hidden="true">
                <SbgMark size={88} animated />
                <span className="mono">status: <span className="accent">planning</span></span>
              </div>
              <div className="next__body">
                <p className="path-label"><span className="path-label__prefix">/</span>most recent</p>
                <h3 className="next__title"><Link to={`/events/${latest.slug}`}>{latest.title}</Link></h3>
                <p className="muted">{latest.summary}</p>
                <p className="next__when mono">{formatDateRange(latest.start, latest.end, latest)}</p>
                <div className="cluster">
                  <Link to={`/events/${latest.slug}`} className="btn btn--primary">See the recap</Link>
                  {site.socials[0]?.url && <a href={site.socials[0].url} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">Follow {site.socials[0].handle}</a>}
                </div>
              </div>
            </ScrollReveal>
          )
        )}
      </div>
    </section>
  );
}

/* ── Highlights strip ──────────────────────────────────────────────────── */

function Highlights({ past }) {
  const ref = useRef(null);
  const ratings = useAllRatings();
  const scroll = (dir) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  if (!past.length) return null;
  return (
    <section className="section section--sunken" aria-labelledby="past-title">
      <div className="container">
        <SectionHeader
          id="past-title"
          label="events/past"
          title="Highlights so far"
          action={past.length > 2 && (
            <div className="cluster">
              <button type="button" className="icon-btn" onClick={() => scroll(-1)} aria-label="Scroll highlights left"><FiChevronLeft aria-hidden="true" /></button>
              <button type="button" className="icon-btn" onClick={() => scroll(1)} aria-label="Scroll highlights right"><FiChevronRight aria-hidden="true" /></button>
            </div>
          )}
        />
      </div>
      <div className="strip" ref={ref} tabIndex={0} aria-label="Past events, scrollable">
        <ul className="strip__list" role="list">
          {past.map((e) => (
            <li key={e.slug} className="strip__item">
              <EventCard event={e} rating={ratings.data[e.slug] || (e.rating.count ? e.rating : null)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Team teaser ───────────────────────────────────────────────────────── */

function TeamTeaser() {
  const lead = team.faculty.find((f) => f.isLead) || team.faculty[0];
  return (
    <section className="section" aria-labelledby="team-title">
      <div className="container team-teaser">
        <div>
          <SectionHeader id="team-title" label="team" title="Run by students. Backed by faculty." action={null}>
            A Captain and Vice Captain lead five teams, each with its own faculty coordinator. Every event you see is built by this crew.
          </SectionHeader>
          <Link to="/team" className="btn btn--primary">Meet the team <FiArrowRight aria-hidden="true" /></Link>
        </div>
        <ScrollReveal className="team-teaser__panel">
          {lead && (
            <div className="team-teaser__lead">
              <Avatar person={lead} size="lg" />
              <div>
                <p className="path-label"><span className="path-label__prefix">/</span>faculty lead</p>
                <p className="team-teaser__name">{lead.name}</p>
                <p className="muted">{lead.role}</p>
              </div>
            </div>
          )}
          <ul className="team-teaser__teams" role="list">
            {team.teams.map((t, i) => (
              <li key={t.id}>
                <span className="mono muted">{String(i + 1).padStart(2, '0')}</span>
                <span className="team-teaser__team">{t.name}</span>
                <span className="team-teaser__fac muted">{t.faculty}</span>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Gallery teaser ────────────────────────────────────────────────────── */

function GalleryTeaser() {
  const photos = albums.flatMap((a) => a.photos.map((p) => ({ ...p, album: a }))).slice(0, 5);
  if (photos.length < 3) return null;
  return (
    <section className="section section--ruled" aria-labelledby="gal-title">
      <div className="container">
        <SectionHeader id="gal-title" label="gallery" title="Proof we were there" action={<Link to="/gallery" className="btn btn--text">Open the gallery <FiArrowRight aria-hidden="true" /></Link>} />
        <ScrollReveal stagger className="bento">
          {photos.map((p, i) => (
            <Link key={p.ref} to={`/gallery/${p.album.slug}`} className={`bento__item bento__item--${i + 1}`}>
              <Img src={p} alt={p.alt} sizes={i === 0 ? '(min-width: 900px) 50vw, 100vw' : '(min-width: 900px) 25vw, 50vw'} ratio="auto" />
              <span className="bento__cap mono">{p.album.title}</span>
            </Link>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Latest note ───────────────────────────────────────────────────────── */

function LatestNote() {
  const post = posts[0];
  if (!post) return null;
  const ev = post.event ? getEvent(post.event) : null;
  return (
    <section className="section section--ruled" aria-labelledby="notes-title">
      <div className="container">
        <SectionHeader id="notes-title" label="blog" title="From Builder Notes" action={<Link to="/blog" className="btn btn--text">All posts <FiArrowRight aria-hidden="true" /></Link>} />
        <ScrollReveal>
          <Link to={`/blog/${post.slug}`} className="note-feature">
            {post.cover && <Img src={post.cover} alt={post.coverAlt} sizes="(min-width: 900px) 45vw, 100vw" ratio="16 / 10" />}
            <div className="note-feature__body">
              <p className="mono muted">{formatDate(post.date)} · {post.minutes} min read{ev ? ` · ${ev.title}` : ''}</p>
              <h3>{post.title}</h3>
              <p className="muted">{post.excerpt}</p>
              <span className="btn btn--text">Read the post <FiArrowRight aria-hidden="true" /></span>
            </div>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default function Home() {
  useSeo(metaFor.home());
  const now = useNow(60000);
  const upcoming = upcomingEvents(now);
  const past = pastEvents(now);
  const next = upcoming[0] || null;
  const recent = [...upcoming, ...past].slice(0, 3);

  return (
    <>
      <Hero next={next} recent={recent} />
      <Pillars />
      <Stats />
      <NextEvent next={next} latest={past[0]} />
      <Highlights past={past} />
      <TeamTeaser />
      <GalleryTeaser />
      <LatestNote />
    </>
  );
}
