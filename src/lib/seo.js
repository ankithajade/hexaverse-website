import { useEffect } from 'react';
import { site } from './content';

function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!value) { el?.remove(); return; }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

/** Keeps <title>, description, canonical, Open Graph and JSON-LD in sync with the page. */
export function useSeo(meta) {
  const json = meta?.jsonLd ? JSON.stringify(meta.jsonLd) : '';
  useEffect(() => {
    if (!meta) return;
    const url = site.url + (meta.path || window.location.pathname);
    const image = (meta.image || '').startsWith('http') ? meta.image : site.url + (meta.image || '/og/default.png');
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex' : '');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', meta.type === 'article' ? 'article' : 'website');
    setMeta('property', 'og:image', image);
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', image);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    let ld = document.getElementById('page-jsonld');
    if (json) {
      if (!ld) {
        ld = document.createElement('script');
        ld.type = 'application/ld+json';
        ld.id = 'page-jsonld';
        document.head.appendChild(ld);
      }
      ld.textContent = json;
    } else {
      ld?.remove();
    }
  }, [meta?.title, meta?.description, meta?.path, meta?.image, meta?.noindex, meta?.type, json]); // eslint-disable-line react-hooks/exhaustive-deps
}
