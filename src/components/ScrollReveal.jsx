import { useScrollReveal } from '../hooks/useScrollReveal';

/**
 * Fades and lifts its content into place the first time it scrolls into view.
 * `stagger` animates direct children one after another.
 * Reduced-motion users get the content immediately (see base.css).
 */
export default function ScrollReveal({ children, className = '', stagger = false, as: Tag = 'div', style, id, ...rest }) {
  const [ref, visible] = useScrollReveal();
  const cls = `${stagger ? 'stagger' : 'reveal'}${visible ? ' visible' : ''}${className ? ` ${className}` : ''}`;
  return (
    <Tag ref={ref} className={cls} style={style} id={id} {...rest}>
      {children}
    </Tag>
  );
}
