/**
 * The AWS Student Builder Group mark, redrawn as a 9×9 pixel grid so the
 * cells can animate. Colour comes from `currentColor`.
 */
const PATTERN = [
  '..#.#.#..',
  '..#####..',
  '##.....##',
  '.#.....#.',
  '##.....##',
  '.#.....#.',
  '##.....##',
  '..#####..',
  '..#.#.#..',
];

const CELLS = PATTERN.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? [x, y] : null)).filter(Boolean));

export default function SbgMark({ size = 28, animated = false, className = '', title }) {
  return (
    <svg
      viewBox="0 0 9 9"
      width={size}
      height={size}
      className={`sbg-mark${animated ? ' sbg-mark--boot' : ''} ${className}`.trim()}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      shapeRendering="crispEdges"
    >
      {title && <title>{title}</title>}
      {CELLS.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="1.02" height="1.02" fill="currentColor" style={{ '--i': (x + y) }} />
      ))}
    </svg>
  );
}
