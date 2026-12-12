import SbgMark from './SbgMark';

export default function EmptyState({ title, children, action, command }) {
  return (
    <div className="empty">
      <SbgMark size={36} className="empty__mark" />
      {command && <p className="empty__cmd mono"><span className="accent">$</span> {command}</p>}
      <p className="empty__title">{title}</p>
      {children && <p className="empty__text">{children}</p>}
      {action && <div className="empty__action">{action}</div>}
    </div>
  );
}
