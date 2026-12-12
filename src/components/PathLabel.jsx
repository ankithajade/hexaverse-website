/**
 * Small uppercase eyebrow above a heading: a short rule, then the label.
 * Labels written path-style ("events/past", "what-we-do") are read out as
 * words ("events · past", "what we do").
 */
function eyebrowText(text) {
  return typeof text === 'string' ? text.replace(/[-_]/g, ' ').replace(/\s*\/\s*/g, ' · ').trim() : text;
}

export default function PathLabel({ children, as: Tag = 'p', className = '', tone }) {
  return (
    <Tag className={`eyebrow${tone ? ` eyebrow--${tone}` : ''} ${className}`.trim()}>
      {eyebrowText(children)}
    </Tag>
  );
}
