#!/usr/bin/env node
// Checks the redesigned public and auth pages against the site craft rules.
// Usage: node scripts/check-site.mjs [files...]   (no args = every in-scope file)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const components = ['Header', 'Footer', 'Hero', 'LiveDataRoute', 'Partners', 'FeaturedChallenges', 'FeaturedProjects', 'RecentWinners', 'HackathonCard', 'LiveStats'];
const pages = ['Index', 'SignIn', 'SignUp', 'ForgotPassword', 'EmailVerification', 'VerifyAction', 'AdminLogin', 'PartnerPending', 'Onboarding', 'Organizers', 'HelpCenter', 'TermsOfService', 'PrivacyPolicy', 'CookiePolicy', 'Challenges', 'ChallengeView', 'Projects', 'ProjectShowcase', 'Community', 'UserProfile', 'TeamDetails', 'EventDetails'];

const SCOPE = [
  'src/components/site',
  'src/components/landing',
  'src/components/community',
  'src/components/cookies',
  'src/components/challenges/PublicChallenges.tsx',
  ...components.map((n) => `src/components/${n}.tsx`),
  ...pages.map((n) => `src/pages/${n}.tsx`),
];

const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const UTIL = 'bg|text|border|ring|from|via|to|fill|stroke|divide|outline|decoration|placeholder|shadow';
const RULES = [
  ['palette colour class', new RegExp(`(?<![\\w-])(?:${UTIL})-(?:${PALETTE})-\\d{2,3}(?![\\w])`)],
  ['black/white colour class', new RegExp(`(?<![\\w-])(?:${UTIL})-(?:white|black)(?![\\w-])`)],
  ['fixed-hex theme colour', /(?<![\w-])(?:bg|text|border|ring|from|to|via)-(?:primary|accent|secondary|muted)(?:-foreground|-\d{2,3})?(?![\w-])/],
  ['gradient text', /gradient-text/],
  ['transition-all', /transition-all/],
  ['console.log', /console\.log\(/],
];

const expand = (p) => {
  if (!existsSync(p)) return [];
  if (statSync(p).isDirectory()) return readdirSync(p).flatMap((f) => expand(join(p, f)));
  return /\.(tsx|ts)$/.test(p) ? [p] : [];
};

const files = (process.argv.length > 2 ? process.argv.slice(2) : SCOPE).flatMap(expand);
let count = 0;
for (const file of files) {
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (line.includes('check-site-ignore')) return;
    for (const [name, re] of RULES) {
      if (re.test(line)) {
        count += 1;
        console.log(`${file}:${i + 1}: ${name}`);
      }
    }
  });
}
console.log(count ? `\n${count} problem(s) in ${files.length} file(s)` : `OK: ${files.length} file(s) clean`);
process.exit(count ? 1 : 0);
