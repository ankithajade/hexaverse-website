/** Turns path-style labels ("events/past", "what-we-do") into plain words. */
function words(text) {
  if (typeof text !== 'string') return text;
  const s = text.replace(/[-_]/g, ' ').replace(/\s*\/\s*/g, ' · ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Annotation label above a heading: a diamond marker, the label and a short rule. */
export default function PathLabel({ children, as: Tag = 'p', className = '', tone }) {
  return (
    <Tag className={`path-label${tone ? ` path-label--${tone}` : ''} ${className}`.trim()}>
      <span>{words(children)}</span>
    </Tag>
  );
}
