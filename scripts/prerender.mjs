/**
 * Runs after `vite build`. For every route it writes dist/<route>/index.html
 * with the right <title>, description, canonical URL, Open Graph / Twitter
 * tags and JSON-LD already in the HTML, so link previews (WhatsApp, LinkedIn,
 * X) and search engines see real page metadata without running JavaScript.
 *
 * It also writes:
 *  - redirect pages for the old HexaVerse URLs (/departments/…, /register/…)
 *  - 404.html, sitemap.xml, robots.txt and rss.xml
 *
 * Content is read with the same pure helpers the app uses (src/lib/content-core.js
 * and src/lib/meta.js), so what crawlers see matches what visitors see.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normalizeEvent, sortEvents, normalizePost, normalizePage, createMedia, buildAlbums, parseDate, stripMarkdown,
} from '../src/lib/content-core.js';
import { createMeta } from '../src/lib/meta.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const CONTENT = path.join(ROOT, 'content');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const listFiles = (dir, ext) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(ext)).sort() : []);

/* ── Load content ──────────────────────────────────────────────────────── */

const site = readJson(path.join(CONTENT, 'site.json'));
const faq = readJson(path.join(CONTENT, 'faq.json'));
const gallery = readJson(path.join(CONTENT, 'gallery.json'));
const manifestPath = path.join(ROOT, 'src/generated/media.json');
const manifest = fs.existsSync(manifestPath) ? readJson(manifestPath) : { images: {}, albums: {} };
const media = createMedia(manifest);

const events = sortEvents(listFiles(path.join(CONTENT, 'events'), '.json').map((f) => normalizeEvent(readJson(path.join(CONTENT, 'events', f)))));
const posts = listFiles(path.join(CONTENT, 'blog'), '.md')
  .map((f) => normalizePost(f, fs.readFileSync(path.join(CONTENT, 'blog', f), 'utf8')))
  .filter((p) => !p.draft)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
const docs = listFiles(path.join(CONTENT, 'pages'), '.md').map((f) => normalizePage(f, fs.readFileSync(path.join(CONTENT, 'pages', f), 'utf8')));
const albums = buildAlbums(gallery, manifest, media);

const meta = createMeta(site, media);
const SITE_URL = site.url.replace(/\/$/, '');

/* ── HTML helpers ──────────────────────────────────────────────────────── */

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
if (!template.includes('<!--seo-->')) {
  console.error('[prerender] dist/index.html has no <!--seo--> marker; skipping.');
  process.exit(1);
}

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const absolute = (u) => (/^https?:/.test(u) ? u : SITE_URL + (u.startsWith('/') ? u : `/${u}`));
// JSON inside <script> must not be able to close the tag.
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

function render(m, { extraHead = '' } = {}) {
  const url = absolute(m.path || '/');
  const image = absolute(m.image || '/og/default.png');
  const tags = [
    `<link rel="canonical" href="${esc(url)}" />`,
    m.noindex ? '<meta name="robots" content="noindex" />' : '',
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:type" content="${m.type === 'article' ? 'article' : 'website'}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    m.jsonLd ? `<script type="application/ld+json" id="page-jsonld">${safeJson(m.jsonLd)}</script>` : '',
    extraHead,
  ].filter(Boolean).join('\n    ');
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${esc(m.description)}" />`)
    .replace('<!--seo-->', tags);
}

function write(route, html) {
  const clean = route.replace(/^\/|\/$/g, '');
  const file = clean ? path.join(DIST, clean, 'index.html') : path.join(DIST, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

/* ── Routes ────────────────────────────────────────────────────────────── */

const pages = [
  meta.home(),
  meta.about(),
  meta.events(),
  meta.team(),
  meta.gallery(),
  meta.learn(),
  meta.blog(),
  meta.hallOfFame(),
  meta.faq(faq),
  meta.contact(),
  meta.feedback(),
  ...docs.map((d) => meta.doc(d)),
  ...events.map((e) => meta.event(e)),
  ...events.flatMap((e) => e.parts.filter((p) => !p.linkTo).map((p) => meta.eventPart(e, p))),
  ...albums.map((a) => meta.album(a)),
  ...posts.map((p) => meta.post(p)),
];

const seen = new Set();
for (const m of pages) {
  if (seen.has(m.path)) throw new Error(`[prerender] duplicate route ${m.path}`);
  seen.add(m.path);
  write(m.path, render(m));
}

// 404 page for the web server to serve on unknown paths.
fs.writeFileSync(path.join(DIST, '404.html'), render(meta.notFound()));

/* ── Old HexaVerse URLs → new event pages ──────────────────────────────── */

function redirectPage(from, to) {
  const target = absolute(to);
  const m = { title: `Moved · ${site.shortName}`, description: `This page has moved to ${target}.`, path: to, noindex: true };
  const head = `<meta http-equiv="refresh" content="0; url=${esc(to)}" />\n    <script>location.replace(${safeJson(to)} + location.search)</script>`;
  return render(m, { extraHead: head });
}

const redirects = {};
const hv = events.find((e) => e.slug === 'hexaverse-cloudfest-26');
if (hv) {
  for (const part of hv.parts) {
    const partUrl = part.linkTo || `/events/${hv.slug}/${part.slug}`;
    redirects[`/departments/${part.slug}`] = partUrl;
    for (const item of part.items || []) {
      const itemUrl = part.linkTo ? part.linkTo : `${partUrl}#${item.id}`;
      redirects[`/register/${item.id}`] = itemUrl;
      // The old site also served mega events at /events/<id>.
      if (!events.some((e) => e.slug === item.id)) redirects[`/events/${item.id}`] = itemUrl;
    }
  }
}
for (const [from, to] of Object.entries(redirects)) {
  if (seen.has(from)) continue;
  write(from, redirectPage(from, to));
}

/* ── sitemap.xml & robots.txt ──────────────────────────────────────────── */

const lastmod = (m) => {
  const e = events.find((x) => m.path === `/events/${x.slug}`);
  const p = posts.find((x) => m.path === `/blog/${x.slug}`);
  const d = parseDate(p?.date || e?.end);
  return d ? d.toISOString().slice(0, 10) : null;
};
const priority = (p) => (p === '/' ? '1.0' : /^\/(events|about|team|learn)$/.test(p) ? '0.8' : '0.6');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((m) => {
  const lm = lastmod(m);
  return `  <url><loc>${esc(absolute(m.path))}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ''}<priority>${priority(m.path)}</priority></url>`;
}).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /ops/\nDisallow: /payment-status\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

/* ── rss.xml (Builder Notes) ───────────────────────────────────────────── */

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Builder Notes · ${esc(site.shortName)}</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${esc(`Write-ups, event recaps and how-tos from the ${site.name}.`)}</description>
    <language>en-in</language>
${posts.map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE_URL}/blog/${p.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${p.slug}</guid>
      <pubDate>${(parseDate(p.date) || new Date()).toUTCString()}</pubDate>
      <description>${esc(p.excerpt || stripMarkdown(p.body).slice(0, 280))}</description>
${p.tags.map((t) => `      <category>${esc(t)}</category>`).join('\n')}
    </item>`).join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(DIST, 'rss.xml'), rss);

console.log(`[prerender] ${pages.length} pages, ${Object.keys(redirects).length} redirects, sitemap, robots, rss.`);
