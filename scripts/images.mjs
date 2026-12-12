/**
 * Image pipeline: content/images/** → public/media/** (responsive WebP)
 *
 * - Every image under content/images is resized to a few widths and saved as
 *   WebP in public/media, keeping the same folder structure.
 * - Writes src/generated/media.json with each image's size, dominant colour
 *   and available widths, so pages can reserve space (no layout jump) and
 *   show a colour placeholder while the photo loads.
 * - Also writes a 1200×630 JPEG (<name>-og.jpg) used for link previews,
 *   because not every social network accepts WebP.
 * - Re-runs are cheap: images that are already up to date are skipped.
 *
 * Runs automatically before `npm run dev` and `npm run build`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'content/images');
const OUT = path.join(ROOT, 'public/media');
const MANIFEST = path.join(ROOT, 'src/generated/media.json');
const WIDTHS = [480, 960, 1600];
const EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.name.startsWith('.')) return [];
    return d.isDirectory() ? walk(p) : [p];
  });
}

const toHex = ({ r, g, b }) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

let previous = {};
try { previous = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).images || {}; } catch { /* first run */ }

const files = walk(SRC);
const images = {};
let made = 0;
const warnings = [];

for (const file of files) {
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  if (!EXT.test(rel)) {
    if (/\.(heic|heif)$/i.test(rel)) warnings.push(`${rel}: HEIC isn't supported by browsers. Export it as JPG first.`);
    continue;
  }
  const base = rel.replace(EXT, '');
  const srcStat = fs.statSync(file);
  try {
    const prev = previous[rel];
    const upToDate =
      prev && prev.mtime === Math.round(srcStat.mtimeMs) &&
      prev.widths.every((w) => fs.existsSync(path.join(OUT, `${base}-${w}.webp`))) &&
      fs.existsSync(path.join(OUT, `${base}-og.jpg`));
    if (upToDate) { images[rel] = prev; continue; }

    const img = sharp(file, { failOn: 'none' }).rotate();
    const meta = await img.metadata();
    const swap = (meta.orientation || 1) >= 5;
    const width = swap ? meta.height : meta.width;
    const height = swap ? meta.width : meta.height;
    const widths = WIDTHS.filter((w) => w < width);
    if (widths.length < WIDTHS.length) widths.push(Math.min(width, WIDTHS[WIDTHS.length - 1]));
    const uniq = [...new Set(widths)].sort((a, b) => a - b);

    fs.mkdirSync(path.dirname(path.join(OUT, base)), { recursive: true });
    for (const w of uniq) {
      await sharp(file, { failOn: 'none' }).rotate().resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w <= 480 ? 72 : 78, effort: 5 })
        .toFile(path.join(OUT, `${base}-${w}.webp`));
    }
    await sharp(file, { failOn: 'none' }).rotate().resize(1200, 630, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(path.join(OUT, `${base}-og.jpg`));
    const px = await sharp(file, { failOn: 'none' }).resize(1, 1, { fit: 'cover' }).removeAlpha().raw().toBuffer();
    images[rel] = { w: width, h: height, color: toHex({ r: px[0], g: px[1], b: px[2] }), widths: uniq, mtime: Math.round(srcStat.mtimeMs) };
    made++;
  } catch (err) {
    warnings.push(`${rel}: ${err.message}`);
  }
}

// Album listing: every folder under content/images/gallery is an album.
const albums = {};
for (const rel of Object.keys(images).sort()) {
  const m = rel.match(/^gallery\/([^/]+)\/(.+)$/);
  if (m) (albums[m[1]] ||= []).push(m[2]);
}

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify({ images, albums }, null, 1) + '\n');
console.log(`[images] ${Object.keys(images).length} images (${made} processed) → public/media`);
for (const w of warnings) console.warn(`[images] ⚠ ${w}`);
