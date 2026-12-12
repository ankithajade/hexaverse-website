/**
 * Page titles, descriptions and structured data, in one place.
 * Used by pages at runtime (useSeo) and by scripts/prerender.mjs at build
 * time, so what crawlers and link previews see always matches the page.
 *
 * Pure functions only: this file is imported from Node as well.
 */
import { truncate, stripMarkdown, parseDate } from './content-core.js';

const DEFAULT_OG = '/og/default.png';

export function createMeta(site, mediaFn = () => null) {
  const SITE = site.shortName;
  const img = (ref) => {
    if (!ref) return DEFAULT_OG;
    const m = mediaFn(ref);
    return m?.og || m?.src || (ref.startsWith('/') ? ref : DEFAULT_OG);
  };
  const page = (title, description, path, extra = {}) => ({
    title: title ? `${title} · ${SITE}` : `${site.name} · ${site.tagline}`,
    description: truncate(description || site.description, 160),
    path,
    image: DEFAULT_OG,
    type: 'website',
    ...extra,
  });

  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    alternateName: site.shortName,
    slogan: site.tagline,
    url: site.url,
    logo: `${site.url}/brand/icon-512.png`,
    email: site.email,
    sameAs: site.socials.filter((s) => s.url).map((s) => s.url),
    parentOrganization: { '@type': 'CollegeOrUniversity', name: site.college.name, url: site.college.website },
  };

  return {
    home: () => page('', site.description, '/', { jsonLd: org }),
    about: () => page('About', 'Who we are, what we do and what members get: workshops, hackathons, AWS learning paths, certification guidance and community.', '/about'),
    events: () => page('Events', 'Workshops, hackathons, fests, talks and outreach by the AWS Student Builder Group at DBIT. See what is coming up and browse past events.', '/events'),
    event: (e) => ({
      ...page(e.title, e.summary, `/events/${e.slug}`, { image: img(e.cover), type: 'event' }),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: e.title,
        description: truncate(stripMarkdown(e.summary || e.description), 300),
        startDate: e.start,
        endDate: e.end,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: e.venue || site.college.name, address: e.venue || site.college.addressLines.join(', ') },
        image: [`${site.url}${img(e.cover)}`],
        organizer: { '@type': 'Organization', name: site.name, url: site.url },
        ...(e.registration?.url ? { offers: { '@type': 'Offer', url: e.registration.url, availability: 'https://schema.org/InStock' } } : {}),
      },
    }),
    eventPart: (e, p) => page(`${p.title} · ${e.title}`, p.summary, `/events/${e.slug}/${p.slug}`, { image: p.image || img(e.cover) }),
    team: () => page('Team', 'Meet the faculty coordinators and student crew behind the AWS Student Builder Group at DBIT.', '/team'),
    gallery: () => page('Gallery', 'Photos from our workshops, hackathons and fests.', '/gallery'),
    album: (a) => page(`${a.title} · Gallery`, a.description || `Photos from ${a.title}.`, `/gallery/${a.slug}`, { image: a.cover?.og || DEFAULT_OG }),
    learn: () => page('Learn', 'Beginner-to-advanced AWS learning paths, how to create an AWS Builder ID, free official AWS training and our workshop materials.', '/learn'),
    blog: () => page('Builder Notes', 'Write-ups, event recaps and how-tos from members of the AWS Student Builder Group at DBIT.', '/blog'),
    post: (p) => ({
      ...page(p.title, p.excerpt, `/blog/${p.slug}`, { image: img(p.cover), type: 'article' }),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.excerpt,
        datePublished: parseDate(p.date)?.toISOString(),
        author: { '@type': 'Person', name: p.author },
        publisher: { '@type': 'Organization', name: site.name },
        image: `${site.url}${img(p.cover)}`,
        keywords: p.tags.join(', '),
      },
    }),
    hallOfFame: () => page('Hall of Fame', 'Hackathon winners, member achievements and AWS certifications earned by our builders.', '/hall-of-fame'),
    faq: (faq) => ({
      ...page('FAQ', 'Answers to common questions about the club, our events, learning AWS and getting in touch.', '/faq'),
      jsonLd: faq && {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.categories.flatMap((c) => c.items).map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: stripMarkdown(i.a) } })),
      },
    }),
    contact: () => page('Contact', `Email, socials, address and a contact form for the AWS Student Builder Group at ${site.college.name}, Bengaluru.`, '/contact'),
    feedback: () => page('Feedback', 'Rate an event you attended, or drop an idea in our suggestions box.', '/feedback'),
    doc: (d) => page(d.title, d.description, `/${d.slug}`),
    notFound: () => ({ ...page('Page not found', 'This page does not exist.', '/404'), noindex: true }),
  };
}
