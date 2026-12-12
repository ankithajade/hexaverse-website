import PathLabel from './PathLabel';
import Breadcrumbs from './Breadcrumbs';

/** Common page intro: breadcrumb/path label, big title, lead text, optional side slot. */
export default function PageHeader({ path, crumbs, title, lead, children, aside, className = '' }) {
  return (
    <header className={`page-header ${className}`.trim()}>
      <div className="bg-grid grid-paper grid-paper--fade" aria-hidden="true" />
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
