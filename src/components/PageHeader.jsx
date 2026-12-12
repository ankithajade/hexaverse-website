import PathLabel from './PathLabel';
import Breadcrumbs from './Breadcrumbs';

/**
 * Common page intro, set like the opening of a magazine section: a folio line
 * (breadcrumbs or eyebrow), a large serif title, lead text and an optional
 * side slot, closed by a double rule.
 */
export default function PageHeader({ path, crumbs, title, lead, children, aside, className = '' }) {
  return (
    <header className={`page-header ${className}`.trim()}>
      <div className="page-header__inner container">
        <div className="page-header__folio">
          {crumbs ? <Breadcrumbs items={crumbs} /> : path && <PathLabel>{path}</PathLabel>}
          <span className="page-header__site" aria-hidden="true">AWS SBG · DBIT</span>
        </div>
        <div className="page-header__body">
          <div className="page-header__main">
            <h1 className="page-header__title">{title}</h1>
            {lead && <p className="lead">{lead}</p>}
            {children}
          </div>
          {aside && <div className="page-header__aside">{aside}</div>}
        </div>
      </div>
    </header>
  );
}
