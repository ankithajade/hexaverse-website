import { Link } from 'react-router-dom';

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="crumbs mono">
      <ol role="list">
        <li><Link to="/">Home</Link></li>
        {items.map((it, i) => (
          <li key={i}>
            <span className="crumbs__sep" aria-hidden="true">/</span>
            {it.to && i < items.length - 1 ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
