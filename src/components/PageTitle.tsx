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
];

export function titleForPath(pathname: string): string {
  const match = TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
  return match ? `${match[1]} | ${BRAND}` : BRAND;
}

/** Keeps the browser tab title in step with the current route ("Organizers | GenLink", home is "GenLink"). */
export function PageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = titleForPath(pathname);
  }, [pathname]);

  return null;
}
