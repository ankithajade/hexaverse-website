import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import { albums, getEvent, site } from '../lib/content';
import { formatDate, plural } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import ScrollReveal from '../components/ScrollReveal';
import Img from '../components/Img';
import EmptyState from '../components/EmptyState';

export default function Gallery() {
  useSeo(metaFor.gallery());
  const total = albums.reduce((n, a) => n + a.photos.length, 0);
  return (
    <>
      <PageHeader
        path="gallery"
        title="Gallery"
        lead="Moments from our workshops, hackathons and fests. Spot yourself? Tag us."
        aside={total > 0 && <p className="mono muted gallery-count">{plural(albums.length, 'album')} · {plural(total, 'photo')}</p>}
      />
      <section className="section section--tight">
        <div className="container">
          {albums.length === 0 ? (
            <EmptyState title="No albums yet" command="ls ./gallery">Photos from our next event will land here.</EmptyState>
          ) : (
            <ScrollReveal stagger as="ul" role="list" className="albums">
              {albums.map((a) => {
                const ev = a.event ? getEvent(a.event) : null;
                const preview = a.photos.filter((p) => p !== a.cover).slice(0, 3);
                return (
                  <li key={a.slug}>
                    <Link to={`/gallery/${a.slug}`} className="album-card">
                      <div className="album-card__stack">
                        {a.cover && <Img src={a.cover} alt="" sizes="(min-width: 900px) 40vw, 100vw" ratio="4 / 3" />}
                        <div className="album-card__thumbs" aria-hidden="true">
                          {preview.map((p) => <Img key={p.ref} src={p} alt="" sizes="120px" ratio="1 / 1" />)}
                        </div>
                      </div>
                      <div className="album-card__body">
                        <h2 className="album-card__title">{a.title}</h2>
                        <p className="mono muted album-card__meta">{plural(a.photos.length, 'photo')}{a.date ? ` · ${formatDate(a.date, { month: 'short', year: 'numeric' })}` : ''}{ev ? ` · ${ev.type}` : ''}</p>
                        {a.description && <p className="muted">{a.description}</p>}
                      </div>
                      <FiArrowUpRight className="album-card__arrow" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ScrollReveal>
          )}
          {site.socials[0]?.url && (
            <p className="gallery-note muted">
              Photos are by club volunteers. Want one taken down? <Link to="/contact" className="link">Let us know</Link>. More on <a className="link" href={site.socials[0].url} target="_blank" rel="noopener noreferrer">Instagram</a>.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
