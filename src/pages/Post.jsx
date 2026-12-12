import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { getPost, posts, getEvent, site } from '../lib/content';
import { formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import Breadcrumbs from '../components/Breadcrumbs';
import Markdown from '../components/Markdown';
import ShareBar from '../components/ShareBar';
import Img from '../components/Img';
import { Avatar } from '../components/Person';
import NotFound from './NotFound';

export default function Post() {
  const { slug } = useParams();
  const post = getPost(slug);
  useSeo(post ? metaFor.post(post) : metaFor.notFound());
  if (!post) return <NotFound />;
  const i = posts.findIndex((p) => p.slug === post.slug);
  const newer = posts[i - 1];
  const older = posts[i + 1];
  const ev = post.event ? getEvent(post.event) : null;
  const url = `${site.url}/blog/${post.slug}`;

  return (
    <article className="post">
      <header className="post__head container container--narrow">
        <Breadcrumbs items={[{ label: 'blog', to: '/blog' }, { label: post.slug }]} />
        <p className="post__meta mono">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} min read
          {post.tags.map((t) => <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`} className="post__tag">#{t}</Link>)}
        </p>
        <h1 className="post__title">{post.title}</h1>
        {post.excerpt && <p className="lead">{post.excerpt}</p>}
        <div className="post__byline">
          <Avatar person={{ name: post.author }} size="sm" />
          <div>
            <p className="post__author">{post.author}</p>
            {post.authorRole && <p className="muted post__role">{post.authorRole}</p>}
          </div>
        </div>
      </header>
      {post.cover && (
        <figure className="post__cover container">
          <Img src={post.cover} alt={post.coverAlt} eager sizes="(min-width: 1240px) 1240px, 100vw" />
          {post.coverAlt && <figcaption className="mono muted">{post.coverAlt}</figcaption>}
        </figure>
      )}
      <div className="container container--narrow post__body">
        <Markdown>{post.body}</Markdown>
        {ev && (
          <aside className="post__event">
            <p className="path-label"><span className="path-label__prefix">/</span>related event</p>
            <Link to={`/events/${ev.slug}`} className="post__event-link">{ev.title} <FiArrowRight aria-hidden="true" /></Link>
          </aside>
        )}
        <div className="post__foot">
          <ShareBar title={post.title} url={url} label="Share this post" />
        </div>
        <nav className="ev-pager post__pager" aria-label="More posts">
          {older ? (
            <Link to={`/blog/${older.slug}`} className="pager"><span className="mono muted"><FiArrowLeft aria-hidden="true" /> older</span><span className="pager__title">{older.title}</span></Link>
          ) : <span />}
          {newer ? (
            <Link to={`/blog/${newer.slug}`} className="pager pager--next"><span className="mono muted">newer <FiArrowRight aria-hidden="true" /></span><span className="pager__title">{newer.title}</span></Link>
          ) : <span />}
        </nav>
      </div>
    </article>
  );
}
