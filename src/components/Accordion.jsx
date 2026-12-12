import { useId } from 'react';
import { FiPlus } from 'react-icons/fi';

/**
 * Accessible accordion item. Controlled from the parent so a URL hash can
 * open a specific question (deep links like /faq#laptop).
 */
export function AccordionItem({ id, title, open, onToggle, children }) {
  const uid = useId();
  return (
    <div className={`acc${open ? ' is-open' : ''}`} id={id}>
      <h3 className="acc__heading">
        <button type="button" className="acc__btn" aria-expanded={open} aria-controls={`${uid}-panel`} id={`${uid}-btn`} onClick={onToggle}>
          <span>{title}</span>
          <FiPlus className="acc__icon" aria-hidden="true" />
        </button>
      </h3>
      <div className="acc__panel" id={`${uid}-panel`} role="region" aria-labelledby={`${uid}-btn`} inert={!open}>
        <div className="acc__inner">{children}</div>
      </div>
    </div>
  );
}
