import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import { slugify } from '../lib/content-core';

function textOf(children) {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) return children.map(textOf).join('');
  if (children?.props?.children) return textOf(children.props.children);
  return '';
}

const components = {
  a({ href = '', children, ...rest }) {
    if (href.startsWith('/') && !href.startsWith('//') && !/\.(pdf|xml|ics|png|jpe?g|webp)$/i.test(href)) {
      return <Link to={href} className="link">{children}</Link>;
    }
    const external = /^https?:/.test(href);
    return (
      <a href={href} className="link" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  },
  h2({ children }) { return <h2 id={slugify(textOf(children))}>{children}</h2>; },
  h3({ children }) { return <h3 id={slugify(textOf(children))}>{children}</h3>; },
  img({ src, alt }) { return <img src={src} alt={alt || ''} loading="lazy" decoding="async" />; },
  table({ children }) { return <div className="prose__table"><table>{children}</table></div>; },
};

/** Renders markdown from the content files with site styling and router-aware links. */
export default function Markdown({ children, className = '' }) {
  if (!children) return null;
  return (
    <div className={`prose ${className}`.trim()}>
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  );
}
