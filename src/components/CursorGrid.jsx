import { useRef, useCallback, useEffect } from 'react';

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const FADE_MS   = 600;  // how long a lit cell takes to fade out

/**
 * CursorGrid — "pixel trail": grid cells near the cursor light up and fade.
 * Overlays a grid of small cells inside a container. When the cursor moves
 * over the container, cells near the cursor light up in the card's accent
 * colour and fade out, creating a trailing glow effect.
 *
 * Props:
 *   color  — CSS colour string (e.g. 'var(--aiml)', '#c9a227')
 *
 * Usage:
 *   <div style={{ position: 'relative', overflow: 'hidden' }}>
 *     <CursorGrid color="var(--aiml)" />
 *     {/* card content *\/}
 *   </div>
 */
function resolveCssColor(colorStr) {
  if (!colorStr) return '#5b35d5';
  if (colorStr.startsWith('var(')) {
    const temp = document.createElement('div');
    temp.style.color = colorStr;
    document.body.appendChild(temp);
    const computed = getComputedStyle(temp).color;
    document.body.removeChild(temp);
    return computed || colorStr;
  }
  return colorStr;
}

export default function CursorGrid({ color = 'var(--violet)', targetRef = null, cell: CELL_SIZE = 32, peak = 0.35 }) {
  const canvasRef = useRef(null);
  const activeRef = useRef(new Map()); // key: "col,row" → expiry timestamp
  const rafRef    = useRef(null);
  const isHovered = useRef(false);
  const resolvedColorRef = useRef(color);
  const drawRef = useRef(null); // lets the frame loop call the latest draw()

  useEffect(() => {
    resolvedColorRef.current = resolveCssColor(color);
  }, [color]);

  // Draw loop — only runs while card is hovered or cells are still fading
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const now = performance.now();
    const active = activeRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let hasActive = false;
    for (const [key, expiry] of active.entries()) {
      const remaining = expiry - now;
      if (remaining <= 0) {
        active.delete(key);
        continue;
      }
      hasActive = true;
      const [col, row] = key.split(',').map(Number);
      const alpha = remaining / FADE_MS;

      ctx.fillStyle = resolvedColorRef.current;
      ctx.globalAlpha = alpha * peak;
      ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
    }
    ctx.globalAlpha = 1;

    if (hasActive || isHovered.current) {
      rafRef.current = requestAnimationFrame(() => drawRef.current?.());
    } else {
      rafRef.current = null;
    }
  }, [CELL_SIZE, peak]);

  useEffect(() => { drawRef.current = draw; }, [draw]);

  const startLoop = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(draw);
    }
  }, [draw]);

  const handleMouseMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    const col = Math.floor(lx / CELL_SIZE);
    const row = Math.floor(ly / CELL_SIZE);
    // Light up this cell and its immediate neighbours
    const now = performance.now();
    const spread = [
      [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1],
    ];
    for (const [dc, dr] of spread) {
      const c = col + dc;
      const r = row + dr;
      if (c >= 0 && r >= 0) {
        activeRef.current.set(`${c},${r}`, now + FADE_MS);
      }
    }
    startLoop();
  }, [startLoop, CELL_SIZE]);

  const handleMouseEnter = useCallback(() => {
    isHovered.current = true;
    // Re-resolve so a theme switch picks up the new colour.
    resolvedColorRef.current = resolveCssColor(color);
    startLoop();
  }, [startLoop, color]);

  const handleMouseLeave = useCallback(() => {
    isHovered.current = false;
    // Loop continues until all cells fade out
  }, []);

  // Resize canvas to match container
  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      canvas.width  = parent.offsetWidth;
      canvas.height = parent.offsetHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    return () => {
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Register mouse events on target container (targetRef or parentElement)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const target = targetRef?.current || canvas.parentElement;
    if (!target) return;

    target.addEventListener('mousemove',  handleMouseMove);
    target.addEventListener('mouseenter', handleMouseEnter);
    target.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      target.removeEventListener('mousemove',  handleMouseMove);
      target.removeEventListener('mouseenter', handleMouseEnter);
      target.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [targetRef, handleMouseMove, handleMouseEnter, handleMouseLeave]);

  if (prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position:      'absolute',
        inset:         0,
        pointerEvents: 'none',
        zIndex:        0,
        borderRadius:  'inherit',
      }}
    />
  );
}
