import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiTool, FiZap, FiCompass, FiAward, FiUsers, FiFlag } from 'react-icons/fi';
import { about, site, team } from '../lib/content';
import { formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import SectionHeader from '../components/SectionHeader';
import ScrollReveal from '../components/ScrollReveal';
import SbgMark from '../components/SbgMark';
import { Avatar } from '../components/Person';
import Img from '../components/Img';

const BENEFIT_ICONS = [FiTool, FiZap, FiCompass, FiAward, FiUsers, FiFlag];

export default function About() {
  useSeo(metaFor.about());
  const lead = team.faculty.find((f) => f.isLead) || team.faculty[0];
  const quote = about.facultyMessage?.quote;

  return (
    <>
      <PageHeader path="about" title="A club for people who build." lead={about.intro} />

      <section className="section">
        <div className="container about-mission">
          <ScrollReveal className="about-mission__text">
            <p className="path-label"><span className="path-label__prefix">/</span>mission</p>
            <p className="about-mission__statement">{about.mission}</p>
          </ScrollReveal>
          <ScrollReveal className="about-mission__pillars">
            {about.pillars.map((p, i) => (
              <div key={p.id} className="mini-pillar">
                <span className="mono muted">0{i + 1}</span>
                <span className="mini-pillar__title">{p.title}</span>
                <span className="mini-pillar__cmd mono"><span className="accent">$</span> {p.command}</span>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      <section className="section section--sunken" aria-labelledby="benefits-title">
        <div className="container">
          <SectionHeader id="benefits-title" label="what-you-get" title="What members get">
            Membership isn&apos;t a badge. It&apos;s access to people, tools and chances to build that you won&apos;t get from a syllabus.
          </SectionHeader>
          <ScrollReveal stagger className="benefits" as="ul" role="list">
            {about.benefits.map((b, i) => {
              const Icon = BENEFIT_ICONS[i % BENEFIT_ICONS.length];
              return (
                <li key={b.title} className="benefit">
                  <span className="benefit__icon"><Icon aria-hidden="true" /></span>
                  <h3 className="benefit__title">{b.title}</h3>
                  <p className="benefit__text">{b.text}</p>
                </li>
              );
            })}
          </ScrollReveal>
        </div>
      </section>

      <section className="section" aria-labelledby="programme-title">
        <div className="container programme">
          <ScrollReveal className="programme__card grid-paper">
            <SbgMark size={72} animated className="programme__mark" />
            <p className="mono programme__tag">part of a global network</p>
          </ScrollReveal>
          <ScrollReveal className="programme__text">
            <p className="path-label"><span className="path-label__prefix">/</span>programme</p>
            <h2 id="programme-title">Part of {site.programme.name}</h2>
            <p className="lead">{site.programme.blurb}</p>
            <p className="muted" style={{ marginTop: 12 }}>
              Being part of the programme connects DBIT students to AWS learning resources, the AWS builder community and other Student Builder Groups.
            </p>
            <a href={site.programme.url} target="_blank" rel="noopener noreferrer" className="btn btn--ghost" style={{ marginTop: 24 }}>
              Visit AWS Builder Center <FiArrowUpRight aria-hidden="true" />
            </a>
          </ScrollReveal>
        </div>
      </section>

      {lead && (
        <section className="section section--ruled" aria-labelledby="faculty-title">
          <div className="container faculty-lead">
            <ScrollReveal className="faculty-lead__photo">
              <Avatar person={lead} size="xl" />
            </ScrollReveal>
            <ScrollReveal className="faculty-lead__text">
              <p className="path-label"><span className="path-label__prefix">/</span>faculty lead</p>
              <h2 id="faculty-title">{lead.name}</h2>
              <p className="faculty-lead__role">{lead.role}{lead.department ? ` · ${lead.department}` : ''}</p>
              {quote ? (
                <blockquote className="faculty-lead__quote">
                  <p>&ldquo;{quote}&rdquo;</p>
                </blockquote>
              ) : (
                <p className="lead">
                  {lead.name} guides the club and its Event Management team, working with four faculty coordinators who each mentor one of our student teams.
                </p>
              )}
              <Link to="/team" className="btn btn--text" style={{ paddingLeft: 0, marginTop: 16 }}>Meet all faculty coordinators <FiArrowRight aria-hidden="true" /></Link>
            </ScrollReveal>
          </div>
        </section>
      )}

      <section className="section section--ruled" aria-labelledby="timeline-title">
        <div className="container container--mid">
          <SectionHeader id="timeline-title" label="git log --oneline" prefix="$ " title="Milestones" />
          <ol className="milestones" role="list">
            {about.milestones.map((m, i) => (
              <ScrollReveal as="li" key={i} className="milestone">
                <span className="milestone__date mono">{m.date ? formatDate(m.date, { month: 'short', year: 'numeric' }) : 'the beginning'}</span>
                <span className="milestone__dot" aria-hidden="true" />
                <div className="milestone__body">
                  <h3 className="milestone__title">
                    {m.link ? <Link to={m.link}>{m.title} <FiArrowUpRight aria-hidden="true" className="ext-arrow" /></Link> : m.title}
                  </h3>
                  {m.text && <p className="muted">{m.text}</p>}
                </div>
              </ScrollReveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--ruled" aria-labelledby="college-title">
        <div className="container college">
          <ScrollReveal>
            <p className="path-label"><span className="path-label__prefix">/</span>home base</p>
            <h2 id="college-title">{site.college.name}</h2>
            <p className="lead">We&apos;re based at DBIT in Kumbalagodu, on Mysore Road, Bengaluru. Most of our events run here, and we&apos;ve started taking workshops beyond it.</p>
            <div className="cluster" style={{ marginTop: 24 }}>
              <a href={site.college.website} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">DBIT website <FiArrowUpRight aria-hidden="true" /></a>
              <Link to="/contact" className="btn btn--text">How to find us <FiArrowRight aria-hidden="true" /></Link>
            </div>
          </ScrollReveal>
          <ScrollReveal className="college__logo">
            <Img src={{ src: '/brand/dbit-lockup.webp', width: 640, height: 225, color: '#ffffff' }} alt={`${site.college.name} logo`} fit="contain" />
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
