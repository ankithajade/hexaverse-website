import { pages } from '../lib/content';
import { formatDate } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import Markdown from '../components/Markdown';
import NotFound from './NotFound';

/** Simple text pages from content/pages/*.md (Code of Conduct, Privacy). */
export default function Doc({ slug }) {
  const page = pages[slug];
  useSeo(page ? metaFor.doc(page) : metaFor.notFound());
  if (!page) return <NotFound />;
  return (
    <>
      <PageHeader path={slug} title={page.title} lead={page.description}>
        {page.updated && <p className="mono muted doc-updated">last updated {formatDate(page.updated)}</p>}
      </PageHeader>
      <section className="section section--tight">
        <div className="container container--narrow">
          <Markdown>{page.body}</Markdown>
        </div>
      </section>
    </>
  );
}
