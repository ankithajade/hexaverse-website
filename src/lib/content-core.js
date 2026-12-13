/**
 * Pure helpers for turning the raw files in /content into the shapes the
 * site uses. No Vite- or browser-only APIs here: the build scripts
 * (prerender, sitemap, RSS) import this file from Node too.
 */

export const TIME_ZONE = 'Asia/Kolkata';
export const IST_OFFSET = '+05:30';

export const EVENT_TYPES = {
  workshop: { label: 'Workshop', color: 'var(--c-workshop)' },
  hackathon: { label: 'Hackathon', color: 'var(--c-hackathon)' },
  fest: { label: 'Fest', color: 'var(--c-fest)' },
  talk: { label: 'Talk', color: 'var(--c-talk)' },
  outreach: { label: 'Outreach', color: 'var(--c-outreach)' },
};

/* ── Dates ─────────────────────────────────────────────────────────────── */

/** "2026-10-30" → start of that day in IST; full ISO strings are used as-is. */
export function parseDate(value, endOfDay = false) {
  if (!value) return null;
  const v = String(value).trim();
  if (/^\d{4}-\d{2}$/.test(v)) {
    // Month only: first day, or last day of the month for end dates.
    const [y, m] = v.split('-').map(Number);
    if (!endOfDay) return new Date(`${v}-01T00:00:00${IST_OFFSET}`);
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return new Date(`${v}-${String(last).padStart(2, '0')}T23:59:59${IST_OFFSET}`);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    return new Date(`${v}T${endOfDay ? '23:59:59' : '00:00:00'}${IST_OFFSET}`);
  }
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const hasTime = (value) => typeof value === 'string' && value.includes('T');

/** upcoming | live | past, computed from the dates so nobody has to flip a flag. */
export function eventStatus(event, now = new Date()) {
  const start = parseDate(event.start);
  const end = parseDate(event.end || event.start, true);
  if (!start) return 'upcoming';
  if (now < start) return 'upcoming';
  if (end && now <= end) return 'live';
  return 'past';
}

/* ── Text ──────────────────────────────────────────────────────────────── */

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function stripMarkdown(md = '') {
  return md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function readingTime(md = '') {
  const words = stripMarkdown(md).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function truncate(text = '', max = 160) {
  const t = String(text).trim();
  if (t.length <= max) return t;
  return t.slice(0, t.lastIndexOf(' ', max - 1)).replace(/[,.;:]$/, '') + '…';
}

/* ── Frontmatter ───────────────────────────────────────────────────────── */

function parseScalar(raw) {
  const v = raw.trim();
  if (v === '') return '';
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1).replace(/\\"/g, '"');
  }
  if (v.startsWith('[') && v.endsWith(']')) {
    return v.slice(1, -1).split(',').map((s) => parseScalar(s)).filter((s) => s !== '');
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

/**
 * Minimal frontmatter reader for markdown files:
 *   ---
 *   title: My post
 *   tags: [cloud, recap]
 *   ---
 * Supports `key: value`, quoted strings, `[a, b]` lists and `- item` lists.
 */
export function parseFrontmatter(source) {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text.trim() };
  const data = {};
  let listKey = null;
  for (const line of m[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(parseScalar(item[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    if (value.trim() === '') {
      data[key] = [];
      listKey = key;
    } else {
      data[key] = parseScalar(value);
      listKey = null;
    }
  }
  return { data, body: m[2].trim() };
}

/* ── Events ────────────────────────────────────────────────────────────── */

export function normalizeEvent(raw) {
  const e = { ...raw };
  e.type = EVENT_TYPES[e.type] ? e.type : 'workshop';
  e.end = e.end || e.start;
  for (const key of ['schedule', 'speakers', 'winners', 'albums', 'resources', 'links', 'highlights', 'parts']) {
    e[key] = Array.isArray(e[key]) ? e[key] : [];
  }
  e.winners = e.winners.filter((w) => w && (w.name || w.team));
  e.speakers = e.speakers.filter((s) => s && s.name);
  e.resources = e.resources.filter((r) => r && r.url);
  e.links = e.links.filter((l) => l && l.url);
  e.registration = { url: '', deadline: '', fee: '', ...(e.registration || {}) };
  e.rating = { average: null, count: 0, breakdown: {}, ...(e.rating || {}) };
  e.summary = e.summary || truncate(stripMarkdown(e.description || ''), 180);
  return e;
}

export function sortEvents(events) {
  return [...events].sort((a, b) => parseDate(b.start) - parseDate(a.start));
}

/* ── Blog ──────────────────────────────────────────────────────────────── */

export function normalizePost(filename, source) {
  const { data, body } = parseFrontmatter(source);
  const slug = data.slug || slugify(filename.replace(/\.md$/, '').replace(/^\d{4}-\d{2}(-\d{2})?-/, ''));
  const tags = Array.isArray(data.tags) ? data.tags : data.tags ? String(data.tags).split(',').map((t) => t.trim()) : [];
  return {
    slug,
    title: data.title || slug,
    date: data.date ? String(data.date) : '',
    author: data.author || 'AWS SBG DBIT',
    authorRole: data.authorRole || '',
    cover: data.cover || '',
    coverAlt: data.coverAlt || '',
    excerpt: data.excerpt || truncate(stripMarkdown(body), 180),
    tags,
    event: data.event || '',
    draft: data.draft === true,
    body,
    minutes: readingTime(body),
  };
}

export function normalizePage(filename, source) {
  const { data, body } = parseFrontmatter(source);
  return { slug: filename.replace(/\.md$/, ''), title: data.title || '', description: data.description || '', updated: data.updated ? String(data.updated) : '', body };
}

/* ── People ────────────────────────────────────────────────────────────── */

export const hasName = (p) => Boolean(p && String(p.name || '').trim());

export function initials(name = '') {
  const parts = String(name)
    .replace(/^(Mr|Mrs|Ms|Dr|Prof)\.?\s+/i, '')
    .split(/\s+/)
    .filter((w) => w.length > 1 || /^[A-Z]$/.test(w));
  return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

/* ── Media ─────────────────────────────────────────────────────────────── */

/**
 * Returns a resolver for image references used in content files:
 *  - "gallery/album/photo.jpg" → optimised versions from content/images
 *  - "/images/x.webp" or "https://…" → used as-is
 * `manifest` is src/generated/media.json, written by scripts/images.mjs.
 */
export function createMedia(manifest, warn = false) {
  const images = manifest?.images || {};
  return function media(ref) {
    if (!ref) return null;
    if (/^(https?:)?\//.test(ref)) return { src: ref };
    const key = ref.replace(/^\.?\/?(content\/)?(images\/)?/, '');
    const m = images[key];
    if (!m) {
      if (warn) console.warn(`[content] Image not found: content/images/${key}`);
      return null;
    }
    const base = '/media/' + key.replace(/\.[a-z0-9]+$/i, '');
    return {
      src: `${base}-${m.widths[Math.min(1, m.widths.length - 1)]}.webp`,
      srcSet: m.widths.map((w) => `${base}-${w}.webp ${w}w`).join(', '),
      width: m.w,
      height: m.h,
      color: m.color,
      largest: `${base}-${m.widths[m.widths.length - 1]}.webp`,
      og: `${base}-og.jpg`,
    };
  };
}

/* ── Gallery ───────────────────────────────────────────────────────────── */

const humanise = (slug) => slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());

/** Merges content/gallery.json with the image folders found by the image script. */
export function buildAlbums(gallery, manifest, media) {
  const meta = Object.fromEntries((gallery?.albums || []).map((a) => [a.slug, a]));
  const folders = manifest?.albums || {};
  const slugs = [...new Set([...Object.keys(meta), ...Object.keys(folders)])];
  return slugs
    .map((slug) => {
      const a = meta[slug] || {};
      const files = folders[slug] || [];
      const title = a.title || humanise(slug);
      const photos = files.map((file) => {
        const ref = `gallery/${slug}/${file}`;
        const caption = a.captions?.[file] || '';
        const label = a.labels?.[file] || '';
        return { file, ref, caption, label, alt: caption || `${title}: ${humanise(file.replace(/\.[a-z]+$/i, '').replace(/^\d+[-_]/, ''))}`, ...media(ref) };
      });
      const coverFile = a.cover && files.includes(a.cover) ? a.cover : files[0];
      return {
        slug,
        title,
        event: a.event || '',
        date: a.date || '',
        description: a.description || '',
        photographer: a.photographer || '',
        photos,
        cover: photos.find((p) => p.file === coverFile) || null,
      };
    })
    .filter((a) => a.photos.length > 0)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
