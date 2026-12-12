import { Link, useParams } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { getAlbum, getEvent, albums, site } from '../lib/content';
import { formatDate, plural } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import PhotoGrid from '../components/PhotoGrid';
import ShareBar from '../components/ShareBar';
import NotFound from './NotFound';

export default function Album() {
  const { album: slug } = useParams();
  const album = getAlbum(slug);
  useSeo(album ? metaFor.album(album) : metaFor.notFound());
  if (!album) return <NotFound />;
  const ev = album.event ? getEvent(album.event) : null;
  const others = albums.filter((a) => a.slug !== album.slug).slice(0, 3);

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'gallery', to: '/gallery' }, { label: album.slug }]}
        title={album.title}
        lead={album.description}
        aside={<ShareBar title={`${album.title} · photos`} url={`${site.url}/gallery/${album.slug}`} />}
      >
        <p className="mono muted album-meta">
          {plural(album.photos.length, 'photo')}
          {album.date && ` · ${formatDate(album.date, { month: 'long', year: 'numeric' })}`}
          {album.photographer && ` · 📷 ${album.photographer}`}
        </p>
        {ev && <Link to={`/events/${ev.slug}`} className="btn btn--ghost btn--sm album-event">About the event <FiArrowRight aria-hidden="true" /></Link>}
      </PageHeader>
      <section className="section section--tight">
        <div className="container">
          <PhotoGrid photos={album.photos} title={album.title} />
          {others.length > 0 && (
            <div className="album-more">
              <p className="path-label"><span className="path-label__prefix">/</span>more albums</p>
              <div className="cluster">{others.map((a) => <Link key={a.slug} className="chip" to={`/gallery/${a.slug}`}>{a.title}</Link>)}</div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
