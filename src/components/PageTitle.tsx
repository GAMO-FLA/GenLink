import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BRAND = 'GenLink';

// First matching prefix wins, so list longer paths before shorter ones.
const TITLES: Array<[string, string]> = [
  ['/admin/login', 'Admin Sign In'],
  ['/admin/dashboard', 'Admin Dashboard'],
  ['/partner/dashboard', 'Partner Dashboard'],
  ['/partner-pending', 'Application Pending'],
  ['/dashboard', 'Dashboard'],
  ['/onboarding', 'Welcome'],
  ['/signin', 'Sign In'],
  ['/signup', 'Sign Up'],
  ['/forgot-password', 'Reset Password'],
  ['/email-verification', 'Verify Email'],
  ['/verify', 'Verify'],
  ['/challenges', 'Challenges'],
  ['/challenge/', 'Challenge'],
  ['/projects', 'Projects'],
  ['/project/', 'Project'],
  ['/p/', 'Project'],
  ['/community', 'Community'],
  ['/u/', 'Profile'],
  ['/t/', 'Team'],
  ['/e/', 'Event'],
  ['/organizers', 'Organizers'],
  ['/help', 'Help Center'],
  ['/terms', 'Terms of Service'],
  ['/privacy', 'Privacy Policy'],
  ['/cookies', 'Cookie Policy'],
];

export function titleForPath(pathname: string): string {
  const match = TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
  return match ? `${match[1]} | ${BRAND}` : BRAND;
}

const ORIGIN = 'https://genlink.africa';
const DEFAULT_DESCRIPTION =
  'GenLink connects innovators with organizations that have real challenges to solve: join challenges, form teams, build and ship solutions.';

// Only these routes are indexable today; every other route is noindex.
const INDEXABLE: Record<string, string> = {
  '/': DEFAULT_DESCRIPTION,
  '/organizers':
    'Post real challenges on GenLink, reach innovators and teams, and review the solutions they build.',
  '/help': 'Answers to common questions about using GenLink: accounts, challenges, teams and projects.',
  '/terms': 'The terms of service for using GenLink.',
  '/privacy': 'How GenLink collects, uses and protects your personal information.',
  '/cookies': 'How GenLink uses cookies and similar storage, and how to manage your choices.',
};

export function metaForPath(pathname: string): { description: string; canonical: string | null; robots: string } {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const description = INDEXABLE[clean];
  if (description) {
    return { description, canonical: `${ORIGIN}${clean === '/' ? '/' : clean}`, robots: 'index, follow, max-image-preview:large' };
  }
  return { description: DEFAULT_DESCRIPTION, canonical: null, robots: 'noindex, nofollow' };
}

function setMeta(name: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Keeps the tab title and head meta (description, canonical, robots) in step with the current route ("Organizers | GenLink", home is "GenLink"). */
export function PageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = titleForPath(pathname);
    const meta = metaForPath(pathname);
    setMeta('description', meta.description);
    setMeta('robots', meta.robots);
    setCanonical(meta.canonical);
  }, [pathname]);

  return null;
}
