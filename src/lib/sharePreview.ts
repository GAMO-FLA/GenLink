/*
 * Link previews: what WhatsApp, Slack, X, LinkedIn and search engines show when someone shares a GenLink link.
 * Crawlers do not run JavaScript, so these tags are written into static HTML at build time (see vite.config.ts):
 * index.html gets the home preview, and each other page gets its own copy (organizers.html, help.html, ...),
 * which Firebase Hosting serves for that path (cleanUrls). The image is a screenshot of that page's hero.
 *
 * Only pages the public can see belong here. Challenges, Projects and Community stay out until they have real data.
 * Kept free of imports so vite.config.ts can load it.
 */

export const SITE_ORIGIN = 'https://genlink.africa';

export interface SharePreview {
  /** Route path, e.g. "/organizers". */
  path: string;
  /** Tab and preview title. */
  title: string;
  description: string;
  /** Image under public/og/, 1200x630. */
  image: string;
  /** What the image shows, for screen readers in apps that read it. */
  imageAlt: string;
  /** Whether search engines may index the page. */
  index: boolean;
}

export const SHARE_PREVIEWS: SharePreview[] = [
  {
    path: '/',
    title: 'GenLink: Real Problems, Practical Innovations',
    description: 'GenLink is where organizations post innovation challenges and builders team up, submit projects and win prizes.',
    image: '/og/home.jpg',
    imageAlt: 'GenLink home page: people at work in education, health, energy, farming, logistics, water and mobile money.',
    index: true,
  },
  {
    path: '/organizers',
    title: 'Host a challenge | GenLink',
    description: 'Post real challenges on GenLink, reach innovators and teams, and review the solutions they build.',
    image: '/og/organizers.jpg',
    imageAlt: 'GenLink for organizers: a challenge brief with its timeline, surrounded by illustrated scenes.',
    index: true,
  },
  {
    path: '/help',
    title: 'Help Center | GenLink',
    description: 'Answers to common questions about using GenLink: accounts, challenges, teams and projects.',
    image: '/og/help.jpg',
    imageAlt: 'GenLink Help Center: search and guides.',
    index: true,
  },
  {
    path: '/signin',
    title: 'Log in | GenLink',
    description: 'Log in to GenLink to pick up your teams, challenges and projects where you left off.',
    image: '/og/signin.jpg',
    imageAlt: 'GenLink log in page.',
    index: false,
  },
  {
    path: '/signup',
    title: 'Sign up | GenLink',
    description: 'Create a GenLink account to join challenges, or to run your own for your organization.',
    image: '/og/signup.jpg',
    imageAlt: 'GenLink sign up page: join challenges or run them.',
    index: false,
  },
  {
    path: '/forgot-password',
    title: 'Reset password | GenLink',
    description: 'Get a link to reset your GenLink password.',
    image: '/og/forgot-password.jpg',
    imageAlt: 'GenLink password reset page.',
    index: false,
  },
  {
    path: '/terms',
    title: 'Terms of Service | GenLink',
    description: 'The terms of service for using GenLink.',
    image: '/og/terms.jpg',
    imageAlt: 'GenLink Terms of Service.',
    index: true,
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | GenLink',
    description: 'How GenLink collects, uses and protects your personal information.',
    image: '/og/privacy.jpg',
    imageAlt: 'GenLink Privacy Policy.',
    index: true,
  },
  {
    path: '/cookies',
    title: 'Cookie Policy | GenLink',
    description: 'How GenLink uses cookies and similar storage, and how to manage your choices.',
    image: '/og/cookies.jpg',
    imageAlt: 'GenLink Cookie Policy.',
    index: true,
  },
];

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The head tags for one page's preview. `siteUrl` is the absolute origin the images and URLs should point at. */
export function shareTags(p: SharePreview, siteUrl: string): string {
  const origin = siteUrl.replace(/\/+$/, '');
  const url = `${origin}${p.path === '/' ? '/' : p.path}`;
  const image = `${origin}${p.image}`;
  const t = escape(p.title);
  const d = escape(p.description);
  const alt = escape(p.imageAlt);
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<meta name="robots" content="${p.index ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'}" />`,
    p.index ? `<link rel="canonical" href="${SITE_ORIGIN}${p.path === '/' ? '/' : p.path}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="GenLink" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:locale:alternate" content="fr_FR" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${alt}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${alt}" />`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
