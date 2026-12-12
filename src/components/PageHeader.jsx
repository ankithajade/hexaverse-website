import PathLabel from './PathLabel';
import Breadcrumbs from './Breadcrumbs';

/**
 * Common page intro: a violet poster band with breadcrumb/path label, big
 * title, lead text and an optional side slot. `mark` is the huge outlined
 * watermark word (defaults to the path, e.g. "/events").
 */
export default function PageHeader({ path, crumbs, title, lead, children, aside, mark, className = '' }) {
  const watermark = mark ?? (path ? `/${path.split('/').pop()}` : '');
  return (
    <header className={`page-header ${className}`.trim()}>
      <div className="bg-grid" aria-hidden="true" />
      {watermark && <span className="page-header__mark" aria-hidden="true">{watermark}</span>}
      <span className="page-header__spark page-header__spark--a" aria-hidden="true" />
      <span className="page-header__spark page-header__spark--b" aria-hidden="true" />
      <div className="page-header__inner container">
        <div className="page-header__main">
          {crumbs ? <Breadcrumbs items={crumbs} /> : path && <PathLabel>{path}</PathLabel>}
          <h1 className="page-header__title">{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
        </div>
        {aside && <div className="page-header__aside">{aside}</div>}
      </div>
    </header>
  );
}
