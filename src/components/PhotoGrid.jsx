import { useState } from 'react';
import { FiMaximize2 } from 'react-icons/fi';
import Img from './Img';
import Lightbox from './Lightbox';

/** Masonry grid (CSS columns keep each photo's natural shape) with a lightbox. */
export default function PhotoGrid({ photos, title, limit }) {
  const [index, setIndex] = useState(null);
  const shown = limit ? photos.slice(0, limit) : photos;
  return (
    <>
      <ul className="masonry" role="list">
        {shown.map((p, i) => (
          <li key={p.ref || p.src} className="masonry__item">
            <button type="button" className="masonry__btn" onClick={() => setIndex(i)} aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}>
              <Img src={p} alt={p.alt} sizes="(min-width: 1100px) 33vw, (min-width: 640px) 50vw, 100vw" />
              <span className="masonry__zoom" aria-hidden="true"><FiMaximize2 /></span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox photos={photos} index={index} onIndex={setIndex} onClose={() => setIndex(null)} title={title} />
    </>
  );
}
