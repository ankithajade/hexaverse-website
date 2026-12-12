import { Link } from 'react-router-dom';
import { FiArrowUp, FiArrowUpRight } from 'react-icons/fi';
import SbgMark from './SbgMark';
import { SocialIcon } from './SocialIcon';
import { PRIMARY_NAV, MORE_NAV } from '../lib/nav';
import { site } from '../lib/content';

export default function SiteFooter() {
  const year = new Date().getFullYear();
  const socials = site.socials.filter((s) => s.url);

  return (
    <footer className="site-footer">
      <div className="site-footer__hero container">
        <div className="site-footer__tagline">
          <SbgMark size={44} className="site-footer__mark" />
          <p className="site-footer__line">
            Build <span className="accent">Beyond</span> Boundaries.
          </p>
        </div>
        <div className="site-footer__cta">
          <Link to="/events" className="btn btn--primary">See what&apos;s next</Link>
          <Link to="/learn" className="btn btn--ghost">Start learning</Link>
        </div>
      </div>

      <div className="site-footer__cols container">
        <div className="site-footer__col site-footer__col--about">
          <p className="site-footer__name">{site.name}</p>
          <p className="muted">
            A student-run cloud community at {site.college.name}, part of the{' '}
            <a className="link" href={site.programme.url} target="_blank" rel="noopener noreferrer">{site.programme.name}</a> programme.
          </p>
          <a href={`mailto:${site.email}`} className="site-footer__email mono">{site.email}</a>
        </div>

        <nav className="site-footer__col" aria-label="Footer: explore">
          <p className="path-label"><span className="path-label__prefix">/</span>explore</p>
          <ul role="list">
            {PRIMARY_NAV.filter((l) => l.to !== '/').map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
          </ul>
        </nav>

        <nav className="site-footer__col" aria-label="Footer: more">
          <p className="path-label"><span className="path-label__prefix">/</span>more</p>
          <ul role="list">
            {MORE_NAV.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
            <li><Link to="/privacy">Privacy</Link></li>
            <li><a href="/rss.xml">RSS feed</a></li>
          </ul>
        </nav>

        <div className="site-footer__col">
          <p className="path-label"><span className="path-label__prefix">/</span>find us</p>
          <address>
            <a href={site.college.website} target="_blank" rel="noopener noreferrer" className="site-footer__college">
              {site.college.name} <FiArrowUpRight aria-hidden="true" />
            </a>
            {site.college.addressLines.map((l) => <span key={l}>{l}</span>)}
          </address>
          {socials.length > 0 && (
            <ul className="site-footer__socials" role="list">
              {socials.map((s) => (
                <li key={s.platform}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`} title={s.label}>
                    <SocialIcon platform={s.platform} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="site-footer__base container">
        <p>© {year} {site.shortName}. {site.credits}</p>
        <p className="site-footer__legal">
          A student-run community website. Not an official Amazon Web Services site. AWS and related marks are trademarks of Amazon.com, Inc. or its affiliates.
        </p>
        <button
          type="button"
          className="to-top mono"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            document.getElementById('main')?.focus({ preventScroll: true });
          }}
        >
          <FiArrowUp aria-hidden="true" /> cd ~
        </button>
      </div>
    </footer>
  );
}
