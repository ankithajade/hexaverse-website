import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { site, about, stats, upcomingEvents, pastEvents, team, albums, posts, getEvent, media, truncate } from '../lib/content';
import { formatDateRange, formatTimeRange, formatDate, dateBlock } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import { useAllRatings } from '../lib/ratings';
import { useMediaQuery, useReducedMotion } from '../hooks/useMediaQuery';
import { useNow } from '../hooks/useNow';
import SectionHeader from '../components/SectionHeader';
import ScrollReveal from '../components/ScrollReveal';
import AnimatedNumber from '../components/AnimatedNumber';
import { EventCover, TypeTag, StatusBadge } from '../components/EventBits';
import { Stars } from '../components/Stars';
import Countdown from '../components/Countdown';
import AddToCalendar from '../components/AddToCalendar';
import Img from '../components/Img';
import SbgMark from '../components/SbgMark';

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

/* ── Hero ──────────────────────────────────────────────────────────────── */

/** A word whose letters rise into place and thicken under the pointer. */
function Word({ text, className = '', offset = 0 }) {
  return (
    <span className={`hero__word ${className}`} aria-hidden="true">
      {[...text].map((ch, i) => <span key={i} className="hero__ch" style={{ '--d': offset + i }}>{ch}</span>)}
    </span>
  );
}

function Hero() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const photo = site.hero?.image ? media(site.hero.image) : null;

  // A soft "lantern" follows the pointer and brings the faded photo back to colour.
  const onMove = (e) => {
    if (reduced || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`);
    ref.current.classList.add('is-lit');
  };
  const onLeave = () => ref.current?.classList.remove('is-lit');

  return (
    <section className="hero" ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} aria-labelledby="hero-title">
      {photo && (
        <div className="hero__photo" aria-hidden="true">
          <img className="hero__img" src={photo.src} srcSet={photo.srcSet} sizes="100vw" alt="" fetchPriority="high" decoding="async" />
          <img className="hero__img hero__img--lit" src={photo.src} srcSet={photo.srcSet} sizes="100vw" alt="" decoding="async" />
        </div>
      )}

      <div className="hero__inner container">
        <div className="hero__masthead">
          <span className="hero__mast-item"><SbgMark size={18} /> AWS Student Builder Group</span>
          <span className="hero__college">
            <img src="/brand/dbit-lockup-900.webp" alt="Don Bosco Institute of Technology, Bengaluru" width="900" height="317" />
          </span>
          <span className="hero__mast-item hero__mast-item--end">Bengaluru, India</span>
        </div>

        <h1 id="hero-title" className="hero__title">
          <span className="sr-only">AWS Student Builder Group, DBIT</span>
          <Word text="AWS" />{' '}
          <Word text="SBG" className="hero__word--em" offset={3} />{' '}
          <Word text="DBIT" offset={6} />
        </h1>

        <div className="hero__foot">
          <p className="hero__tag">Build <em>beyond</em> boundaries.</p>
          <p className="hero__lead">
            DBIT&apos;s cloud builders&apos; club. Students from every branch learning AWS by shipping real things together.
          </p>
          <div className="hero__cta cluster">
            <Link to="/events" className="btn btn--primary btn--lg">Explore events <FiArrowRight aria-hidden="true" /></Link>
            <Link to="/learn" className="btn btn--ghost btn--lg">Start learning AWS</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── What we do: an index of three verbs ───────────────────────────────── */

const PILLAR_LINKS = { learn: '/learn', build: '/events', connect: '/team' };

function Pillars() {
  return (
    <section className="section" aria-labelledby="what-title">
      <div className="container">
        <SectionHeader id="what-title" label="What we do" title={<>Three verbs, <em>one habit.</em></>}>
          Everything we run comes down to learning, building and connecting, over and over again.
        </SectionHeader>
        <ScrollReveal stagger as="ol" className="verbs" role="list">
          {about.pillars.map((p, i) => (
            <li key={p.id}>
              <Link to={PILLAR_LINKS[p.id] || '/about'} className="verb">
                <span className="verb__num">{ROMAN[i]}.</span>
                <span className="verb__title">{p.title}</span>
                <span className="verb__text">{p.text}</span>
                <FiArrowUpRight className="verb__arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Figures ───────────────────────────────────────────────────────────── */

function Figures() {
  if (!stats.length) return null;
  return (
    <section className="figures" aria-label="Club impact in numbers">
      <ScrollReveal stagger className="figures__row container" as="dl">
        {stats.map((s) => (
          <div key={s.id} className="figure">
            <dt className="figure__label">{s.label}</dt>
            <dd className="figure__value tabular"><AnimatedNumber value={s.value} />{s.suffix}</dd>
          </div>
        ))}
      </ScrollReveal>
    </section>
  );
}

/* ── Next (or latest) event, as a feature spread ───────────────────────── */

function Feature({ next, latest }) {
  const ev = next || latest;
  if (!ev) return null;
  const time = next ? formatTimeRange(next.start, next.end) : '';
  return (
    <section className="section section--ruled" aria-labelledby="next-title">
      <div className="container">
        <ScrollReveal className="feature">
          <Link to={`/events/${ev.slug}`} className="feature__media" tabIndex={-1} aria-hidden="true">
            <EventCover event={ev} sizes="(min-width: 900px) 55vw, 100vw" />
          </Link>
          <div className="feature__body">
            <p className="eyebrow eyebrow--accent">{next ? 'Next up' : 'Most recent'}</p>
            <div className="cluster"><TypeTag type={ev.type} />{ev.status && <StatusBadge status={ev.status} />}</div>
            <h2 id="next-title" className="feature__title"><Link to={`/events/${ev.slug}`}>{ev.title}</Link></h2>
            <p className="feature__summary">{ev.summary}</p>
            <p className="feature__when">
              {formatDateRange(ev.start, ev.end, ev)}{time && ` · ${time}`}
              {ev.venue && <><br /><FiMapPin aria-hidden="true" /> {ev.venue}</>}
            </p>
            {next?.status === 'upcoming' && <Countdown to={next.start} />}
            <div className="cluster">
              {next ? (
                <>
                  {next.registration.url && <a href={next.registration.url} target="_blank" rel="noopener noreferrer" className="btn btn--primary">Register <FiArrowUpRight aria-hidden="true" /></a>}
                  <AddToCalendar event={next} url={`${site.url}/events/${next.slug}`} />
                </>
              ) : (
                <>
                  <Link to={`/events/${ev.slug}`} className="btn btn--primary">Read the recap <FiArrowRight aria-hidden="true" /></Link>
                  {site.socials[0]?.url && <a href={site.socials[0].url} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">Follow {site.socials[0].handle}</a>}
                </>
              )}
            </div>
            {!next && <p className="feature__note">Nothing on the calendar yet. New events are announced here and on Instagram first.</p>}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Event index with a cursor-following preview ───────────────────────── */

function EventIndex({ past }) {
  const ratings = useAllRatings();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const showPreview = finePointer && !reduced;

  if (!past.length) return null;
  const rows = past.slice(0, 8);
  const active = rows.find((e) => e.slug === hovered);

  return (
    <section className="section section--sunken" aria-labelledby="past-title">
      <div className="container">
        <SectionHeader id="past-title" label="The record" title={<>Everything we&apos;ve <em>run so far</em></>} action={<Link to="/events" className="btn btn--text">All events <FiArrowRight aria-hidden="true" /></Link>} />
        <ol
          className="ev-index"
          role="list"
          onPointerMove={(e) => { x.set(e.clientX); y.set(e.clientY); }}
          onPointerLeave={() => setHovered(null)}
        >
          {rows.map((e) => {
            const d = dateBlock(e.start);
            const r = ratings.data[e.slug] || (e.rating.count ? e.rating : null);
            return (
              <li key={e.slug}>
                <Link
                  to={`/events/${e.slug}`}
                  className="ev-row"
                  style={{ '--tag': `var(--c-${e.type})` }}
                  onPointerEnter={() => setHovered(e.slug)}
                  onFocus={() => setHovered(null)}
                >
                  <span className="ev-row__date">{e.dateDisplay ? `${d.month} ${d.year}` : `${d.day} ${d.month} ${d.year}`}</span>
                  <span className="ev-row__title">{e.title}{e.flagship && <span className="ev-row__flag">flagship</span>}</span>
                  <TypeTag type={e.type} className="ev-row__type" />
                  <span className="ev-row__rating">
                    {r && r.count > 0 ? <><Stars value={r.average} size={11} /> {r.average.toFixed(1)}</> : ''}
                  </span>
                  <FiArrowUpRight className="ev-row__arrow" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      {showPreview && (
        <motion.div className="ev-preview" style={{ x: sx, y: sy }} aria-hidden="true">
          <AnimatePresence>
            {active && (
              <motion.div
                key={active.slug}
                className="ev-preview__card"
                initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: -2 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <EventCover event={active} sizes="320px" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

/* ── Team ──────────────────────────────────────────────────────────────── */

function TeamTeaser() {
  const lead = team.faculty.find((f) => f.isLead) || team.faculty[0];
  return (
    <section className="section band band--deep team-band" aria-labelledby="team-title">
      <div className="container team-teaser">
        <div className="team-teaser__intro">
          <SectionHeader id="team-title" label="The crew" title={<>Run by students. <em>Built together.</em></>}>
            A Captain and Vice Captain lead five student teams. Every workshop, hackathon and fest you see is planned, designed and run by this crew.
          </SectionHeader>
          {lead && (
            <p className="team-teaser__lead">
              <span className="team-teaser__role">Faculty Lead</span>
              <span className="team-teaser__name">{lead.name}</span>
            </p>
          )}
          <Link to="/team" className="btn btn--primary btn--lg">Meet the team <FiArrowRight aria-hidden="true" /></Link>
        </div>
        <ScrollReveal stagger as="ol" className="team-list" role="list">
          {team.teams.map((t, i) => (
            <li key={t.id}>
              <Link to={`/team#${t.id}`} className="team-list__item">
                <span className="team-list__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="team-list__name">{t.name}</span>
                <FiArrowUpRight className="team-list__arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Gallery: an editorial plate of five photos ────────────────────────── */

function GalleryPlate() {
  const photos = albums.flatMap((a) => a.photos.map((p) => ({ ...p, album: a }))).slice(0, 5);
  if (photos.length < 3) return null;
  return (
    <section className="section" aria-labelledby="gal-title">
      <div className="container">
        <SectionHeader id="gal-title" label="Gallery" title={<>Proof we were <em>there.</em></>} action={<Link to="/gallery" className="btn btn--ghost">Open the gallery <FiArrowRight aria-hidden="true" /></Link>} />
        <ScrollReveal stagger className="plate">
          {photos.map((p, i) => (
            <Link key={p.ref} to={`/gallery/${p.album.slug}`} className={`plate__fig plate__fig--${i + 1}`}>
              <Img src={p} alt={p.alt} sizes={i === 0 ? '(min-width: 900px) 50vw, 100vw' : '(min-width: 900px) 25vw, 50vw'} ratio={i === 0 ? '4 / 3' : '4 / 3'} />
              <span className="plate__cap"><span className="plate__n">Fig. {i + 1}</span> {p.caption ? truncate(p.caption, 60) : p.album.title}</span>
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
        <SectionHeader id="notes-title" label="Builder Notes" title={<>From the <em>journal</em></>} action={<Link to="/blog" className="btn btn--text">All posts <FiArrowRight aria-hidden="true" /></Link>} />
        <ScrollReveal>
          <Link to={`/blog/${post.slug}`} className="note-feature">
            {post.cover && <Img src={post.cover} alt={post.coverAlt} sizes="(min-width: 900px) 45vw, 100vw" ratio="16 / 10" />}
            <div className="note-feature__body">
              <p className="note-feature__meta">{formatDate(post.date)} · {post.minutes} min read{ev ? ` · ${ev.title}` : ''}</p>
              <h3>{post.title}</h3>
              <p className="muted">{post.excerpt}</p>
              <span className="note-feature__more">Read the post <FiArrowRight aria-hidden="true" /></span>
            </div>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Closing call to action ────────────────────────────────────────────── */

function IdeaBand() {
  return (
    <section className="idea" aria-labelledby="idea-title">
      <div className="container idea__inner">
        <p className="eyebrow">Your turn</p>
        <h2 id="idea-title" className="idea__title">Got a workshop idea, a hackathon theme or a speaker in <em>mind?</em></h2>
        <p className="idea__text">Tell us. The best events we run start as someone&apos;s suggestion.</p>
        <div className="cluster idea__cta">
          <Link to="/feedback?tab=suggest" className="btn btn--ink btn--lg">Drop an idea <FiArrowRight aria-hidden="true" /></Link>
          <Link to="/contact" className="btn btn--ghost btn--lg">Contact us</Link>
        </div>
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

  return (
    <>
      <Hero />
      <Figures />
      <Pillars />
      <Feature next={next} latest={past[0]} />
      <EventIndex past={past} />
      <TeamTeaser />
      <GalleryPlate />
      <LatestNote />
      <IdeaBand />
    </>
  );
}
