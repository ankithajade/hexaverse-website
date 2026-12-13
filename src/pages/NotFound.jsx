import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PRIMARY_NAV, MORE_NAV } from '../lib/nav';
import { events, posts } from '../lib/content';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';

const ROUTES = [...PRIMARY_NAV, ...MORE_NAV, { to: '/privacy', label: 'Privacy' }].map((l) => ({ path: l.to === '/' ? '~' : l.to.slice(1), to: l.to }));
const ALL_PATHS = [
  ...ROUTES.map((r) => r.to),
  ...events.map((e) => `/events/${e.slug}`),
  ...posts.map((p) => `/blog/${p.slug}`),
];

// Levenshtein distance, for "did you mean".
function dist(a, b) {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return m[a.length][b.length];
}

function suggest(path) {
  const p = path.toLowerCase().replace(/\/+$/, '');
  const last = p.split('/').pop();
  return ALL_PATHS
    .map((c) => ({ c, d: dist(p, c) - (last.length >= 3 && c.includes(last) ? 4 : 0) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .filter((x) => x.d <= Math.max(3, Math.floor(p.length * 0.4)))
    .map((x) => x.c);
}

export default function NotFound() {
  useSeo(metaFor.notFound());
  const { pathname } = useLocation();
  const suggestions = useMemo(() => suggest(pathname), [pathname]);

  return (
    <section className="nf">
      <div className="bg-grid grid-paper grid-paper--fade" aria-hidden="true" />
      <div className="container container--mid nf__inner">
        <p className="nf__code" aria-hidden="true">404</p>
        <h1 className="nf__title">There&apos;s no page at this address.</h1>
        <p className="lead">
          <code className="nf__path">{pathname}</code> may have moved, or the link has a typo.
        </p>
        {suggestions.length > 0 && (
          <div className="nf__suggest">
            <p className="path-label">Did you mean</p>
            <ul role="list">
              {suggestions.map((s) => <li key={s}><Link to={s} className="link">{s}</Link></li>)}
            </ul>
          </div>
        )}
        <div className="cluster nf__actions">
          <Link to="/" className="btn btn--primary">Go to the home page</Link>
          <Link to="/events" className="btn btn--ghost">Browse events</Link>
          <Link to="/contact" className="btn btn--ghost">Report a broken link</Link>
        </div>
      </div>
    </section>
  );
}
