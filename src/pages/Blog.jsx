import { Link, useSearchParams } from 'react-router-dom';
import { FiRss } from 'react-icons/fi';
import { posts } from '../lib/content';
import { formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import ScrollReveal from '../components/ScrollReveal';
import Img from '../components/Img';
import EmptyState from '../components/EmptyState';

export default function Blog() {
  useSeo(metaFor.blog());
  const [params, setParams] = useSearchParams();
  const tag = params.get('tag');
  const tags = [...new Set(posts.flatMap((p) => p.tags))].sort();
  const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;

  return (
    <>
      <PageHeader
        path="blog"
        title="Builder Notes"
        lead="Write-ups, event recaps and how-tos from our members. Built something worth sharing? Pitch a post through the contact page."
        aside={<a href="/rss.xml" className="btn btn--ghost btn--sm"><FiRss aria-hidden="true" /> RSS</a>}
      />
      <section className="section section--tight">
        <div className="container">
          {tags.length > 1 && (
            <div className="chips blog-tags" role="group" aria-label="Filter by tag">
              <button type="button" className="chip" aria-pressed={!tag} onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>All <span className="chip__n">{posts.length}</span></button>
              {tags.map((t) => (
                <button key={t} type="button" className="chip" aria-pressed={tag === t} onClick={() => setParams(tag === t ? {} : { tag: t }, { replace: true, preventScrollReset: true })}>
                  #{t} <span className="chip__n">{posts.filter((p) => p.tags.includes(t)).length}</span>
                </button>
              ))}
            </div>
          )}
          {shown.length === 0 ? (
            <EmptyState title="No posts here yet" command={`grep -r "${tag || ''}" ./notes`}>The first write-up is on its way.</EmptyState>
          ) : (
            <ScrollReveal stagger as="ul" role="list" className="posts">
              {shown.map((p, i) => (
                <li key={p.slug} className={i === 0 && !tag ? 'posts__lead' : ''}>
                  <article className="post-card">
                    {p.cover && <Img src={p.cover} alt="" sizes={i === 0 ? '(min-width: 900px) 60vw, 100vw' : '(min-width: 900px) 33vw, 100vw'} ratio="16 / 10" />}
                    <div className="post-card__body">
                      <p className="post-card__meta mono"><time dateTime={p.date}>{formatDate(p.date, { day: 'numeric', month: 'short', year: 'numeric' })}</time> · {p.minutes} min read</p>
                      <h2 className="post-card__title"><Link to={`/blog/${p.slug}`} className="post-card__link">{p.title}</Link></h2>
                      <p className="post-card__excerpt">{p.excerpt}</p>
                      <p className="post-card__by">by {p.author}</p>
                      {p.tags.length > 0 && <p className="post-card__tags mono">{p.tags.map((t) => `#${t}`).join('  ')}</p>}
                    </div>
                  </article>
                </li>
              ))}
            </ScrollReveal>
          )}
        </div>
      </section>
    </>
  );
}
