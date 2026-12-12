import { Link, useSearchParams } from 'react-router-dom';
import { team, teamArchive, rosterCount, hasName } from '../lib/content';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import SectionHeader from '../components/SectionHeader';
import ScrollReveal from '../components/ScrollReveal';
import PersonCard, { Avatar } from '../components/Person';
import EmptyState from '../components/EmptyState';

const yearSlug = (y) => String(y).replace(/[–—]/g, '-');

function FacultyCard({ f }) {
  return (
    <article className={`fac${f.isLead ? ' fac--lead' : ''}`}>
      <Avatar person={f} size="xl" />
      <div className="fac__body">
        {f.isLead && <span className="fac__tag mono">faculty lead</span>}
        <h3 className="fac__name">{f.name}</h3>
        <p className="fac__role">{f.role}</p>
        {f.department && <p className="fac__dept mono">{f.department}</p>}
        {(f.linkedin || f.email) && (
          <p className="fac__links">
            {f.email && <a className="link" href={`mailto:${f.email}`}>Email</a>}
            {f.linkedin && <a className="link" href={f.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
          </p>
        )}
      </div>
    </article>
  );
}

function Roster({ data }) {
  const empty = rosterCount(data) === 0;
  return (
    <>
      <div className="org">
        <ScrollReveal className="org__top">
          <div className="org__node org__node--captain">
            <PersonCard person={{ role: 'Captain', ...data.captain }} badge={hasName(data.captain) ? 'Core' : null} />
          </div>
          <div className="org__node">
            <PersonCard person={{ role: 'Vice Captain', ...data.viceCaptain }} badge={hasName(data.viceCaptain) ? 'Core' : null} />
          </div>
        </ScrollReveal>
        <div className="org__trunk" aria-hidden="true" />
      </div>

      <div className="org-teams">
        {data.teams.map((t, i) => {
          const associates = [...(t.coLeads || []).map((p) => ({ role: 'Co-Lead', ...p })), ...(t.specialRoles || []), ...(t.members || []).map((p) => ({ role: 'Member', ...p }))].filter(hasName);
          return (
            <ScrollReveal as="section" key={t.id} id={t.id} className="org-team" aria-labelledby={`${t.id}-h`}>
              <header className="org-team__head">
                <span className="org-team__num mono">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 id={`${t.id}-h`} className="org-team__name">{t.name}</h3>
                  {t.faculty && <p className="org-team__fac mono">faculty: {t.faculty}</p>}
                </div>
              </header>
              {t.blurb && <p className="org-team__blurb muted">{t.blurb}</p>}
              <div className="org-team__people">
                <PersonCard person={{ role: 'Team Lead', ...t.lead }} badge={hasName(t.lead) ? 'Core' : null} compact />
                {associates.map((p) => <PersonCard key={p.name} person={p} badge="Associate" compact />)}
              </div>
            </ScrollReveal>
          );
        })}
      </div>
      {empty && (
        <p className="org-note mono"><span className="accent">note:</span> the student roster for {data.academicYear} is being finalised. Check back soon.</p>
      )}
    </>
  );
}

export default function Team() {
  useSeo(metaFor.team());
  const [params, setParams] = useSearchParams();
  const years = [team, ...teamArchive];
  const selected = years.find((y) => yearSlug(y.academicYear) === params.get('year')) || team;
  const isCurrent = selected === team;

  return (
    <>
      <PageHeader
        path="team"
        title="The people behind the builds."
        lead="Faculty coordinators who guide us, and a student crew of five teams that plans, designs, runs and supports every event."
        aside={years.length > 1 && (
          <div className="year-switch">
            <label htmlFor="year" className="mono muted">academic year</label>
            <select
              id="year"
              className="select"
              value={yearSlug(selected.academicYear)}
              onChange={(e) => setParams(e.target.value === yearSlug(team.academicYear) ? {} : { year: e.target.value }, { replace: true, preventScrollReset: true })}
            >
              {years.map((y, i) => <option key={y.academicYear} value={yearSlug(y.academicYear)}>{y.academicYear}{i === 0 ? ' (current)' : ''}</option>)}
            </select>
          </div>
        )}
      />

      {selected.faculty?.length > 0 && (
        <section className="section" aria-labelledby="fac-title">
          <div className="container">
            <SectionHeader id="fac-title" label="faculty" title="Faculty coordinators">
              Each of our five teams is mentored by a faculty coordinator from DBIT.
            </SectionHeader>
            <ScrollReveal stagger className="fac-grid">
              {selected.faculty.map((f) => <FacultyCard key={f.name} f={f} />)}
            </ScrollReveal>
          </div>
        </section>
      )}

      <section className="section section--ruled" aria-labelledby="crew-title">
        <div className="container">
          <SectionHeader
            id="crew-title"
            label={`crew/${yearSlug(selected.academicYear)}`}
            title={isCurrent ? 'Student crew' : `Student crew, ${selected.academicYear}`}
            action={
              <ul className="legend" role="list" aria-label="Membership levels">
                <li><span className="person__badge person__badge--core mono">Core</span> Captain, Vice Captain &amp; Team Leads</li>
                <li><span className="person__badge person__badge--associate mono">Associate</span> Co-Leads, special roles &amp; members</li>
              </ul>
            }
          >
            A Captain and Vice Captain lead five teams. Team Leads are core members; Co-Leads, special roles and members are associate members.
          </SectionHeader>
          {selected.teams?.length ? <Roster data={selected} /> : <EmptyState title="No roster for this year yet" />}
        </div>
      </section>

      <section className="section section--ruled" aria-labelledby="past-title">
        <div className="container">
          <SectionHeader id="past-title" label="archive" title="Past teams" />
          {teamArchive.length ? (
            <ul className="archive" role="list">
              {teamArchive.map((y) => (
                <li key={y.academicYear}>
                  <Link to={`/team?year=${yearSlug(y.academicYear)}`} className="archive__item" onClick={() => window.scrollTo({ top: 0 })}>
                    <span className="archive__year mono">{y.academicYear}</span>
                    <span className="muted">{rosterCount(y) ? `${rosterCount(y)} members` : 'roster coming soon'}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="This is our first listed team" command="ls ./team/archive">Previous years will appear here as they’re added.</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
