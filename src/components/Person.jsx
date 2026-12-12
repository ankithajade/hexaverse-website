import { FaLinkedinIn, FaGithub } from 'react-icons/fa6';
import { FiMail } from 'react-icons/fi';
import Img from './Img';
import { initials, hasName } from '../lib/content-core';

export function Avatar({ person, size = 'md' }) {
  const ref = person.photo;
  return (
    <span className={`avatar avatar--${size}`}>
      {ref ? <Img src={ref} alt="" sizes="200px" ratio="1 / 1" /> : <span className="avatar__initials mono" aria-hidden="true">{initials(person.name)}</span>}
    </span>
  );
}

/**
 * Team member card. If the name hasn't been filled in yet, renders an
 * understated "to be announced" slot instead of a broken card.
 */
export default function PersonCard({ person, badge, compact = false }) {
  if (!hasName(person)) {
    return (
      <div className={`person person--tba${compact ? ' person--compact' : ''}`}>
        <span className="avatar avatar--md avatar--tba" aria-hidden="true"><span>?</span></span>
        <div className="person__text">
          <p className="person__name">To be announced</p>
          <p className="person__role">{person?.role}</p>
        </div>
      </div>
    );
  }
  const links = [
    person.linkedin && { href: person.linkedin, label: 'LinkedIn', Icon: FaLinkedinIn },
    person.github && { href: person.github, label: 'GitHub', Icon: FaGithub },
    person.email && { href: `mailto:${person.email}`, label: 'Email', Icon: FiMail },
  ].filter(Boolean);
  return (
    <article className={`person${compact ? ' person--compact' : ''}`}>
      <Avatar person={person} size={compact ? 'sm' : 'md'} />
      <div className="person__text">
        <h4 className="person__name">{person.name}</h4>
        <p className="person__role">{person.role}</p>
        {(person.department || person.year) && <p className="person__dept mono">{[person.department, person.year].filter(Boolean).join(' · ')}</p>}
      </div>
      {badge && <span className={`person__badge mono person__badge--${badge.toLowerCase()}`}>{badge}</span>}
      {links.length > 0 && (
        <div className="person__links">
          {links.map(({ href, label, Icon }) => (
            <a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" aria-label={`${person.name} on ${label}`}>
              <Icon aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
