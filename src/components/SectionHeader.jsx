import ScrollReveal from './ScrollReveal';

/** Section heading with an optional lead paragraph and an action on the right.
 *  `label` is accepted for older callers but not shown: the heading says it. */
export default function SectionHeader({ title, children, action, align = 'left', id }) {
  return (
    <ScrollReveal className={`section-header section-header--${align}`}>
      <div className="section-header__text">
        <h2 id={id}>{title}</h2>
        {children && <p className="lead">{children}</p>}
      </div>
      {action && <div className="section-header__action">{action}</div>}
    </ScrollReveal>
  );
}
