import { Link } from 'react-router-dom';
import { albums, getEvent, site } from '../lib/content';
import { formatDate, plural } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import Folder from '../components/bits/Folder';
import { useMediaQuery } from '../hooks/useMediaQuery';
import EmptyState from '../components/EmptyState';

export default function Gallery() {
  useSeo(metaFor.gallery());
  const total = albums.reduce((n, a) => n + a.photos.length, 0);
  const narrow = useMediaQuery('(max-width: 760px)');
  return (
    <>
      <PageHeader
        path="gallery"
        title="Gallery"
        lead="Moments from our workshops, hackathons and fests. Spot yourself? Tag us."
        aside={total > 0 && <p className="mono muted gallery-count">{plural(albums.length, 'album')}, {plural(total, 'photo')}</p>}
      />
      <section className="section section--tight">
        <div className="container">
          {albums.length === 0 ? (
            <EmptyState title="No albums yet">Photos from our next event will land here.</EmptyState>
          ) : (
            <ul role="list" className="albums">
              {albums.map((a) => {
                const ev = a.event ? getEvent(a.event) : null;
                return (
                  <li key={a.slug} className="album-row">
                    <div className="album-row__desk">
                      <Folder
                        label={a.title}
                        items={a.photos.slice(0, 6).map((p) => ({ image: p.src, alt: p.alt, title: p.label || p.alt }))}
                        color="#d7a75a"
                        paperColor="#fffdf8"
                        theme="light"
                        tabPosition="left"
                        layout={narrow ? 'stack' : 'spread'}
                        size={narrow ? 1 : 1.25}
                        tilt={0.35}
                        bounce={0.3}
                      />
                      <p className="album-row__hint">{narrow ? 'Tap' : 'Click'} the folder to open it. Pull a photo out to look closer.</p>
                    </div>
                    <div className="album-row__body">
                      <h2 className="album-row__title"><Link to={`/gallery/${a.slug}`}>{a.title}</Link></h2>
                      <p className="mono muted album-row__meta">{plural(a.photos.length, 'photo')}{a.date ? `, ${formatDate(a.date, { month: 'long', year: 'numeric' })}` : ''}{ev ? `, ${ev.type}` : ''}</p>
                      {a.description && <p className="album-row__text">{a.description}</p>}
                      <div className="cluster">
                        <Link to={`/gallery/${a.slug}`} className="btn btn--primary">See all {a.photos.length} photos</Link>
                        {ev && <Link to={`/events/${ev.slug}`} className="btn btn--ghost">About the event</Link>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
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
