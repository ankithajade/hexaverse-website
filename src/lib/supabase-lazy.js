/**
 * Supabase is optional for the club site (it powers live event ratings).
 * It's loaded on demand so the 200 kB client never slows down first paint.
 */
export const supabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

let clientPromise;
export function getSupabase() {
  if (!supabaseConfigured) return Promise.resolve(null);
  clientPromise ||= import('./supabaseClient').then((m) => m.supabase).catch(() => null);
  return clientPromise;
}
