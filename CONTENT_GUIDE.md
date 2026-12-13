# Content guide

Everything you see on the site comes from files in [`/content`](content). You never need to touch React code to add an event, a team member, photos, a blog post or an FAQ.

After editing, run `npm run dev` and check the page. When you push to `main`, the server rebuilds the site.

```
content/
├── site.json               club name, tagline, email, socials, address, stats, form endpoint, announcement bar
├── about.json              About page: mission, pillars, member benefits, faculty message, milestones
├── events/*.json           one file per event
├── team/current.json       this year's faculty and student crew
├── team/archive/*.json     past years' crews (one file per academic year)
├── gallery.json            album titles, descriptions, photo captions (alt text) and short labels
├── images/                 all photos (they are resized and optimised automatically)
├── blog/*.md               Builder Notes posts
├── pages/*.md              Code of Conduct and Privacy
├── resources.json          Learn page: learning paths, Builder ID steps, official links, materials
├── faq.json                FAQ page
└── hall-of-fame.json       achievements and certifications (event winners are added automatically)
```

Some general rules:

- **Leave a field empty (`""` or `[]`) rather than inventing something.** Empty fields are hidden, so pages never show "TBD" filler. People with an empty `name` aren't shown, and a "to be announced" card appears in their place.
- Dates are `YYYY-MM-DD`. Add a time like `2026-10-30T09:00` if you have one. All times are India time (IST). A date of `YYYY-MM` (just a month) shows as "November 2026".
- Text fields called `description`, `body`, `a` (FAQ answers) and blog posts support **Markdown**: `**bold**`, `*italic*`, `[link](https://…)` and `- bullet lists`.
- JSON has no trailing commas and uses straight quotes `"`. If the build fails after an edit, a missing comma is the usual cause. Pasting the file into [jsonlint.com](https://jsonlint.com) finds the problem.
- Keys that start with `_` (for example `_todo`) are notes for editors and are ignored by the site.

---

## Images

1. Put photos in `content/images/…`. Gallery photos go in `content/images/gallery/<album-slug>/`.
2. Use **JPG or PNG**. iPhone HEIC photos must be exported as JPG first; the build prints a warning if it finds one.
3. Use lowercase file names with dashes. Prefix them with numbers to control the order: `01-opening.jpg`, `02-workshop.jpg`.
4. Refer to an image from a content file by its path **inside** `content/images`, for example `"cover": "gallery/hexaverse-cloudfest-26/01-opening-standee.jpg"`.

The build (`npm run images`, which runs automatically before `dev` and `build`) does the following:

- makes 480 / 960 / 1600 px WebP versions in `public/media`;
- makes a 1200×630 JPG used for WhatsApp, LinkedIn and X link previews;
- records each photo's size and average colour, so pages don't jump while photos load.

Don't edit `public/media` or `src/generated` by hand: both are regenerated on every build and aren't committed.

You can also use a file that's already in `public/` by starting the path with `/`, for example `"/images/hexaverse/cse-cube.webp"`.

---

## Events (`content/events/<slug>.json`)

The file name doesn't matter, but the `slug` becomes the URL: `/events/<slug>`. Copy an existing file to start.

| Field | What it's for |
| --- | --- |
| `slug` | URL name, lowercase with dashes. **Never change it after publishing**, because links will break. |
| `title`, `tagline` | Name and one-line hook. |
| `type` | One of `workshop`, `hackathon`, `fest`, `talk`, `outreach`. This sets the colour tag and the Events filter. |
| `flagship` | `true` adds a ★ flagship badge. |
| `start`, `end` | Dates (see the rules above). Whether an event is Upcoming, Live or Past is worked out from these automatically. |
| `dateDisplay` | Optional text that replaces the date, e.g. `"November 2026"` while the exact day isn't fixed. |
| `venue`, `audience`, `format` | Shown in the "at a glance" box. |
| `cover` | Image path. If it's empty, a generated pixel pattern in the event's colour is used. |
| `summary` | One or two sentences for cards and link previews. |
| `description` | The full story, in Markdown. |
| `highlights` | `[{ "value": 24, "label": "Hours of building" }]`, the big numbers under the title. |
| `schedule` | `[{ "date": "2026-10-30", "time": "09:00", "title": "Opening", "detail": "Seminar hall", "tag": "Day 1" }]` |
| `speakers` | `[{ "name": "", "role": "", "org": "", "photo": "", "linkedin": "" }]` |
| `winners` | `[{ "place": 1, "team": "Team name", "members": ["A", "B"], "project": "What they built" }]`. Use `"placeLabel": "Best UI"` for special prizes. Winners also appear in the **Hall of Fame** automatically. |
| `albums` | Gallery album slugs to show under "Photos", e.g. `["afterhours-1-0"]`. |
| `resources` | `[{ "label": "Slides", "url": "/pdfs/x.pdf", "kind": "slides" }]`. Put PDFs in `public/pdfs/`. Resources also appear on the Learn page. |
| `registration` | `{ "url": "https://…", "deadline": "2026-10-20", "fee": "₹100" }`. When `url` is set, a **Register** button shows until the deadline passes or the event ends. |
| `links` | Extra links, e.g. a microsite. |
| `rating` | Fallback rating used only if the live ratings database isn't set up (see Feedback below). |
| `parentEvent` | Slug of the fest this event belonged to. |

To add AfterHours or PES Mandya details, open `afterhours-1-0.json` or `faculty-workshop-pes-mandya.json` and fill in the empty fields. The `_todo` note in each file lists what's missing.

### Multi-part events (fests)

`hexaverse-cloudfest-26.json` has a `parts` array: one entry per department week or mega event. Each part gets its own page at `/events/hexaverse-cloudfest-26/<part-slug>`. A part with `"linkTo": "/events/afterhours-1-0"` links to a separate event page instead. Use this structure for future fests.

---

## Team (`content/team/current.json`)

The site shows one **Faculty Lead** (Mrs. Champa C H), then the student crew: **Captain → Vice Captain → 5 teams**. Other faculty and teams' faculty are not listed. Each team has a **Team Lead** (core member), then **Co-Leads**, **special roles** and **members** (associate members). The site adds the Core and Associate badges.

A person looks like this:

```json
{ "name": "Full Name", "role": "Team Lead", "photo": "team/2026-27/full-name.jpg", "department": "CSE", "year": "3rd year", "linkedin": "https://linkedin.com/in/…", "github": "https://github.com/…" }
```

- Fill in `captain`, `viceCaptain` and each team's `lead`. Add people to `coLeads`, `members` and `specialRoles`. Special roles need their own `role`, e.g. `"Design Lead"`.
- Photos go in `content/images/team/<year>/`. Use square photos, at least 400×400. Without a photo, the person's initials are shown.
- `faculty` holds only the Faculty Lead (`"isLead": true`), who is featured on the Home, About, Team and Contact pages. The entry also accepts `photo`, `email` and `linkedin`.

**At the start of a new academic year:** copy `current.json` to `team/archive/2026-27.json`, then update `current.json`. Past years appear under "Past teams" and in the year selector on the Team page.

---

## Gallery (`content/gallery.json` + `content/images/gallery/`)

Every folder in `content/images/gallery/` becomes an album, even if it isn't listed in `gallery.json`. Add an entry to give it a proper title and captions:

```json
{
  "slug": "afterhours-1-0",
  "title": "AfterHours 1.0",
  "event": "afterhours-1-0",
  "date": "2026-10-30",
  "cover": "01-kickoff.jpg",
  "description": "24 hours of building.",
  "photographer": "Name",
  "captions": { "01-kickoff.jpg": "Teams settling in at the start of the hackathon" },
  "labels": { "01-kickoff.jpg": "Kickoff" }
}
```

**Captions are the photo's alt text** for people using screen readers, so describe what's in the photo. **Labels** are optional two- or three-word titles shown on the photo strip on the home page; without one, the photo gets no title there. Setting `event` makes the photos show up on that event's page too.

---

## Builder Notes (`content/blog/*.md`)

Name the file `YYYY-MM-<slug>.md`. The date prefix is dropped from the URL. Start it with frontmatter:

```markdown
---
title: How we ran a 24-hour hackathon
date: 2026-11-10
author: Full Name
authorRole: Event Management
cover: gallery/afterhours-1-0/01-kickoff.jpg
coverAlt: Teams at the start of AfterHours
excerpt: One or two sentences for the card and link previews.
tags: [hackathon, events]
event: afterhours-1-0
draft: false
---

Your post in Markdown…
```

Reading time is calculated automatically. `draft: true` hides the post. `event` links the post from that event's page. Posts are added to the RSS feed at `/rss.xml`.

---

## Other pages

- **Home hero** (`site.json → hero`): `image` is the faded photo behind "AWS SBG DBIT" (a path inside `content/images/`).
- **Home stats** (`site.json → stats`): `"value": "auto"` counts events and workshops from the event files. A number shows that number. `null` hides the stat (used for participants until you have a real total).
- **Announcement bar** (`site.json → announcement`): set `enabled: true` with `text`, plus optional `link` and `linkLabel`. Visitors can dismiss it. Changing the `id` shows it again to everyone.
- **About** (`about.json`): `facultyMessage.quote` is empty until Mrs. Champa C H provides a message. Fill in the first milestone's `date` with the club's founding month.
- **Learn** (`resources.json`): add your own slides and recordings to `materials`: `{ "title": "", "event": "", "kind": "slides" | "recording" | "pdf", "url": "", "date": "" }`.
- **FAQ** (`faq.json`): categories, each with `items: [{ "id": "short-id", "q": "", "a": "Markdown answer" }]`. Each answer can be linked to directly at `/faq#short-id`.
- **Hall of Fame** (`hall-of-fame.json`):
  - `achievements`: `{ "title", "name", "date", "text", "link" }`
  - `certifications`: `{ "name", "cert", "date", "credly" }`
  - `winners`: only for wins at other organisations' events; winners of our own events come from the event files.
- **Code of Conduct / Privacy** (`pages/*.md`): plain Markdown with `title`, `description` and `updated` frontmatter.

---

## Forms (Contact, Feedback, Suggestions)

All forms post to **one endpoint**, set in `site.json → forms.endpoint`. Until it's set, the forms show a friendly "email us instead" message, so nothing is lost silently.

**Option A: Formspree (simplest).** Create a free form at formspree.io and paste its URL:

```json
"forms": { "endpoint": "https://formspree.io/f/abcdwxyz" }
```

**Option B: Google Sheets.** Deploy a Google Apps Script web app that appends `e.parameter` to a sheet, then paste its `/exec` URL. Each submission includes a `form` field (`Contact`, `Event feedback`, `Suggestion`) so you can tell them apart.

Spam protection is built in: a hidden honeypot field, a minimum fill time and a link-count check. Validation and success/error states are handled on the page.

### Event ratings on event pages

Ratings submitted on `/feedback` are averaged and shown on each event's page, under "What attendees said". To turn on live ratings:

1. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (the same project the registration system uses).
2. Apply `supabase/migrations/20261212120000_event_feedback.sql`. It creates an `event_feedback` table that the public can only *insert* into, plus a public `event_rating_summary` view that exposes averages only.
3. Read individual responses in the Supabase dashboard (Table editor → `event_feedback`).

Without Supabase, the page uses the `rating` block in the event's JSON (`average`, `count`, `breakdown`), so you can paste in results from a Google Form instead. Without either, the page shows "No ratings yet" with a link to rate the event.

---

## Old HexaVerse links

Old URLs such as `/departments/cse`, `/register/aiml-workshop` and `/events/treasure-hunt` redirect to the matching HexaVerse pages. The redirects are generated from the `parts` in `hexaverse-cloudfest-26.json`, so keep part slugs and item `id`s unchanged.

The registration admin console is still at `/ops/console`, and the payment return page is still at `/payment-status`.
