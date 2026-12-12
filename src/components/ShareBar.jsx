import { useState } from 'react';
import { FiLink, FiCheck, FiShare2 } from 'react-icons/fi';
import { FaWhatsapp, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';

/** Copy link + WhatsApp/LinkedIn/X, and the native share sheet on phones. */
export default function ShareBar({ title, url, label = 'Share' }) {
  const [copied, setCopied] = useState(false);
  const full = url || (typeof window !== 'undefined' ? window.location.href : '');
  const enc = encodeURIComponent;
  const canNative = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
    } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: full });
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="share" role="group" aria-label={label}>
      <span className="share__label mono">{label}</span>
      {canNative && (
        <button type="button" className="share__btn" onClick={() => navigator.share({ title, url: full }).catch(() => {})} aria-label="Share using your device">
          <FiShare2 aria-hidden="true" />
        </button>
      )}
      <button type="button" className={`share__btn${copied ? ' is-done' : ''}`} onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'}>
        {copied ? <FiCheck aria-hidden="true" /> : <FiLink aria-hidden="true" />}
        <span className="share__tip mono" aria-live="polite">{copied ? 'copied!' : ''}</span>
      </button>
      <a className="share__btn" href={`https://wa.me/?text=${enc(`${title} ${full}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp"><FaWhatsapp aria-hidden="true" /></a>
      <a className="share__btn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(full)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><FaLinkedinIn aria-hidden="true" /></a>
      <a className="share__btn" href={`https://x.com/intent/post?text=${enc(title)}&url=${enc(full)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><FaXTwitter aria-hidden="true" /></a>
    </div>
  );
}
