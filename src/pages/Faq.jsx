import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { faq, site } from '../lib/content';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import Markdown from '../components/Markdown';
import { AccordionItem } from '../components/Accordion';
import EmptyState from '../components/EmptyState';

export default function Faq() {
  useSeo(metaFor.faq(faq));
  const { hash } = useLocation();
  const [open, setOpen] = useState(() => new Set(hash ? [hash.slice(1)] : []));
  const [q, setQ] = useState('');

  // Deep links (/faq#laptop) open the matching answer.
  const [lastHash, setLastHash] = useState(hash);
  if (hash !== lastHash) {
    setLastHash(hash);
    if (hash) setOpen((s) => new Set(s).add(hash.slice(1)));
  }
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.classList.add('is-flash');
  }, [hash]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return faq.categories;
    return faq.categories
      .map((c) => ({ ...c, items: c.items.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(t)) }))
      .filter((c) => c.items.length);
  }, [q]);

  const toggle = (id) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <>
      <PageHeader path="faq" title="Questions, answered." lead="The things students ask us most. Can't find yours? Ask us directly.">
        <div className="faq-search">
          <FiSearch aria-hidden="true" />
          <label htmlFor="faq-q" className="sr-only">Search questions</label>
          <input id="faq-q" className="input" type="search" placeholder="Search questions…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </PageHeader>
      <section className="section section--tight">
        <div className="container faq-layout">
          <nav className="faq-nav mono" aria-label="FAQ categories">
            {faq.categories.map((c) => <a key={c.id} href={`#cat-${c.id}`}>{c.title}</a>)}
          </nav>
          <div>
            {filtered.length === 0 && (
              <EmptyState title="No matching questions" command={`grep -i "${q}" faq.json`} action={<Link to="/contact" className="btn btn--primary">Ask us instead</Link>} />
            )}
            {filtered.map((c) => (
              <section key={c.id} id={`cat-${c.id}`} className="faq-cat" aria-labelledby={`cat-${c.id}-h`}>
                <h2 id={`cat-${c.id}-h`} className="faq-cat__title"><span className="mono accent">/</span>{c.title}</h2>
                {c.items.map((i) => (
                  <AccordionItem key={i.id} id={i.id} title={i.q} open={open.has(i.id) || Boolean(q.trim())} onToggle={() => toggle(i.id)}>
                    <Markdown>{i.a}</Markdown>
                  </AccordionItem>
                ))}
              </section>
            ))}
            <div className="faq-more">
              <p>Still stuck?</p>
              <div className="cluster">
                <Link to="/contact" className="btn btn--primary">Contact us</Link>
                <a href={`mailto:${site.email}`} className="btn btn--ghost">{site.email}</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
