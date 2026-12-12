import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { FiX, FiChevronLeft, FiChevronRight, FiMaximize2 } from 'react-icons/fi';
import { useLockBody } from '../hooks/useLockBody';
import { useReducedMotion } from '../hooks/useMediaQuery';

/**
 * Full-screen photo viewer: arrow keys / swipe to move, Esc to close,
 * focus stays inside while open and returns to the thumbnail afterwards.
 */
export default function Lightbox({ photos, index, onClose, onIndex, title }) {
  const open = index !== null && index >= 0;
  const boxRef = useRef(null);
  const startX = useRef(null);
  const reduced = useReducedMotion();
  useLockBody(open);

  const count = photos.length;
  const prev = useCallback(() => onIndex((index - 1 + count) % count), [index, count, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % count), [index, count, onIndex]);

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    boxRef.current?.querySelector('.lightbox__close')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'Tab') {
        const f = [...boxRef.current.querySelectorAll('button, a')];
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); before?.focus?.(); };
  }, [open, onClose, prev, next]);

  // Warm the cache for neighbours so arrowing feels instant.
  useEffect(() => {
    if (!open || count < 2) return;
    [photos[(index + 1) % count], photos[(index - 1 + count) % count]].forEach((p) => {
      if (p?.largest) { const img = new Image(); img.src = p.largest; }
    });
  }, [open, index, photos, count]);

  if (typeof document === 'undefined') return null;
  const photo = open ? photos[index] : null;

  return createPortal(
    <AnimatePresence>
      {open && photo && (
        <motion.div
          className="lightbox"
          ref={boxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${title ? `${title}: ` : ''}photo ${index + 1} of ${count}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onPointerDown={(e) => { startX.current = e.clientX; }}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
          }}
        >
          <div className="lightbox__top mono">
            <span className="lightbox__count tabular">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
            <div className="cluster">
              {photo.largest && (
                <a className="lightbox__btn" href={photo.largest} target="_blank" rel="noopener noreferrer" aria-label="Open full size in a new tab">
                  <FiMaximize2 aria-hidden="true" />
                </a>
              )}
              <button type="button" className="lightbox__btn lightbox__close" onClick={onClose} aria-label="Close viewer">
                <FiX aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lightbox__stage" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={photo.src}
                src={photo.largest || photo.src}
                srcSet={photo.srcSet}
                sizes="100vw"
                alt={photo.alt}
                className="lightbox__img"
                style={{ backgroundColor: photo.color }}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                draggable={false}
              />
            </AnimatePresence>
          </div>

          {count > 1 && (
            <>
              <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={prev} aria-label="Previous photo"><FiChevronLeft aria-hidden="true" /></button>
              <button type="button" className="lightbox__nav lightbox__nav--next" onClick={next} aria-label="Next photo"><FiChevronRight aria-hidden="true" /></button>
            </>
          )}
          {photo.caption && <p className="lightbox__caption">{photo.caption}</p>}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
