/**
 * Stand-in site content — written fresh for this project (not reworded from the original) and sized
 * to docs/architecture/text-budgets.json (chars ±10 %, words, rendered lines per breakpoint).
 * Generic interface labels (page names, "Menu", "Close") are ordinary UI words.
 * Brand is a placeholder, to be replaced in the modification phase.
 * Sections not implemented yet are added in their implementation step.
 */
import type { Cta } from './types';

export const BRAND = { name: 'Artesia Studio', wordmark: 'artesia—studio' } as const;

/** Page metadata: browser tab title, search result text and the link preview (WhatsApp, LinkedIn, Facebook, X).
 *  The preview image, favicon and app icons are files in src/app (opengraph-image.jpg, icon.png, apple-icon.png, favicon.ico). */
export const SITE = {
  title: 'Artesia Studio — Where Ideas Become Cinema',
  description: 'Artesia Studio is a creative house for filmmaking, 3D and bold visual ideas, turning concepts into cinematic stories for brands, artists and visionaries.',
  // public address for absolute preview-image links: NEXT_PUBLIC_SITE_URL if set, else the Vercel project's own
  // address (set by Vercel at build time), else the client's domain (from t.rachidy@artesiast.com)
  url: process.env.NEXT_PUBLIC_SITE_URL
    ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://artesiast.com'),
} as const;

/** The studio's Instagram: the socials row, and the project links until each project has its own video link. */
export const STUDIO_INSTAGRAM = 'https://www.instagram.com/artesia_studios/';

export const NAV = {
  links: [
    // client change: one-page site, the menu scrolls to its section (ids on the section roots)
    { label: 'Studio', href: '#studio' },     // Philosophy
    { label: 'Services', href: '#services' },
    { label: 'Works', href: '#works' },       // Story A gallery
    { label: 'Journal', href: '#team' },      // the team cards
  ] satisfies Cta[],
  cta: { label: 'Start a project', href: './book-a-session' } satisfies Cta,
  menuLabel: 'Menu',
  closeLabel: 'Close',
} as const;

export const HERO = {
  // budget: 31 chars · 6 words · 3 lines (1200–1599 / tablet / phone), 2 lines ≥1600
  headline: 'Where Ideas Become Cinema.',
  // budget: 216 chars · 34 words · 5 lines @427px (first line indented 20% + 16px)
  intro:
    'Artesia Studio is a creative house for filmmaking, 3D and bold visual ideas. We work with brands, artists and visionaries to turn concepts into cinematic stories, from the first spark of an idea to the final frame, on projects of every scale.',
  cta: { label: 'Explore our work', href: '#works' } satisfies Cta,
} as const;

/** BalanceSection ("Toggle"). Stand-in copy written to the original's budgets
 *  (docs/architecture/text-budgets.json: H2 60/68 chars, P 70/88 chars; line counts per breakpoint
 *  verified with tools/recon/text-fit.mjs). "Balance" is a generic UI label. */
export const BALANCE = {
  label: 'Creative',
  before: {
    title: 'If only feeling steady were as easy as turning on a light.',
    body: ['It may be nearer than it seems.', 'Each small choice brings it into view.'],
  },
  after: {
    title: ['Every brand has a story,', 'we make it cinematic.'],
    body: 'From global brands to bold ideas, here are four projects that show how we bring products to life on screen.',
  },
} as const;

/** Services ("Our Services"). Stand-in copy written to the original's budgets and line counts
 *  (card titles: A wraps naturally with text-wrap balance; B/C/D are two words with an explicit break).
 *  Visual order A, B, D, C, as in the original layer names. "read more" is a generic UI label. */
export const SERVICES = {
  // client change: cards show the project images only (no title / description); `name` labels each link for screen readers
  readMore: 'read more',
  href: STUDIO_INSTAGRAM, // project cards open the studio's Instagram until each project has its own link
  cards: [
    { key: 'A', slot: 'service-1', name: 'Fitness Park' },
    { key: 'B', slot: 'service-2', name: 'Peugeot' },
    { key: 'D', slot: 'service-3', name: 'Red Bull' },
    { key: 'C', slot: 'service-4', name: 'Samsung' },
  ],
} as const;

/** Philosophy ("Our Philosophy"). Stand-in statement with the original's 26 reveal tokens and a similar
 *  token-length profile (the brand and the last pair are NBSP-glued single tokens, like "ClearPath," and
 *  "that lasts."), fitted to its line counts at all 8 viewports. CTA label chosen to render within 1 px of the original label width (pill geometry). */
export const PHILOSOPHY = {
  label: 'Our Philosophy',
  statement:
    'At Artesia\u00a0Studio, we don\u2019t follow trends, we create worlds. Through bold ideas, cinematic craft and fearless imagination, we turn your vision into\u00a0cinema.',
  cta: { label: 'Discover our studio', href: STUDIO_INSTAGRAM } satisfies Cta,
} as const;

/** Stories A and B (same original component). Stand-in copy fitted to the original line counts; paragraphs
 *  end with an NBSP-glued pair like the originals. "Read full story" is a generic UI label (the original
 *  label starts with an NBSP, kept for identical pill width). */
export const STORIES = {
  a: {
    eyebrow: 'Real ideas. Real impact.',
    title: 'Stories built frame by frame.',
    body: 'From global brands to independent artists, every project we take on starts with an idea and ends as a story people remember. Explore the films, 3D worlds and creative campaigns we have brought to\u00a0life.',
    href: STUDIO_INSTAGRAM, // "View all projects" and the gallery photos
    // gallery: alternates left / right column; client project images, captions = brand names
    gallery: [
      { slot: 'story-a-1', caption: 'DeFacto' },
      { slot: 'story-a-2', caption: 'Signal' },
      { slot: 'story-a-3', caption: 'Samsung' },
      { slot: 'story-a-4', caption: 'oraimo' },
      { slot: 'story-a-5', caption: 'Ferrari' },
      { slot: 'story-a-6', caption: 'Garnier' },
    ],
  },
  b: {
    eyebrow: 'Real stories. Real progress.',
    title: 'Rebuilding her confidence after a difficult year.',
    body: 'After a sudden job loss, Priya expected to bounce back quickly. Instead, she felt unsettled — withdrawing from friends, routines, and the hobbies that once grounded her. She came to therapy not because she was broken, but to trust her own choices again and feel steady in her\u00a0life.',
    href: './stories/rebuilding-confidence',
    gallery: [
      { slot: 'story-b-1', caption: 'A new start' },
      { slot: 'story-b-2', caption: 'Steady again' },
    ],
  },
  cta: '\u00a0View all projects',
} as const;

/** How It Works. Section title kept as a functional label (two colours like the original: "How " ink,
 *  "It Works" green). Lead and steps are stand-in copy with the original's character budgets
 *  (lead ≈199, steps ≈240 / 262 / 222) fitted to its line counts at all 8 viewports. */
export const HOW_IT_WORKS = {
  title: ['How ', 'It Works'] as const,
  lead: 'Every great project starts with a conversation. We listen to your idea, shape it into a clear creative vision, then bring it to life through filmmaking, 3D and post\u2011production, frame by frame, until it looks exactly like you dreamed.',
  steps: [
    {
      title: 'Share Your Vision',
      body: 'Tell us your idea, big or small. In a free first call we explore your goals, your audience and the feeling you want to create, so every project starts from a clear creative direction and a plan that fits your budget.',
    },
    {
      title: 'We Shape the Story',
      body: 'Our team turns your idea into a concept: script, storyboard, moodboard and 3D previews. You see the vision before anything is shot, and we refine it together until every detail feels right.',
    },
    {
      title: 'We Bring It to Life',
      body: 'From filming and 3D production to editing, color grading and sound design, we craft the final piece and deliver it ready for cinema, social media and every screen you need.',
    },
  ],
} as const;

/** "Ready to find your path?" CTA block. Stand-in copy with the original's budgets (H2 13 + 10 ch on two
 *  lines, paragraph ≈158, CTA 18, contact ≈97 with a bold underlined e-mail link), fitted to its line counts. */
export const PATH_CTA = {
  title: ['Ready to feel', 'more at home?'] as const,
  body: 'Take the first step whenever you feel ready. Book a free introductory call, ask anything you need, and we will find a gentle pace and a plan that suits\u00a0you.',
  cta: { label: 'Plan a First Meeting', href: './book-a-session' } satisfies Cta,
  contact: { before: 'Questions before you book? Write to ', email: 'hello@calmshore.com', after: ' and we reply\u00a0soon.' },
} as const;

/** Rating widget (PathSection + Booking): label, five avatar stand-ins + counter, trust line with star. */
export const RATING = {
  label: 'Chosen by 90+ people',
  counter: '5k+',
  trust: 'Clients rank us highly',
  score: '4.9 overall',
  href: './stories',
  avatars: ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4', 'avatar-5'],
} as const;

/** Pricing. Stand-in copy with the original's budgets (label 10, H2 28, intro 143, plan names 7/6/8, descriptions
 *  33/37/36, four features each, CTA 11), fitted to its line counts and widths. The prices and the discount are
 *  the original's values (monthly 49/89/229 → yearly 39/71/183), rendered by NumberFlow. */
export const PRICING = {
  label: 'Fair Prices',
  title: 'Support that fits your week',
  intro: 'A clear price for every rhythm of care. Start monthly, or commit for a year and save — every plan includes the same warm, personal\u00a0support.',
  switch: { monthly: 'Monthly', yearly: 'Yearly', discount: ' (20% OFF)' },
  suffix: '/ month',
  cta: { label: 'Choose now', href: './book-a-session' } satisfies Cta,
  plans: [
    { name: 'Harbour', desc: 'Gentle support for first steps.', monthly: 49, yearly: 39, features: ['Two sessions a month', 'Email check-ins', 'Guided breathing audio', 'Progress journal'] },
    { name: 'Steady', desc: 'Weekly care to build lasting new habits.', monthly: 89, yearly: 71, features: ['Weekly one-hour sessions', 'Personal care plan', 'Messaging support', 'Monthly review'] },
    { name: 'Flourish', desc: 'Deep guidance for bigger changes.', monthly: 229, yearly: 183, features: ['Two sessions each week', 'Priority booking', 'Family consultations', 'Workshops and group calls'] },
  ],
} as const;

/** Text Sections (two instances of one component). Stand-in copy with the original's budgets: H2 = ink part + green
 *  tail (55 + 24 / 72 + 26 ch), paragraph 228 ch with a bold inline link near its end / 137 ch; fitted to the
 *  original line counts at all 8 viewports. */
export const TEXT_SECTIONS = [
  {
    title: ['Every project is shaped around your brand, your vision and ', 'the story you\u00a0tell.'],
    body: {
      before: 'We blend cinematic filmmaking, 3D and creative direction with a personal\u00a0touch. We shoot on location, in studio or fully in\u00a03D. Curious how we\u00a0work? Meet ',
      link: { label: 'our\u00a0studio', href: '#team' },
      after: ' and the creative minds behind every\u00a0frame.',
    },
  },
  {
    title: ['Small, steady steps add up. With patient guidance you learn what you need ', 'and to act on it with\u00a0care.'],
    body: { before: 'Progress rarely follows a straight line. We celebrate small wins, learn from setbacks and keep going, together, at a pace that feels\u00a0right.' },
  },
] as const;

/** Big Quote. Stand-in quote (≈71 ch, serif) and attribution (≈47 ch), fitted to the original line counts. */
export const BIG_QUOTE = {
  quote: 'Every vision begins as a dream. We are here to undream it, one frame at a\u00a0time.',
  attribution: '— Taha Rachidy, Founder of Artesia\u00a0Studio',
  image: 'big-quote',
} as const;

/** Journal. Stand-in copy with the original's budgets (eyebrow 11, H2 40 on two lines with an explicit break, intro
 *  96, pill 15, titles 32 / 24 / 30, excerpts 95 / 83 / 277 — the third one clamped to two lines with an ellipsis),
 *  fitted to its line counts. Pill labels chosen to render
 *  within 0.4 px of the original label widths (pill geometry); no original text reused (clash-checked). */
export const JOURNAL = {
  // client change: the Journal cards now introduce the team (name + role, short bio, profile link)
  label: 'Behind the scenes',
  title: ['Stories From Inside the', 'Creative Process'] as const,
  intro: 'Behind\u2011the\u2011scenes breakdowns, creative tips and ideas on filmmaking, 3D and visual storytelling, straight from our\u00a0studio.',
  cta: { label: 'Join the team', href: '#join' } satisfies Cta,
  readMore: 'View profile',
  articles: [
    { key: 'A', slot: 'journal-a', mask: 'blobA', stroke: 'journalStrokeA', title: 'Lina Berrada', role: 'Studio Manager', excerpt: 'Keeps every production on track and every client in the loop, from brief to\u00a0delivery.', href: STUDIO_INSTAGRAM }, // studio Instagram until Lina has her own profile link
    { key: 'B', slot: 'journal-b', mask: 'blobB', stroke: 'journalStrokeB', title: 'Taha Rachidy', role: 'Founder & Creative Director', excerpt: 'The mind behind Artesia Studio, turning bold ideas into cinematic stories and 3D\u00a0worlds.', href: 'https://www.instagram.com/rachidy_taha/' },
    { key: 'C', slot: 'journal-c', mask: 'blobC', stroke: 'journalStrokeC', title: 'Simo Rofka', role: 'DOP & Filmmaker', excerpt: 'Behind the camera on every shoot, shaping the light, the lens and the story of each\u00a0frame.', href: 'https://www.instagram.com/simorofka1/' },
  ],
} as const;

/** Join (client addition 2026-12-19): recruitment section between the Journal and the FAQ, on the client's doodle
 *  backdrop. The body is split into sentences so they can fade in one after another. The apply pill opens the application
 *  panel (sections/Join/ApplyDialog). */
export const JOIN = {
  eyebrow: 'We\u2019re expanding our collective',
  title: 'Join Artists',
  body: [
    'We are a collective of filmmakers, 3D artists, and visual storytellers pushing the boundaries of creative process from concept to screen.',
    'Join our team at Artesia Studio to collaborate on bold, cinematic projects, work with passionate creators, enjoy creative freedom, and elevate your craft.',
    'We believe in bringing visionary minds together to turn ambitious ideas into lasting\u00a0stories.',
  ],
  cta: { label: 'Apply now & join the team', href: '#apply' } satisfies Cta,
  meta: ['Share your portfolio and info', 'Takes 5 minutes', 'Open to 3D artists, filmmakers, animators & creators'],
  /** application panel (opens from the pill; posts to /api/apply, which emails the studio) */
  form: {
    eyebrow: 'Join Artists',
    title: 'Apply to join the\u00a0team',
    intro: 'Tell us who you are and show us your work. We read every application and reply within a few\u00a0days.',
    fields: {
      name: { label: 'Full name', placeholder: 'Your full name' },
      phone: { label: 'Phone number', placeholder: '+212 6 00 00 00 00' },
      email: { label: 'Email', placeholder: 'you@example.com' },
      portfolio: { label: 'Portfolio link', placeholder: 'https://' },
      pdf: { label: 'CV or portfolio (PDF)', drop: 'Drop your PDF here or ', browse: 'browse', hint: 'PDF only, up to 4\u00a0MB', remove: 'Remove file' },
    },
    errors: {
      pdfType: 'Please choose a PDF file.',
      pdfSize: 'This PDF is larger than 4\u00a0MB. Please upload a smaller one.',
      send: 'Your application could not be sent. Please try again, or email us at\u00a0',
    },
    contactEmail: 't.rachidy@artesiast.com',
    submit: { idle: 'Send application', success: 'Application sent' },
    success: { title: 'Thank you!', body: 'Your application is on its way to our team. We will get back to you\u00a0soon.', close: 'Back to the site' },
    close: 'Close',
  },
} as const;

/** Numbers. The counter values are the original's (start → end, like the Pricing prices); the two-line labels are
 *  stand-in copy with explicit breaks, each widest line rendered within 1 px of the original label width. */
export const NUMBERS = [
  { start: 420, end: 450, suffix: '+', label: ['Hours of support', 'given so far'] },
  { start: 50, end: 80, suffix: '+', label: ['Members', 'listened to'] },
  { start: 0, end: 9, suffix: '+', label: ['Years of careful work', 'behind us'] },
  { start: 0, end: 25, suffix: '+', label: ['Classes and', 'quiet routines'] },
] as const;

/** FAQ. Stand-in copy with the original's budgets (H2 15 + 9 green on two lines, intro 87, helper 81, pill 15,
 *  questions 41/41/48/35/35/40, answers 144/175/126/172/127/162+195), fitted to the natural line counts of every
 *  question and answer paragraph at all 8 viewports. Item 1 starts open (the original CMS "Open" flag). */
export const FAQ = {
  title: ['Your questions, ', 'answered.'] as const,
  intro: 'Starting a creative project brings questions. Here are the ones we hear most, answered simply.',
  helper: 'Still have a question? Send us a short message and we will get back to you within 24 hours.',
  // client change: CTA opens an email to the studio (same address as the footer)
  cta: { label: 'Contact us', href: 'mailto:t.rachidy@artesiast.com' } satisfies Cta,
  items: [
    { open: true, q: 'How much does a project cost?', a: ['Every project is different, so there’s no fixed price. The budget depends on your idea, the scope and what you need. Let’s talk and set up a meeting so we can understand your project and build a budget that fits it.'] },
    { open: false, q: 'How long does a typical project take?', a: ['It depends on the size and complexity of the project. A short social media piece can be ready in a few days, while a commercial, short film or 3D animation can take several weeks. We give you a clear timeline once we’ve discussed your project.'] },
    { open: false, q: 'Do you only shoot, or do 3D and post‑production too?', a: ['We handle everything from start to finish: concept, scriptwriting, shooting, 3D animation, editing, color grading and sound. You can work with us on the full project or on just one part of it.'] },
    { open: false, q: 'Do you work with clients remotely?', a: ['Yes. We work with clients locally and internationally. Calls, shared files and regular updates keep you involved at every step, wherever you are.'] },
    { open: false, q: 'What do I need to prepare before we start?', a: ['Just bring your idea, even if it’s not fully clear yet. References, your goals, your target audience and any deadline help us a lot. We’ll take care of the rest together.'] },
  ],
} as const;

/** Book A Session. Stand-in copy with the original's budgets (eyebrow 14, H2 34, intro 191, contact 97, group titles
 *  18/16/41, five service labels, newsletter 44, note 136), fitted to its line counts at all 8 viewports. Field names are
 *  the clone's own; the form has no backend (see ANIM.formButton.stubLatency). */
export const BOOKING = {
  eyebrow: 'Plan your visit',
  title: ['Care begins with one ', 'small\u00a0message.'] as const,
  intro: 'Whether this is your first step, a return after some time away or simply a moment of curiosity, you are welcome here. Use the form and we will gladly suggest a time that feels right for\u00a0you.',
  contact: { before: 'Rather talk it through first? ', link: 'Write us a note', after: ' or find us on social, we are glad to hear from you.', email: 'hello@calmshore.com' },
  groups: { about: 'A little about\u00a0you.', help: 'What brings you\u00a0here?', support: 'Which kind of support feels right for\u00a0you?' },
  fields: { name: 'Full name *', email: 'Email address *', phone: 'Phone (optional)', message: 'Share anything that could help us understand what you need' },
  pronouns: { placeholder: 'How should we address you? *', options: ['She / her', 'He / him', 'They / them', 'I would rather not say'] },
  services: ['One-to-one counselling', 'Personal coaching', 'Calm & balance sessions', 'Single orientation meeting', 'Still deciding, just looking around'],
  source: { placeholder: 'How did you find us? *', options: ['Search engine', 'Recommendation', 'Referral from a professional', 'Somewhere else'] },
  newsletter: 'Would you like our monthly letter by email?',
  note: 'Our letter arrives once a month with gentle ideas, short reads and occasional news. Every issue has a simple way to stop receiving\u00a0it\u00a0again.',
  submit: { idle: 'Request a visit', success: 'Request sent' },
} as const;

export const FOOTER = {
  // budget: 19 chars · 2 lines with explicit break
  headline: ['Undream', 'Your Vision.'] as const,
  // budget: 138 chars · 20 words · 3 lines @480
  body: 'Get our latest projects, behind\u2011the\u2011scenes stories and creative ideas straight to your inbox, a few times a\u00a0month.',
  emailPlaceholder: 'Your Email',
  subscribe: { idle: 'Subscribe', success: 'Subscribed' },
  // budget: 80 chars · 14 words · 2 lines @320 (link inside)
  // client change: the line under the form is now a contact line (was the privacy notice)
  finePrint: { before: 'Contact us: ', link: 't.rachidy@artesiast.com', href: 'mailto:t.rachidy@artesiast.com', after: '' },
  sitemapLabel: 'Sitemap',
  sitemap: [
    [
      { label: 'Main Page', href: './' },
      // client change: one-page site, the sitemap scrolls to the sections (Journal / Article removed)
      { label: 'About', href: '#studio' },
      { label: 'Services', href: '#services' },
      { label: 'Works', href: '#works' },
      { label: 'Our team', href: '#team' },
    ],
    [
      { label: 'Start a Project', href: './book-a-session' },
      { label: 'Privacy Policy', href: './legal/privacy-policy' },
      { label: 'Terms of Use', href: './legal/terms-of-use' },
    ],
  ] satisfies Cta[][],
  // budget: 31 chars
  contact: { label: 'Contact us:', email: 't.rachidy@artesiast.com' },
  // budget: 44 chars · 2 lines (explicit break)
  credit: ['Designed and directed by', 'Taha Rachidy, Founder of Artesia\u00a0Studio.'] as const,
  // budget: 46 chars
  copyright: 'Copyright 2026 Artesia Studio. All rights reserved.',
} as const;

export const SOCIALS = [
  // client links (share-tracking parameters stripped)
  { label: 'Instagram', href: STUDIO_INSTAGRAM, icon: 'instagram' },
  { label: 'Threads', href: 'https://www.threads.com/', icon: 'threads' },
  { label: 'Facebook', href: 'https://facebook.com', icon: 'facebook' },
  { label: 'YouTube', href: 'https://www.youtube.com/@taharachidy', icon: 'youtube' },
] as const;
