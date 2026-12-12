import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiArrowRight } from 'react-icons/fi';
import { site } from '../lib/content';

const KEY = 'sbg:announce-dismissed';

export default function AnnouncementBar() {
  const a = site.announcement;
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(KEY) === a?.id; } catch { return false; }
  });
  if (!a?.enabled || !a.text || hidden) return null;
  const external = /^https?:/.test(a.link || '');
  const dismiss = () => {
    try { localStorage.setItem(KEY, a.id || a.text); } catch { /* ignore */ }
    setHidden(true);
  };
  return (
    <div className="announce" role="region" aria-label="Announcement">
      <div className="announce__inner container">
        <span className="announce__dot" aria-hidden="true" />
        <p>{a.text}</p>
        {a.link && (external
          ? <a href={a.link} className="announce__link" target="_blank" rel="noopener noreferrer">{a.linkLabel || 'Learn more'} <FiArrowRight aria-hidden="true" /></a>
          : <Link to={a.link} className="announce__link">{a.linkLabel || 'Learn more'} <FiArrowRight aria-hidden="true" /></Link>)}
        <button type="button" className="announce__close" onClick={dismiss} aria-label="Dismiss announcement"><FiX aria-hidden="true" /></button>
      </div>
    </div>
  );
}
