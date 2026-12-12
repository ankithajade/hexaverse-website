import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
  const suggestions = useMemo(() => suggest(pathname), [pathname]);
  const [history, setHistory] = useState([]);
  const [value, setValue] = useState('');
  const inputRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [history]);

  const run = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const [name, ...args] = cmd.split(/\s+/);
    const arg = args.join(' ').replace(/^\.?\//, '').replace(/\/$/, '');
    let out;
    switch (name) {
      case 'help':
        out = ['available: ls, cd <page>, open <page>, whoami, clear, sudo'];
        break;
      case 'ls':
        out = [ROUTES.map((r) => `${r.path}/`).join('  ')];
        break;
      case 'cd':
      case 'open': {
        const target = !arg || arg === '~' ? '/' : `/${arg}`;
        const match = ALL_PATHS.find((p) => p === target) || ROUTES.find((r) => r.path === arg)?.to;
        if (match) { navigate(match); return; }
        out = [`cd: no such file or directory: ${arg}`];
        break;
      }
      case 'whoami':
        out = ['a curious builder. we like you already.'];
        break;
      case 'sudo':
        out = ['nice try. permission granted only to people who ship.'];
        break;
      case 'clear':
        setHistory([]);
        setValue('');
        return;
      default:
        out = [`zsh: command not found: ${name}. try 'help'`];
    }
    setHistory((h) => [...h, { cmd, out }]);
    setValue('');
  };

  return (
    <section className="nf">
      <div className="bg-grid grid-paper grid-paper--fade" aria-hidden="true" />
      <div className="container container--mid nf__inner">
        <p className="nf__code mono" aria-hidden="true">404</p>
        <h1 className="nf__title">This path doesn&apos;t exist (yet).</h1>
        <p className="lead">Maybe it moved, maybe it was a typo, maybe someone should build it.</p>

        <div className="term nf__term" onClick={() => inputRef.current?.focus()}>
          <div className="term__bar">
            <span className="term__dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="term__title mono">~/aws-sbg-dbit — zsh</span>
          </div>
          <div className="term__body mono" aria-live="polite">
            <p><span className="term__ps">~ $</span> cd {pathname}</p>
            <p className="term__out nf__err">cd: no such file or directory: {pathname}</p>
            {suggestions.length > 0 && (
              <>
                <p className="term__out">did you mean:</p>
                {suggestions.map((s) => (
                  <p key={s} className="term__out">  → <Link to={s} className="term__file">{s}</Link></p>
                ))}
              </>
            )}
            {history.map((h, i) => (
              <div key={i}>
                <p><span className="term__ps">~ $</span> {h.cmd}</p>
                {h.out.map((o, j) => <p key={j} className="term__out">{o}</p>)}
              </div>
            ))}
            <form className="nf__prompt" onSubmit={(e) => { e.preventDefault(); run(value); }}>
              <label htmlFor="nf-cmd" className="term__ps">~ $</label>
              <input
                id="nf-cmd"
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck="false"
                aria-label="Type a command, for example ls or cd events"
                placeholder="type 'help'"
              />
            </form>
            <span ref={endRef} />
          </div>
        </div>

        <div className="cluster nf__actions">
          <Link to="/" className="btn btn--primary">cd ~ (home)</Link>
          <Link to="/events" className="btn btn--ghost">Browse events</Link>
          <Link to="/contact" className="btn btn--ghost">Report a broken link</Link>
        </div>
      </div>
    </section>
  );
}
