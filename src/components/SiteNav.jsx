import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { FiSearch, FiMoon, FiSun, FiChevronDown, FiArrowUpRight } from 'react-icons/fi';
import SbgMark from './SbgMark';
import { PRIMARY_NAV, MORE_NAV } from '../lib/nav';
import { site } from '../lib/content';
import { useTheme } from '../hooks/useTheme';
import { useLockBody } from '../hooks/useLockBody';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { SocialIcon } from './SocialIcon';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function MoreMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  const active = MORE_NAV.some((l) => pathname.startsWith(l.to));

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const items = [...ref.current.querySelectorAll('[role="menuitem"]')];
        const i = items.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[next]?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className="more" ref={ref}>
      <button
        type="button"
        className={`nav-link${active ? ' is-active' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => ref.current?.querySelector('[role="menuitem"]')?.focus());
          }
        }}
      >
        More <FiChevronDown className={`more__chev${open ? ' is-open' : ''}`} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="more__menu"
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {MORE_NAV.map((l) => (
              <Link key={l.to} to={l.to} role="menuitem" className="more__item" onClick={() => setOpen(false)}>
                <span className="more__label">{l.label}</span>
                <span className="more__hint">{l.hint}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileMenu({ open, onClose }) {
  const reduced = useReducedMotion();
  const panelRef = useRef(null);
  useLockBody(open);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = [...panelRef.current.querySelectorAll('a, button')];
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => panelRef.current?.querySelector('a')?.focus());
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const item = (i) => (reduced ? {} : {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0, transition: { delay: 0.04 + i * 0.035, duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          className="mobile-menu grid-paper"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
          exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.25, ease: [0.65, 0, 0.35, 1] } }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <nav className="mobile-menu__inner container" aria-label="Mobile">
            <ol className="mobile-menu__list" role="list">
              {PRIMARY_NAV.map((l, i) => (
                <motion.li key={l.to} {...item(i)}>
                  <NavLink to={l.to} end={l.to === '/'} className="mobile-menu__link" onClick={onClose}>
                    <span className="mobile-menu__num mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span>{l.label}</span>
                  </NavLink>
                </motion.li>
              ))}
            </ol>
            <motion.div className="mobile-menu__more" {...item(PRIMARY_NAV.length)}>
              <p className="path-label"><span className="path-label__prefix">/</span>more</p>
              <ul role="list">
                {MORE_NAV.map((l) => (
                  <li key={l.to}><Link to={l.to} onClick={onClose}>{l.label}</Link></li>
                ))}
              </ul>
            </motion.div>
            <motion.div className="mobile-menu__socials" {...item(PRIMARY_NAV.length + 1)}>
              {site.socials.filter((s) => s.url).map((s) => (
                <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`}>
                  <SocialIcon platform={s.platform} />
                </a>
              ))}
              <a href={`mailto:${site.email}`} className="mono mobile-menu__email">{site.email}</a>
            </motion.div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function SiteNav({ onOpenSearch }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [theme, toggleTheme] = useTheme();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu whenever the route changes (back button included).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (menuOpen) setMenuOpen(false);
  }

  return (
    <header className={`site-nav${scrolled || menuOpen ? ' is-scrolled' : ''}${menuOpen ? ' is-open' : ''}`}>
      <div className="site-nav__bar container">
        <Link to="/" className="brand" aria-label={`${site.shortName}, home`}>
          <SbgMark size={26} animated className="brand__mark" />
          <span className="brand__text">
            <span className="brand__name">AWS Student Builder Group</span>
            <span className="brand__sub mono">DBIT · Bengaluru</span>
          </span>
        </Link>

        <nav className="site-nav__links" aria-label="Primary" onMouseLeave={() => setHovered(null)}>
          {PRIMARY_NAV.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
              onMouseEnter={() => setHovered(l.to)}
              onFocus={() => setHovered(l.to)}
            >
              {hovered === l.to && !reduced && (
                <motion.span layoutId="nav-hover" className="nav-link__hover" transition={{ type: 'spring', stiffness: 520, damping: 38 }} />
              )}
              <span className="nav-link__text">{l.label}</span>
            </NavLink>
          ))}
          <MoreMenu />
        </nav>

        <div className="site-nav__tools">
          <button type="button" className="tool-btn tool-btn--search" onClick={onOpenSearch} aria-label="Search the site" aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}>
            <FiSearch aria-hidden="true" />
            <span className="tool-btn__label">Search</span>
            <kbd className="kbd">{isMac ? '⌘' : 'Ctrl'} K</kbd>
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                className="tool-btn__icon"
                initial={reduced ? false : { rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={reduced ? undefined : { rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {theme === 'dark' ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            type="button"
            className={`burger${menuOpen ? ' is-open' : ''}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span />
          </button>
        </div>
      </div>
      <motion.div className="site-nav__progress" style={{ scaleX: progress }} aria-hidden="true" />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}

export function ExternalArrow() {
  return <FiArrowUpRight aria-hidden="true" className="ext-arrow" />;
}
