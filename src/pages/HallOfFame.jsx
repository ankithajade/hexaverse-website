import { Link } from 'react-router-dom';
import { FiAward, FiArrowUpRight, FiStar, FiCheckCircle } from 'react-icons/fi';
import { hallOfFame } from '../lib/content';
import { formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import SectionHeader from '../components/SectionHeader';
import ScrollReveal from '../components/ScrollReveal';
import EmptyState from '../components/EmptyState';
import { Avatar } from '../components/Person';

const PLACE = { 1: '1st', 2: '2nd', 3: '3rd' };

export default function HallOfFame() {
  useSeo(metaFor.hallOfFame());
  const { winners, achievements, certifications } = hallOfFame;
  const certCounts = certifications.reduce((acc, c) => { acc[c.cert] = (acc[c.cert] || 0) + 1; return acc; }, {});

  return (
    <>
      <PageHeader
        path="hall-of-fame"
        title="Hall of Fame"
        lead={hallOfFame.intro}
        aside={
          <dl className="hof-totals mono">
            <div><dt>winners</dt><dd>{winners.length}</dd></div>
            <div><dt>achievements</dt><dd>{achievements.length}</dd></div>
            <div><dt>certs</dt><dd>{certifications.length}</dd></div>
          </dl>
        }
      />

      <section className="section" aria-labelledby="win-h">
        <div className="container">
          <SectionHeader id="win-h" label="winners" title="Hackathon & competition winners" />
          {winners.length === 0 ? (
            <EmptyState title="Winners will be listed here" command="cat ./winners.json">
              Results from AfterHours and our competitions are being added. Check the event pages for updates.
            </EmptyState>
          ) : (
            <ScrollReveal stagger as="ul" role="list" className="hof-grid">
              {winners.map((w, i) => (
                <li key={i} className={`hof-card${w.place === 1 ? ' hof-card--gold' : ''}`}>
                  <span className="hof-card__place mono"><FiAward aria-hidden="true" /> {w.placeLabel || PLACE[w.place] || 'Winner'}</span>
                  <p className="hof-card__name">{w.team || w.name}</p>
                  {w.members?.length > 0 && <p className="muted hof-card__members">{w.members.join(', ')}</p>}
                  {w.project && <p className="hof-card__project">{w.project}</p>}
                  {w.eventSlug ? <Link to={`/events/${w.eventSlug}`} className="hof-card__event mono">{w.event} <FiArrowUpRight aria-hidden="true" /></Link> : w.event && <p className="hof-card__event mono">{w.event}</p>}
                </li>
              ))}
            </ScrollReveal>
          )}
        </div>
      </section>

      <section className="section section--ruled" aria-labelledby="ach-h">
        <div className="container">
          <SectionHeader id="ach-h" label="achievements" title="Member achievements">
            Internships, external hackathon wins, talks, open-source work. If a member did something worth celebrating, it goes here.
          </SectionHeader>
          {achievements.length === 0 ? (
            <EmptyState title="Nothing listed yet" command="git log --grep=win">Did something you&apos;re proud of? <Link className="link" to="/contact">Tell us</Link>.</EmptyState>
          ) : (
            <ScrollReveal stagger as="ul" role="list" className="ach-list">
              {achievements.map((a, i) => (
                <li key={i} className="ach">
                  <FiStar className="ach__icon" aria-hidden="true" />
                  <div>
                    <p className="ach__title">{a.title}</p>
                    <p className="muted">{[a.name, a.date && formatDate(a.date, { month: 'short', year: 'numeric' })].filter(Boolean).join(' · ')}</p>
                    {a.text && <p className="ach__text">{a.text}</p>}
                  </div>
                  {a.link && <a className="btn btn--text" href={a.link} target="_blank" rel="noopener noreferrer">Details <FiArrowUpRight aria-hidden="true" /></a>}
                </li>
              ))}
            </ScrollReveal>
          )}
        </div>
      </section>

      <section className="section section--ruled" aria-labelledby="cert-h">
        <div className="container">
          <SectionHeader id="cert-h" label="certifications" title="AWS certifications earned">
            Every certification here started with a Builder ID. <Link className="link" to="/learn">Start yours</Link>.
          </SectionHeader>
          {certifications.length === 0 ? (
            <EmptyState title="The first cert is up for grabs" command="aws certify --first">Members who earn an AWS certification get listed here.</EmptyState>
          ) : (
            <>
              <ul className="chips cert-summary" role="list">
                {Object.entries(certCounts).map(([c, n]) => <li key={c} className="chip">{c} <span className="chip__n">×{n}</span></li>)}
              </ul>
              <ScrollReveal stagger as="ul" role="list" className="people-grid">
                {certifications.map((c, i) => (
                  <li key={i} className="person cert">
                    <Avatar person={c} size="sm" />
                    <div className="person__text">
                      <p className="person__name">{c.name}</p>
                      <p className="person__role"><FiCheckCircle aria-hidden="true" className="cert__check" /> {c.cert}</p>
                      {c.date && <p className="person__dept mono">{formatDate(c.date, { month: 'short', year: 'numeric' })}</p>}
                    </div>
                    {c.credly && <a href={c.credly} target="_blank" rel="noopener noreferrer" className="btn btn--text btn--sm" aria-label={`Verify ${c.name}'s ${c.cert} badge`}>Verify</a>}
                  </li>
                ))}
              </ScrollReveal>
            </>
          )}
        </div>
      </section>
    </>
  );
}
