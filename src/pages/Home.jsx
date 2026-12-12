import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiBookOpen, FiChevronLeft, FiChevronRight, FiMapPin, FiTool, FiUsers } from 'react-icons/fi';
import { site, about, stats, upcomingEvents, pastEvents, team, albums, posts, getEvent, media, truncate } from '../lib/content';
import { formatDateRange, formatTimeRange, formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import { useAllRatings } from '../lib/ratings';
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

/** One big word, split into letters that slide in and lift on hover. */
function BigWord({ text, variant, offset = 0 }) {
  return (
    <span className={`hero__word hero__word--${variant}`} aria-hidden="true">
      {[...text].map((ch, i) => <span key={i} className="hero__ch" style={{ '--d': offset + i }}>{ch}</span>)}
    </span>
  );
}

/** An annotation pinned to the drawing: a dot, a leader line and a label. */
function Callout({ className, children }) {
  return (
    <span className={`callout ${className}`} aria-hidden="true">
      <span className="callout__label">{children}</span>
      <span className="callout__leader" />
      <span className="callout__dot" />
    </span>
  );
}

function Hero() {
  const ref = useRef(null);
  const photo = site.hero?.image ? media(site.hero.image) : null;
  const eventsStat = stats.find((s) => s.id === 'events');
  const deptStat = stats.find((s) => s.id === 'departments');
  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title">
      {photo && (
        <div className="hero__bg" aria-hidden="true">
          <img src={photo.src} srcSet={photo.srcSet} sizes="100vw" alt="" fetchPriority="high" decoding="async" />
        </div>
      )}
      <div className="hero__grid" aria-hidden="true" />
      <CursorGrid targetRef={ref} peak={0.2} />

      <div className="hero__inner container">
        <div className="hero__block">
          <span className="hero__block-cell"><SbgMark size={18} /> AWS Student Builder Group</span>
          <span className="hero__block-cell hero__block-cell--logo">
            <img src="/brand/dbit-lockup-900.webp" alt="Don Bosco Institute of Technology, Bengaluru" width="900" height="317" />
          </span>
        </div>

        <div className="hero__drawing">
          <Callout className="callout--a">{eventsStat ? `${eventsStat.value} events hosted` : 'Events all year'}</Callout>
          <Callout className="callout--b">{deptStat ? `${deptStat.value} departments, one club` : 'Every department'}</Callout>
          <Callout className="callout--c"><FiMapPin /> Bengaluru, Karnataka</Callout>

          <h1 id="hero-title" className="hero__title">
            <span className="sr-only">AWS Student Builder Group, DBIT</span>
            <BigWord text="AWS" variant="aws" />{' '}
            <BigWord text="SBG" variant="sbg" offset={3} />{' '}
            <BigWord text="DBIT" variant="dbit" offset={6} />
          </h1>

          <p className="hero__dim">
            <span className="hero__dim-line" aria-hidden="true" />
            <span className="hero__tag">Build <span className="hero__tag-em">Beyond</span> Boundaries</span>
            <span className="hero__dim-line" aria-hidden="true" />
          </p>
        </div>

        <p className="hero__lead">
          DBIT&apos;s cloud builders&apos; club. Students from every branch learning AWS by shipping real things together.
        </p>
        <div className="hero__cta cluster">
          <Link to="/events" className="btn btn--primary btn--lg">Explore events <FiArrowRight aria-hidden="true" /></Link>
          <Link to="/learn" className="btn btn--ghost btn--lg">Start learning AWS</Link>
        </div>
      </div>
    </section>
  );
}

/** A measuring rule between the hero and the page. */
function Ruler() {
  return (
    <div className="ruler" aria-hidden="true">
      <div className="ruler__ticks" />
      <div className="ruler__labels container">
        {['Learn', 'Build', 'Connect'].map((w, i) => <span key={w} style={{ '--i': i }}>{w}</span>)}
      </div>
    </div>
  );
}

/* ── What we do: three plates ──────────────────────────────────────────── */

const PILLAR_LINKS = { learn: '/learn', build: '/events', connect: '/team' };
const PILLAR_ICONS = { learn: FiBookOpen, build: FiTool, connect: FiUsers };

function Pillars() {
  return (
    <section className="section pillars-section" aria-labelledby="what-title">
      <div className="container">
        <SectionHeader id="what-title" label="What we do" title={<>Three verbs. <span className="mark">One habit.</span></>}>
          Everything we run comes down to learning, building and connecting, over and over again.
        </SectionHeader>
        <ScrollReveal stagger className="pillars">
          {about.pillars.map((p, i) => {
            const Icon = PILLAR_ICONS[p.id] || FiArrowUpRight;
            return (
              <Link key={p.id} to={PILLAR_LINKS[p.id] || '/about'} className={`pillar pillar--${p.id}`}>
                <span className="pillar__top">
                  <span className="pillar__num">Plate {String(i + 1).padStart(2, '0')}</span>
                  <FiArrowUpRight className="pillar__arrow" aria-hidden="true" />
                </span>
                <span className="pillar__figure"><Icon aria-hidden="true" /></span>
                <h3 className="pillar__title">{p.title}</h3>
                <p className="pillar__text">{p.text}</p>
              </Link>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Stats as a spec sheet ─────────────────────────────────────────────── */

function Stats() {
  if (!stats.length) return null;
  return (
    <section className="section section--tight section--ruled" aria-labelledby="spec-title">
      <div className="container spec">
        <div className="spec__intro">
          <p className="path-label"><span>Specification</span></p>
          <h2 id="spec-title" className="spec__title">By the numbers</h2>
          <p className="muted">Counted from every event on this site, so it stays honest.</p>
        </div>
        <ScrollReveal stagger className="spec__table" as="dl">
          {stats.map((s) => (
            <div key={s.id} className="spec__row">
              <dt className="spec__label">{s.label}</dt>
              <dd className="spec__value tabular"><AnimatedNumber value={s.value} />{s.suffix}</dd>
            </div>
          ))}
        </ScrollReveal>
      </div>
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
          <ScrollReveal className="next tick-card">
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
            <ScrollReveal className="next next--empty tick-card">
              <div className="next__empty-art" aria-hidden="true">
                <SbgMark size={88} animated />
                <span className="next__empty-status">Status: planning</span>
              </div>
              <div className="next__body">
                <p className="path-label"><span>Most recent</span></p>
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

/* ── Team: a schematic of the crew ─────────────────────────────────────── */

function TeamTeaser() {
  const lead = team.faculty.find((f) => f.isLead) || team.faculty[0];
  return (
    <section className="section band band--violet band--grid team-band" aria-labelledby="team-title">
      <div className="container team-teaser">
        <div>
          <SectionHeader id="team-title" label="Team" title={<>Run by students.<br />Built together.</>} action={null}>
            A Captain and Vice Captain lead five student teams. Every workshop, hackathon and fest you see is planned, designed and run by this crew.
          </SectionHeader>
          <Link to="/team" className="btn btn--ghost btn--lg">Meet the team <FiArrowRight aria-hidden="true" /></Link>
        </div>
        <div className="schematic">
          {lead && (
            <div className="schematic__node schematic__node--lead">
              <Avatar person={lead} size="sm" />
              <span>
                <span className="schematic__role">Faculty Lead</span>
                <span className="schematic__name">{lead.name}</span>
              </span>
            </div>
          )}
          <div className="schematic__node schematic__node--crew">
            <span className="schematic__role">Captain · Vice Captain</span>
          </div>
          <ScrollReveal stagger as="ul" className="schematic__teams" role="list">
            {team.teams.map((t, i) => (
              <li key={t.id}>
                <Link to={`/team#${t.id}`} className="schematic__team">
                  <span className="schematic__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="schematic__team-name">{t.name}</span>
                  <FiArrowRight className="schematic__arrow" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

/* ── Gallery: a contact sheet ──────────────────────────────────────────── */

function GalleryTeaser() {
  const photos = albums.flatMap((a) => a.photos.map((p) => ({ ...p, album: a }))).slice(0, 5);
  if (photos.length < 3) return null;
  return (
    <section className="section gallery-teaser" aria-labelledby="gal-title">
      <div className="container">
        <SectionHeader id="gal-title" label="Gallery" title={<>Proof we were <span className="mark mark--orange">there.</span></>} action={<Link to="/gallery" className="btn btn--ghost">Open the gallery <FiArrowRight aria-hidden="true" /></Link>} />
        <ScrollReveal stagger className="sheet">
          {photos.map((p, i) => (
            <Link key={p.ref} to={`/gallery/${p.album.slug}`} className={`frame frame--${i + 1}`}>
              <span className="frame__img"><Img src={p} alt={p.alt} sizes="(min-width: 900px) 30vw, 50vw" ratio="4 / 3" /></span>
              <span className="frame__meta">
                <span className="frame__n">{String(i + 1).padStart(2, '0')}A</span>
                <span className="frame__cap">{p.caption ? truncate(p.caption, 48) : p.album.title}</span>
              </span>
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
        <SectionHeader id="notes-title" label="Builder Notes" title="From the blog" action={<Link to="/blog" className="btn btn--text">All posts <FiArrowRight aria-hidden="true" /></Link>} />
        <ScrollReveal>
          <Link to={`/blog/${post.slug}`} className="note-feature tick-card">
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

/* ── Closing call to action ────────────────────────────────────────────── */

function IdeaBand() {
  return (
    <section className="section section--sunken idea" aria-labelledby="idea-title">
      <div className="container">
        <div className="idea__sheet tick-card">
          <div>
            <p className="path-label"><span>Open request</span></p>
            <h2 id="idea-title" className="idea__title">Got a workshop idea, a hackathon theme or a speaker in mind?</h2>
            <p className="idea__text">Tell us. The best events we run start as someone&apos;s suggestion.</p>
          </div>
          <div className="cluster">
            <Link to="/feedback?tab=suggest" className="btn btn--primary btn--lg">Drop an idea <FiArrowRight aria-hidden="true" /></Link>
            <Link to="/contact" className="btn btn--ghost btn--lg">Contact us</Link>
          </div>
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
      <Ruler />
      <Pillars />
      <Stats />
      <NextEvent next={next} latest={past[0]} />
      <Highlights past={past} />
      <TeamTeaser />
      <GalleryTeaser />
      <LatestNote />
      <IdeaBand />
    </>
  );
}
