import { useEffect, useRef, useState } from 'react';

/**
 * Returns [ref, visible]; flips to visible once, the first time the element
 * enters (or has already been scrolled past) the viewport.
 *
 * `threshold` defaults to 0 so very tall sections still reveal: a ratio-based
 * threshold can never be met by an element many times taller than the screen.
 */
export function useScrollReveal(threshold = 0) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const show = () => setVisible(true);
    if (typeof IntersectionObserver === 'undefined') { show(); return undefined; }
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also reveal anything above the viewport (e.g. after a jump to #hash).
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
          show();
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(el);
    window.addEventListener('beforeprint', show);
    return () => {
      observer.disconnect();
      window.removeEventListener('beforeprint', show);
    };
  }, [threshold]);

  return [ref, visible];
}
