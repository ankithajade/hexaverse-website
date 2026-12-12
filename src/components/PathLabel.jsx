/** Mono, terminal-style eyebrow label: `/events`, `>_ build`, `01 / learn`. */
export default function PathLabel({ children, prefix = '/', as: Tag = 'p', className = '', tone }) {
  return (
    <Tag className={`path-label${tone ? ` path-label--${tone}` : ''} ${className}`.trim()}>
      {prefix && <span className="path-label__prefix" aria-hidden="true">{prefix}</span>}
      <span>{children}</span>
    </Tag>
  );
}
