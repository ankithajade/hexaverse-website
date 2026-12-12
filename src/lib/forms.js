import { site } from './content';
import { getSupabase } from './supabase-lazy';

export const FORM_ENDPOINT = (site.forms?.endpoint || '').trim();
export const formsConfigured = Boolean(FORM_ENDPOINT);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (v) => EMAIL.test(String(v).trim());

/**
 * Sends a form to the endpoint in content/site.json (Formspree, Google Apps
 * Script, or anything that accepts a normal form POST).
 *
 * The body is url-encoded, which counts as a "simple" request: no CORS
 * preflight, so it works with both Formspree and Apps Script web apps.
 */
export async function submitForm(formType, fields, { signal } = {}) {
  if (!formsConfigured) {
    const err = new Error('not-configured');
    err.code = 'not-configured';
    throw err;
  }
  const body = new URLSearchParams();
  body.set('formType', formType);
  body.set('submittedAt', new Date().toISOString());
  body.set('page', typeof window !== 'undefined' ? window.location.href : '');
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined && v !== null && v !== '') body.set(k, String(v));
  }
  if (fields.email) body.set('_replyto', fields.email);
  body.set('_subject', `[AWS SBG website] ${formType}${fields.subject ? `: ${fields.subject}` : ''}`);

  const res = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body,
    signal,
  });
  if (!res.ok) {
    let message = '';
    try { message = (await res.json())?.errors?.map((e) => e.message).join(', '); } catch { /* not JSON */ }
    throw new Error(message || `HTTP ${res.status}`);
  }
  return true;
}

/** Stores a rating in Supabase (if configured) so averages can show on event pages. */
export async function recordRating(row) {
  const sb = await getSupabase();
  if (!sb) return false;
  const { error } = await sb.from('event_feedback').insert(row);
  if (error) throw error;
  return true;
}

/** Spam heuristics on top of the honeypot: too fast, or link-stuffed. */
export function looksLikeSpam({ honeypot, startedAt, text = '' }) {
  if (honeypot) return true;
  if (startedAt && Date.now() - startedAt < 2500) return true;
  if ((String(text).match(/https?:\/\//g) || []).length > 3) return true;
  return false;
}
