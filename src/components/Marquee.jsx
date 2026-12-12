/**
 * An endless ribbon of words. The list is rendered twice so the loop is
 * seamless; the copy is hidden from screen readers. Pauses on hover and
 * stops for prefers-reduced-motion.
 */
export default function Marquee({ items, tone = 'orange', tilt = false, speed, label }) {
  const group = (hidden) => (
    <div className="marquee__group" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className="marquee__item">
          {t}
          <span className="marquee__star" aria-hidden="true">✦</span>
        </span>
      ))}
    </div>
  );
  const ribbon = (
    <div
      className={`marquee marquee--${tone}${tilt ? ' marquee--tilt' : ''}`}
      style={speed ? { '--speed': `${speed}s` } : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    >
      <div className="marquee__track">
        {group(false)}
        {group(true)}
        {group(true)}
        {group(true)}
      </div>
    </div>
  );
  // A tilted ribbon is wider than the page; clip it so nothing scrolls sideways.
  return tilt ? <div className="marquee-clip">{ribbon}</div> : ribbon;
}
