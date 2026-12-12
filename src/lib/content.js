/**
 * Loads everything in /content at build time (Vite import.meta.glob) and
 * exposes ready-to-render data. Pages import from here, never from /content
 * directly, so the file formats can evolve in one place.
 */
import siteRaw from '../../content/site.json';
import aboutRaw from '../../content/about.json';
import teamRaw from '../../content/team/current.json';
import galleryRaw from '../../content/gallery.json';
import resourcesRaw from '../../content/resources.json';
import faqRaw from '../../content/faq.json';
import hallRaw from '../../content/hall-of-fame.json';
import mediaManifest from '../generated/media.json';
import {
  normalizeEvent, normalizePost, normalizePage, sortEvents, eventStatus, parseDate, hasName,
  createMedia, buildAlbums,
} from './content-core';

export * from './content-core';

export const site = siteRaw;
export const about = aboutRaw;
export const resources = resourcesRaw;
export const faq = faqRaw;

/* ── Media ─────────────────────────────────────────────────────────────── */

export const media = createMedia(mediaManifest, import.meta.env.DEV);

/* ── Events ────────────────────────────────────────────────────────────── */

const eventFiles = import.meta.glob('../../content/events/*.json', { eager: true, import: 'default' });
export const events = sortEvents(Object.values(eventFiles).map(normalizeEvent));
const eventsBySlug = Object.fromEntries(events.map((e) => [e.slug, e]));

export const getEvent = (slug) => eventsBySlug[slug] || null;

export function withStatus(list, now = new Date()) {
  return list.map((e) => ({ ...e, status: eventStatus(e, now) }));
}

export function upcomingEvents(now = new Date()) {
  return withStatus(events, now)
    .filter((e) => e.status !== 'past')
    .sort((a, b) => parseDate(a.start) - parseDate(b.start));
}

export function pastEvents(now = new Date()) {
  return withStatus(events, now).filter((e) => e.status === 'past');
}

/** Old HexaVerse URLs → new homes, so shared links keep working. */
export function legacyEventRedirect(oldId) {
  const hv = getEvent('hexaverse-cloudfest-26');
  if (!hv) return null;
  for (const part of hv.parts) {
    if (part.slug === oldId) return `/events/${hv.slug}/${part.slug}`;
    if (part.items.some((i) => i.id === oldId)) return `/events/${hv.slug}/${part.slug}#${oldId}`;
  }
  return null;
}

/* ── Team ──────────────────────────────────────────────────────────────── */

const archiveFiles = import.meta.glob('../../content/team/archive/*.json', { eager: true, import: 'default' });
export const team = teamRaw;
export const teamArchive = Object.values(archiveFiles).sort((a, b) => String(b.academicYear).localeCompare(String(a.academicYear)));

export function rosterCount(t) {
  const people = [t.captain, t.viceCaptain, ...(t.teams || []).flatMap((x) => [x.lead, ...(x.coLeads || []), ...(x.specialRoles || []), ...(x.members || [])])];
  return people.filter(hasName).length;
}

/* ── Gallery ───────────────────────────────────────────────────────────── */

export const albums = buildAlbums(galleryRaw, mediaManifest, media);

export const getAlbum = (slug) => albums.find((a) => a.slug === slug) || null;

/* ── Blog & pages ──────────────────────────────────────────────────────── */

const postFiles = import.meta.glob('../../content/blog/*.md', { eager: true, query: '?raw', import: 'default' });
export const posts = Object.entries(postFiles)
  .map(([path, src]) => normalizePost(path.split('/').pop(), src))
  .filter((p) => !p.draft)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
export const getPost = (slug) => posts.find((p) => p.slug === slug) || null;

const pageFiles = import.meta.glob('../../content/pages/*.md', { eager: true, query: '?raw', import: 'default' });
export const pages = Object.fromEntries(
  Object.entries(pageFiles).map(([path, src]) => {
    const p = normalizePage(path.split('/').pop(), src);
    return [p.slug, p];
  }),
);

/* ── Hall of Fame ──────────────────────────────────────────────────────── */

export const hallOfFame = {
  intro: hallRaw.intro,
  // Winners listed on event pages show up here automatically.
  winners: [
    ...events.flatMap((e) => e.winners.map((w) => ({ ...w, event: e.title, eventSlug: e.slug, date: e.start }))),
    ...(hallRaw.winners || []).filter((w) => w && (w.name || w.team)),
  ],
  achievements: (hallRaw.achievements || []).filter((a) => a && a.title),
  certifications: (hallRaw.certifications || []).filter((c) => c && c.name),
};

/* ── Learning materials (manual + every event's resources) ─────────────── */

export const materials = [
  ...(resourcesRaw.materials || []).filter((m) => m && m.title && m.url),
  ...events.flatMap((e) => e.resources.map((r) => ({ title: r.label, url: r.url, kind: r.kind || 'pdf', event: e.title, eventSlug: e.slug, date: e.start }))),
];

/* ── Stats ─────────────────────────────────────────────────────────────── */

function countEvents() {
  // A fest counts each of its programme items as an event.
  return events.reduce((n, e) => n + (e.parts.length ? e.parts.reduce((m, p) => m + Math.max(1, p.items.length), 0) : 1), 0)
    - events.filter((e) => e.parentEvent).length;
}

function countWorkshops() {
  return events.reduce((n, e) => {
    const inner = e.parts.flatMap((p) => p.items).filter((i) => /workshop/i.test(i.type)).length;
    return n + inner + (e.type === 'workshop' || e.type === 'outreach' ? 1 : 0);
  }, 0);
}

export const stats = (site.stats || [])
  .map((s) => {
    let value = s.value;
    if (value === 'auto') value = s.id === 'events' ? countEvents() : s.id === 'workshops' ? countWorkshops() : null;
    return { ...s, value: typeof value === 'number' ? value : null };
  })
  .filter((s) => s.value !== null && s.value > 0);
