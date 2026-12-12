import { parseDate, hasTime, TIME_ZONE } from './content-core';

const fmt = (opts) => new Intl.DateTimeFormat('en-IN', { timeZone: TIME_ZONE, ...opts });
const parts = (d) => Object.fromEntries(fmt({ day: 'numeric', month: 'short', year: 'numeric' }).formatToParts(d).map((p) => [p.type, p.value]));

/** "26 Sep 2026", "30–31 Oct 2026", "21 Sep – 6 Nov 2026" */
export function formatDateRange(start, end, { dateDisplay } = {}) {
  if (dateDisplay) return dateDisplay;
  const a = parseDate(start);
  const b = parseDate(end || start, true);
  if (!a) return 'Date to be announced';
  const pa = parts(a);
  const pb = parts(b || a);
  if (!b || (pa.day === pb.day && pa.month === pb.month && pa.year === pb.year)) return `${pa.day} ${pa.month} ${pa.year}`;
  if (pa.month === pb.month && pa.year === pb.year) return `${pa.day}–${pb.day} ${pa.month} ${pa.year}`;
  if (pa.year === pb.year) return `${pa.day} ${pa.month} – ${pb.day} ${pb.month} ${pb.year}`;
  return `${pa.day} ${pa.month} ${pa.year} – ${pb.day} ${pb.month} ${pb.year}`;
}

export function formatTimeRange(start, end) {
  if (!hasTime(start)) return '';
  const t = fmt({ hour: 'numeric', minute: '2-digit', hour12: true });
  const a = t.format(parseDate(start));
  const b = hasTime(end) ? t.format(parseDate(end)) : '';
  return `${a}${b ? ` – ${b}` : ''} IST`;
}

export function formatDate(value, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  const d = parseDate(value);
  if (!d) return '';
  // Month-only values ("2026-11") read better as "November 2026".
  if (/^\d{4}-\d{2}$/.test(String(value))) return fmt({ month: 'long', year: 'numeric' }).format(d);
  return fmt(opts).format(d);
}

export function dateBlock(value) {
  const d = parseDate(value);
  if (!d) return { day: '—', month: 'TBA', year: '' };
  const p = Object.fromEntries(fmt({ day: '2-digit', month: 'short', year: 'numeric', weekday: 'short' }).formatToParts(d).map((x) => [x.type, x.value]));
  return { day: p.day, month: p.month, year: p.year, weekday: p.weekday };
}

export function relativeDays(value, now = new Date()) {
  const d = parseDate(value);
  if (!d) return '';
  const days = Math.round((d - now) / 86400000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  if (Math.abs(days) < 1) return 'today';
  if (Math.abs(days) < 45) return rtf.format(days, 'day');
  if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), 'month');
  return rtf.format(Math.round(days / 365), 'year');
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
