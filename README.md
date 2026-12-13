# AWS Student Builder Group, DBIT: official website

**Build Beyond Boundaries.**

The website of the AWS Student Builder Group at Don Bosco Institute of Technology, Bengaluru: events, team, gallery, learning paths, Builder Notes (blog), Hall of Fame, FAQ, contact and feedback. It replaces the HexaVerse CloudFest '26 event site, which now lives on as the flagship event page. Every old HexaVerse URL redirects to its new home.

- **To update content** (events, team, photos, posts): see [CONTENT_GUIDE.md](CONTENT_GUIDE.md). No code changes are needed.
- **Stack:** React 19, Vite 6, React Router 7, Motion. Supabase powers the HexaVerse registration admin and, optionally, live event ratings.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Optimises images, builds to `dist/`, then pre-renders every page's metadata, `sitemap.xml`, `robots.txt`, `rss.xml` and the redirect pages for old URLs |
| `npm run preview` | Serves the production build from `dist/` at http://localhost:4173 |
| `npm run lint` | Runs ESLint |
| `npm run check` | Lint + build |
| `npm run images` | Regenerates optimised images from `content/images` (runs automatically before `dev` and `build`) |

### Environment variables (optional)

Create a `.env` file (it's git-ignored, so never commit it):

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

These are needed for the registration admin console (`/ops/console`) and for live event ratings. The public site works without them.

## How it's organised

```
content/            all site content: JSON + Markdown (see CONTENT_GUIDE.md)
public/             static files served as-is: PDFs, brand icons, OG image
scripts/
  images.mjs        content/images → responsive WebP + link-preview JPGs
  prerender.mjs     per-page <head> metadata, sitemap, RSS, old-URL redirects
src/
  pages/            one component per page
  components/       shared UI (nav, footer, cards, lightbox, forms, …)
  lib/              content loading, SEO metadata, dates, forms, ratings
  styles/           design tokens (light + dark), base, components, pages
  legacy/           HexaVerse registration admin + payment page, unchanged
supabase/           database migrations and edge functions
```

## Design notes

- The default theme is light, with grid paper, AWS-inspired violet and an orange accent. Type is set in Schibsted Grotesk; a monospace face appears only for code. The home photo strip and the gallery folders are adapted from [React Bits](https://reactbits.dev), in `src/components/bits/` with their licence (MIT + Commons Clause: use in a site is fine, reselling the components is not). A dark theme is available from the toggle in the nav; it follows the visitor's choice and is remembered.
- AWS names are used only to describe the programme. The footer carries a trademark notice, and no AWS logos are used as the club's own mark.
- Accessibility features: a skip link, visible focus rings, keyboard-operable menus, a lightbox and command palette (<kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> or <kbd>/</kbd>), alt text from gallery captions, and `prefers-reduced-motion` support throughout.

## Deployment

Pushing to `main` runs `.github/workflows/main.yml`, which syncs the source to the server and runs `npm ci && npm run build` there. The web server should serve `dist/` and fall back to `/index.html` for unknown paths, or to `/404.html` if you prefer real 404 status codes. Each page is pre-rendered at `dist/<path>/index.html`.

Built by club members Sadhana S & Ankitha Jade.
