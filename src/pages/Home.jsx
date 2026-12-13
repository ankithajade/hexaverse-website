import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiBookOpen, FiChevronLeft, FiChevronRight, FiMapPin, FiTool, FiUsers } from 'react-icons/fi';
import { site, about, stats, upcomingEvents, pastEvents, team, albums, posts, getEvent, media } from '../lib/content';
import { formatDateRange, formatTimeRange, formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import { useAllRatings } from '../lib/ratings';
import { useNow } from '../hooks/useNow';
import { useMediaQuery } from '../hooks/useMediaQuery';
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
import AccordionGallery from '../components/bits/AccordionGallery';

/* ── Hero ──────────────────────────────────────────────────────────────── */

/** One big word, split into letters that drop in and jump on hover. */
function BigWord({ text, variant, offset = 0 }) {
  return (
    <span className={`hero__word hero__word--${variant}`} aria-hidden="true">
      {[...text].map((ch, i) => <span key={i} className="hero__ch" style={{ '--d': offset + i }}>{ch}</span>)}
    </span>
  );
}

function Hero() {
  const ref = useRef(null);
  const photo = site.hero?.image ? media(site.hero.image) : null;
  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title">
      {photo && (
        <div className="hero__bg" aria-hidden="true">
          <img src={photo.src} srcSet={photo.srcSet} sizes="100vw" alt="" fetchPriority="high" decoding="async" />
        </div>
      )}
      <div className="hero__grid" aria-hidden="true" />
      <CursorGrid targetRef={ref} peak={0.22} />

      <div className="hero__inner container">
        <div className="hero__lockup">
          <span className="hero__chip"><SbgMark size={20} /> AWS Student Builder Group</span>
          <span className="hero__x" aria-hidden="true" />
          <span className="hero__college">
            <img src="/brand/dbit-lockup-900.webp" alt="Don Bosco Institute of Technology, Bengaluru" width="900" height="317" />
          </span>
        </div>

        <h1 id="hero-title" className="hero__title">
          <span className="sr-only">AWS Student Builder Group, DBIT</span>
          <BigWord text="AWS" variant="aws" />{' '}
          <BigWord text="SBG" variant="sbg" offset={3} />{' '}
          <BigWord text="DBIT" variant="dbit" offset={6} />
        </h1>

        <p className="hero__tag">Build Beyond Boundaries</p>
        <p className="hero__lead">
          DBIT&apos;s cloud builders&apos; club. Students from every branch learning AWS by shipping real things together.
        </p>
        <div className="hero__cta cluster">
          <Link to="/events" className="btn btn--primary btn--lg">Explore events</Link>
          <Link to="/learn" className="btn btn--ghost btn--lg">Start learning AWS</Link>
        </div>
      </div>
    </section>
  );
}

/* ── What we do ────────────────────────────────────────────────────────── */

const PILLAR_LINKS = { learn: '/learn', build: '/events', connect: '/team' };
const PILLAR_ICONS = { learn: FiBookOpen, build: FiTool, connect: FiUsers };

function Pillars() {
  return (
    <section className="section pillars-section" aria-labelledby="what-title">
      <div className="container">
        <SectionHeader id="what-title" title="What the club does">
          Everything we run comes down to learning, building and connecting, over and over again.
        </SectionHeader>
        <ScrollReveal stagger className="pillars">
          {about.pillars.map((p) => {
            const Icon = PILLAR_ICONS[p.id] || FiArrowUpRight;
            return (
              <Link key={p.id} to={PILLAR_LINKS[p.id] || '/about'} className={`pillar pillar--${p.id}`}>
                <span className="pillar__icon"><Icon aria-hidden="true" /></span>
                <h3 className="pillar__title">{p.title}</h3>
                <p className="pillar__text">{p.text}</p>
                <FiArrowUpRight className="pillar__arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Stats ─────────────────────────────────────────────────────────────── */

function Stats() {
  if (!stats.length) return null;
  return (
    <section className="stats-band band band--ink band--grid" aria-label="Club impact in numbers">
      <ScrollReveal stagger className="stats container" as="dl">
        {stats.map((s, i) => (
          <div key={s.id} className={`stat stat--${i % 3}`}>
            <dt className="stat__label">{s.label}</dt>
            <dd className="stat__value tabular"><AnimatedNumber value={s.value} />{s.suffix}</dd>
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
        <SectionHeader id="next-title" title={next ? 'Next event' : 'No event scheduled yet'} action={<Link to="/events" className="btn btn--text">All events</Link>}>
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
              <p className="next__when">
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
                <span>The next one is being planned</span>
              </div>
              <div className="next__body">
                <p className="path-label">Most recent</p>
                <h3 className="next__title"><Link to={`/events/${latest.slug}`}>{latest.title}</Link></h3>
                <p className="muted">{latest.summary}</p>
                <p className="next__when">{formatDateRange(latest.start, latest.end, latest)}</p>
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
          title="Past events"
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
    <section className="section band band--violet band--grid team-band" aria-labelledby="team-title">
      <div className="container team-teaser">
        <div>
          <SectionHeader id="team-title" title="Run by students" action={null}>
            A Captain and Vice Captain lead five student teams. Every workshop, hackathon and fest you see is planned, designed and run by this crew.
          </SectionHeader>
          {lead && (
            <div className="team-teaser__lead">
              <Avatar person={lead} size="lg" />
              <div>
                <p className="team-teaser__role">Faculty lead</p>
                <p className="team-teaser__name">{lead.name}</p>
              </div>
            </div>
          )}
          <Link to="/team" className="btn btn--light btn--lg">Meet the team</Link>
        </div>
        <ScrollReveal stagger as="ul" className="team-teaser__teams" role="list">
          {team.teams.map((t) => (
            <li key={t.id}>
              <Link to={`/team#${t.id}`} className="team-tag">
                <span className="team-tag__name">{t.name}</span>
              </Link>
            </li>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ── Gallery teaser ────────────────────────────────────────────────────── */

function GalleryTeaser() {
  const narrow = useMediaQuery('(max-width: 640px)');
  const photos = albums.flatMap((a) => a.photos.map((p) => ({ ...p, album: a }))).slice(0, 7);
  if (photos.length < 3) return null;
  const items = photos.map((p) => ({
    image: p.src,
    label: p.label,
    alt: p.alt,
    link: `/gallery/${p.album.slug}`,
  }));
  return (
    <section className="section gallery-teaser" aria-labelledby="gal-title">
      <div className="container">
        <SectionHeader id="gal-title" title="Photos from our events" action={<Link to="/gallery" className="btn btn--ghost">Open the gallery</Link>} />
        <ScrollReveal>
          <AccordionGallery
            className="home-accordion"
            items={items}
            defaultIndex={2}
            orientation={narrow ? 'vertical' : 'horizontal'}
            expandRatio={narrow ? 0.5 : 0.46}
            height={narrow ? 380 : 480}
            gap={8}
            radius={6}
            tilt={4}
            parallax={0.4}
            overlayColor="#17141f"
            accentColor="#ffc65c"
            textColor="#ffffff"
          />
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
        <SectionHeader id="notes-title" title="From Builder Notes" action={<Link to="/blog" className="btn btn--text">All posts</Link>} />
        <ScrollReveal>
          <Link to={`/blog/${post.slug}`} className="note-feature">
            {post.cover && <Img src={post.cover} alt={post.coverAlt} sizes="(min-width: 900px) 45vw, 100vw" ratio="16 / 10" />}
            <div className="note-feature__body">
              <p className="muted">{formatDate(post.date)}, {post.minutes} min read{ev ? `. ${ev.title}` : ''}</p>
              <h3>{post.title}</h3>
              <p className="muted">{post.excerpt}</p>
              <span className="btn btn--text">Read the post</span>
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
    <section className="idea-band section--sunken" aria-labelledby="idea-title">
      <div className="container idea-band__inner">
        <div>
          <h2 id="idea-title" className="idea-band__title">Got a workshop idea, a hackathon theme or a speaker in mind?</h2>
          <p className="idea-band__text">Tell us. The best events we run start as someone&apos;s suggestion.</p>
        </div>
        <div className="cluster">
          <Link to="/feedback?tab=suggest" className="btn btn--primary btn--lg">Suggest an idea</Link>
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
