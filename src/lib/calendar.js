import { parseDate, hasTime } from './content-core';

const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const ymd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d).replace(/-/g, '');
const esc = (s = '') => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (m) => `\\${m}`);

function range(event) {
  const start = parseDate(event.start);
  const timed = hasTime(event.start);
  if (timed) {
    const end = hasTime(event.end) ? parseDate(event.end) : new Date(start.getTime() + 2 * 3600000);
    return { timed, start, end };
  }
  // All-day events: DTEND is exclusive, so add a day.
  const end = parseDate(event.end || event.start);
  return { timed, start, end: new Date(end.getTime() + 86400000) };
}

export function icsFor(event, url) {
  const { timed, start, end } = range(event);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AWS SBG DBIT//Events//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.slug}@awsevents.dbit.edu.in`,
    `DTSTAMP:${stamp(new Date())}`,
    timed ? `DTSTART:${stamp(start)}` : `DTSTART;VALUE=DATE:${ymd(start)}`,
    timed ? `DTEND:${stamp(end)}` : `DTEND;VALUE=DATE:${ymd(end)}`,
    `SUMMARY:${esc(event.title)}`,
    `DESCRIPTION:${esc(`${event.summary}\n\n${url}`)}`,
    `LOCATION:${esc(event.venue || '')}`,
    `URL:${url}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

export function downloadIcs(event, url) {
  const blob = new Blob([icsFor(event, url)], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${event.slug}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function googleCalendarUrl(event, url) {
  const { timed, start, end } = range(event);
  const dates = timed ? `${stamp(start)}/${stamp(end)}` : `${ymd(start)}/${ymd(end)}`;
  const q = new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates, details: `${event.summary}\n\n${url}`, location: event.venue || '', ctz: 'Asia/Kolkata' });
  return `https://calendar.google.com/calendar/render?${q}`;
}
