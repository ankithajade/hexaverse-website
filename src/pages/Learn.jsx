import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiFileText, FiPlayCircle, FiMonitor, FiExternalLink } from 'react-icons/fi';
import { resources, materials } from '../lib/content';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import SectionHeader from '../components/SectionHeader';
import ScrollReveal from '../components/ScrollReveal';
import EmptyState from '../components/EmptyState';

const KIND_ICON = { slides: FiMonitor, recording: FiPlayCircle, video: FiPlayCircle, pdf: FiFileText };

function Level({ n }) {
  return (
    <span className="level" aria-label={`Level ${n} of 3`}>
      {[1, 2, 3].map((i) => <span key={i} className={`level__sq${i <= n ? ' is-on' : ''}`} aria-hidden="true" />)}
    </span>
  );
}

export default function Learn() {
  useSeo(metaFor.learn());
  const byEvent = materials.reduce((acc, m) => { (acc[m.event || 'Club materials'] ||= { slug: m.eventSlug, items: [] }).items.push(m); return acc; }, {});

  return (
    <>
      <PageHeader
        path="learn"
        title="Learn AWS, the builder way."
        lead={resources.intro}
      >
        <nav className="learn-jump cluster" aria-label="Jump to">
          {resources.levels.map((l, i) => (
            <a key={l.id} href={`#${l.id}`} className="chip"><Level n={i + 1} /> {l.title}</a>
          ))}
          <a href="#builder-id" className="chip">Builder ID guide</a>
          <a href="#materials" className="chip">Our slides & briefs</a>
        </nav>
      </PageHeader>

      {resources.levels.map((level, li) => (
        <section key={level.id} id={level.id} className={`section${li ? ' section--ruled' : ''}`} aria-labelledby={`${level.id}-h`}>
          <div className="container learn-level">
            <ScrollReveal className="learn-level__intro">
              <p className="path-label"><span className="path-label__prefix">/</span>path/{level.id}</p>
              <div className="learn-level__title-row">
                <h2 id={`${level.id}-h`}>{level.title}</h2>
                <Level n={li + 1} />
              </div>
              <p className="learn-level__sub">{level.subtitle}</p>
              {level.outcome && (
                <p className="learn-level__outcome"><span className="mono accent">outcome →</span> {level.outcome}</p>
              )}
            </ScrollReveal>
            <ScrollReveal stagger as="ol" role="list" className="learn-steps">
              {level.items.map((item, i) => (
                <li key={item.title}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="learn-card">
                    <span className="learn-card__step mono">{String(i + 1).padStart(2, '0')}</span>
                    <span className="learn-card__body">
                      <span className="learn-card__top mono">
                        <span>{item.provider}</span>
                        <span className="learn-card__tags">
                          {item.format && <span>{item.format}</span>}
                          {item.duration && <span>{item.duration}</span>}
                          {item.free ? <span className="learn-card__free">free</span> : <span className="learn-card__paid">paid exam</span>}
                        </span>
                      </span>
                      <span className="learn-card__title">{item.title}</span>
                      <span className="learn-card__text">{item.text}</span>
                    </span>
                    <FiArrowUpRight className="learn-card__arrow" aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ScrollReveal>
          </div>
        </section>
      ))}

      <section id="builder-id" className="section section--sunken" aria-labelledby="bid-h">
        <div className="container builder-id">
          <ScrollReveal>
            <p className="path-label"><span className="path-label__prefix">&gt;_</span>setup</p>
            <h2 id="bid-h">{resources.builderId.title}</h2>
            <p className="lead">{resources.builderId.text}</p>
            <a href={resources.builderId.url} target="_blank" rel="noopener noreferrer" className="btn btn--primary" style={{ marginTop: 24 }}>
              Create your Builder ID <FiExternalLink aria-hidden="true" />
            </a>
          </ScrollReveal>
          <ScrollReveal stagger as="ol" role="list" className="bid-steps">
            {resources.builderId.steps.map((s, i) => (
              <li key={s.title} className="bid-step">
                <span className="bid-step__n mono">{i + 1}</span>
                <div>
                  <h3 className="bid-step__title">{s.title}</h3>
                  <p className="muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>

      <section className="section" aria-labelledby="official-h">
        <div className="container">
          <SectionHeader id="official-h" label="official" title="Free learning from AWS">
            Bookmark these. They&apos;re where almost everything on this page comes from.
          </SectionHeader>
          <ScrollReveal stagger as="ul" role="list" className="official">
            {resources.official.map((o) => (
              <li key={o.url}>
                <a href={o.url} target="_blank" rel="noopener noreferrer" className="official__card">
                  <span className="official__title">{o.title} <FiArrowUpRight aria-hidden="true" /></span>
                  <span className="muted">{o.text}</span>
                  <span className="official__url mono">{o.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                </a>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>

      <section id="materials" className="section section--ruled" aria-labelledby="mat-h">
        <div className="container">
          <SectionHeader id="mat-h" label="materials" title="Our workshop slides, briefs & recordings">
            Everything we&apos;ve shared at our own events, in one place.
          </SectionHeader>
          {materials.length === 0 ? (
            <EmptyState title="Nothing uploaded yet" command="ls ./materials">Slides and recordings from our next workshop will appear here.</EmptyState>
          ) : (
            Object.entries(byEvent).map(([event, group]) => (
              <div key={event} className="mat-group">
                <h3 className="mat-group__title">
                  {group.slug ? <Link to={`/events/${group.slug}`}>{event}</Link> : event}
                  <span className="mono muted"> · {group.items.length}</span>
                </h3>
                <ul className="files" role="list">
                  {group.items.map((m) => {
                    const Icon = KIND_ICON[m.kind] || FiFileText;
                    return (
                      <li key={m.url}>
                        <a href={m.url} target="_blank" rel="noopener noreferrer" className="file">
                          <Icon aria-hidden="true" />
                          <span className="file__name">{m.title}</span>
                          <span className="file__kind mono">{(m.kind || 'link').toUpperCase()}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
