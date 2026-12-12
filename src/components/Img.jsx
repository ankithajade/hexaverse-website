import { useEffect, useRef, useState } from 'react';
import { media } from '../lib/content';

/**
 * Responsive, lazy image for anything in content/images (or a plain URL).
 * Reserves its space from the known width/height and shows the photo's
 * average colour until it loads, so pages never jump.
 */
export default function Img({ src, alt = '', sizes = '100vw', className = '', eager = false, fit = 'cover', ratio, style, ...rest }) {
  const m = typeof src === 'string' ? media(src) : src;
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  // Images served from cache can finish before React attaches onLoad.
  useEffect(() => { if (ref.current?.complete) setLoaded(true); }, [m?.src]);
  if (!m) return null;
  const aspect = ratio || (m.width && m.height ? `${m.width} / ${m.height}` : undefined);
  return (
    <span
      className={`img ${loaded ? 'img--loaded' : ''} ${className}`.trim()}
      style={{ aspectRatio: aspect, backgroundColor: m.color, ...style }}
    >
      <img
        ref={ref}
        src={m.src}
        srcSet={m.srcSet}
        sizes={m.srcSet ? sizes : undefined}
        width={m.width}
        height={m.height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        onLoad={() => setLoaded(true)}
        style={{ objectFit: fit }}
        {...rest}
      />
    </span>
  );
}
