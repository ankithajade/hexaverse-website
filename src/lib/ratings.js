import { useEffect, useState } from 'react';
import { getSupabase, supabaseConfigured } from './supabase-lazy';

let cache;
async function loadAll() {
  if (cache) return cache;
  cache = (async () => {
    const sb = await getSupabase();
    if (!sb) return {};
    const { data, error } = await sb.from('event_rating_summary').select('*');
    if (error || !data) return {};
    return Object.fromEntries(data.map((r) => [r.event_slug, {
      average: Number(r.average_rating),
      count: Number(r.ratings),
      breakdown: { 5: r.five || 0, 4: r.four || 0, 3: r.three || 0, 2: r.two || 0, 1: r.one || 0 },
    }]));
  })();
  return cache;
}

/**
 * Rating for an event: live averages from Supabase when available,
 * otherwise the `rating` block in the event's JSON file.
 */
export function useEventRating(event) {
  const all = useAllRatings();
  if (!event) return { rating: null, loading: false };
  const live = all.data?.[event.slug];
  if (live && live.count > 0) return { rating: { ...live, source: 'live' }, loading: false };
  const fallback = event.rating?.count > 0 ? { ...event.rating, source: 'static' } : null;
  return { rating: fallback, loading: supabaseConfigured && !all.ready };
}

export function useAllRatings() {
  const [all, setAll] = useState({ data: {}, ready: !supabaseConfigured });
  useEffect(() => {
    if (!supabaseConfigured) return undefined;
    let alive = true;
    loadAll().then((data) => alive && setAll({ data, ready: true }));
    return () => { alive = false; };
  }, []);
  return all;
}

/** Call after a new rating is stored so the next read is fresh. */
export function invalidateRatings() { cache = undefined; }

export const RATED_KEY = 'sbg:rated';
export function hasRated(slug) {
  try { return JSON.parse(localStorage.getItem(RATED_KEY) || '[]').includes(slug); } catch { return false; }
}
export function markRated(slug) {
  try {
    const list = JSON.parse(localStorage.getItem(RATED_KEY) || '[]');
    if (!list.includes(slug)) localStorage.setItem(RATED_KEY, JSON.stringify([...list, slug]));
  } catch { /* storage unavailable */ }
}
