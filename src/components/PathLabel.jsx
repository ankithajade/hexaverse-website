/** A small sentence-case label, e.g. "events/past" renders as "Events, past". */
function words(text) {
  if (typeof text !== 'string') return text;
  const t = text.replace(/[-_]/g, ' ').split('/').filter(Boolean).join(', ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export default function PathLabel({ children, as: Tag = 'p', className = '', tone }) {
  return (
    <Tag className={`path-label${tone ? ` path-label--${tone}` : ''} ${className}`.trim()}>
      <span>{words(children)}</span>
    </Tag>
  );
}
