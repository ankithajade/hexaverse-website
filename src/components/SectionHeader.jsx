import PathLabel from './PathLabel';
import ScrollReveal from './ScrollReveal';

export default function SectionHeader({ label, prefix, title, children, action, align = 'left', id }) {
  return (
    <ScrollReveal className={`section-header section-header--${align}`}>
      <div className="section-header__text">
        {label && <PathLabel prefix={prefix}>{label}</PathLabel>}
        <h2 id={id}>{title}</h2>
        {children && <p className="lead">{children}</p>}
      </div>
      {action && <div className="section-header__action">{action}</div>}
    </ScrollReveal>
  );
}
