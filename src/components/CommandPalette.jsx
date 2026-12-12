import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { FiCornerDownLeft, FiFileText, FiCalendar, FiCompass, FiHelpCircle, FiImage, FiBookOpen } from 'react-icons/fi';
import { PRIMARY_NAV, MORE_NAV } from '../lib/nav';
import { events, posts, albums, faq, EVENT_TYPES } from '../lib/content';
import { formatDateRange } from '../lib/format';
import { useLockBody } from '../hooks/useLockBody';

function buildIndex() {
  const items = [
    ...PRIMARY_NAV.map((l) => ({ group: 'Pages', title: l.label, to: l.to, hint: l.to, icon: FiCompass })),
    ...MORE_NAV.map((l) => ({ group: 'Pages', title: l.label, to: l.to, hint: l.hint, icon: FiCompass })),
    { group: 'Pages', title: 'Privacy', to: '/privacy', hint: '/privacy', icon: FiCompass },
    ...events.map((e) => ({ group: 'Events', title: e.title, to: `/events/${e.slug}`, hint: `${EVENT_TYPES[e.type].label} · ${formatDateRange(e.start, e.end, e)}`, icon: FiCalendar, keywords: `${e.type} ${e.venue}` })),
    ...events.flatMap((e) => e.parts.filter((p) => !p.linkTo).map((p) => ({ group: 'Events', title: `${p.title}`, to: `/events/${e.slug}/${p.slug}`, hint: `${e.title} · ${p.label}`, icon: FiCalendar, keywords: p.items.map((i) => i.title).join(' ') }))),
    ...posts.map((p) => ({ group: 'Builder Notes', title: p.title, to: `/blog/${p.slug}`, hint: `${p.minutes} min read`, icon: FiFileText, keywords: p.tags.join(' ') })),
    ...albums.map((a) => ({ group: 'Gallery', title: a.title, to: `/gallery/${a.slug}`, hint: `${a.photos.length} photos`, icon: FiImage })),
    ...faq.categories.flatMap((c) => c.items.map((i) => ({ group: 'FAQ', title: i.q, to: `/faq#${i.id}`, hint: c.title, icon: FiHelpCircle }))),
    { group: 'Learn', title: 'How to create an AWS Builder ID', to: '/learn#builder-id', hint: 'Step-by-step', icon: FiBookOpen },
  ];
  return items.map((i) => ({ ...i, haystack: `${i.title} ${i.hint || ''} ${i.keywords || ''}`.toLowerCase() }));
}

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();
  const index = useMemo(() => buildIndex(), []);
  useLockBody(open);

  const results = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const list = terms.length ? index.filter((i) => terms.every((t) => i.haystack.includes(t))) : index.filter((i) => i.group === 'Pages' || i.group === 'Events').slice(0, 14);
    return list.slice(0, 40);
  }, [query, index]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => prev?.focus?.();
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (item) => {
    if (!item) return;
    onClose();
    setQuery('');
    navigate(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(results[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'Tab') { e.preventDefault(); }
  };


  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            className="palette__box"
            role="dialog"
            aria-modal="true"
            aria-label="Search the site"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="palette__input">
              <span className="palette__prompt mono" aria-hidden="true">&gt;_</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onKeyDown}
                placeholder="Search events, posts, pages…"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-results"
                aria-activedescendant={results[active] ? `pal-${active}` : undefined}
                aria-autocomplete="list"
                autoComplete="off"
                spellCheck="false"
              />
              <kbd className="kbd">esc</kbd>
            </div>
            <ul id="palette-results" className="palette__list" role="listbox" ref={listRef} aria-label="Results">
              {results.length === 0 && (
                <li className="palette__empty mono" role="presentation">
                  <span className="accent">grep:</span> no matches for &ldquo;{query}&rdquo;. Try &ldquo;workshop&rdquo; or &ldquo;hackathon&rdquo;.
                </li>
              )}
              {results.map((item, i) => {
                const header = i === 0 || results[i - 1].group !== item.group ? item.group : null;
                const Icon = item.icon;
                return [
                  header && <li key={`h-${header}`} className="palette__group mono" role="presentation">{header}</li>,
                  <li
                    key={`${item.to}-${i}`}
                    id={`pal-${i}`}
                    role="option"
                    aria-selected={i === active}
                    className="palette__item"
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(item)}
                  >
                    <Icon aria-hidden="true" className="palette__icon" />
                    <span className="palette__title">{item.title}</span>
                    <span className="palette__hint">{item.hint}</span>
                    {i === active && <FiCornerDownLeft aria-hidden="true" className="palette__enter" />}
                  </li>,
                ];
              })}
            </ul>
            <div className="palette__foot mono" aria-hidden="true">
              <span><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> move</span>
              <span><kbd className="kbd">↵</kbd> open</span>
              <span className="palette__count">{results.length} result{results.length === 1 ? '' : 's'}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
