# Public and auth pages: redesign in the Netlify design language

Date: 2026-12-02

## Intent

Make every page a visitor sees before reaching a dashboard look and feel like a top-tier modern
site. The owner chose netlify.com as the reference and asked for it to be followed closely. The
bar is "impressive", judged by eye in the browser.

## Goals

- Public and auth pages share one design language taken from netlify.com (measured values below).
- Every page works in light and dark, at 390px, 768px and 1440px, by keyboard, and with reduced motion.
- Loading, empty and error states exist and match the final layout.

## Non-goals

- Participant, partner and admin dashboards (everything under `/dashboard`, `/partner/dashboard`,
  `/admin/dashboard`, and `/project/:id`). They must look exactly as they do today.
- New features. No social sign-in, no new data, no new routes.
- Changes to auth logic, routing, Firestore access, security rules or Cloud Functions.

## Anti-goals

- Copying Netlify's assets: its logo, illustrations, photos, copy, customer names or its licensed
  typeface. We follow the design language, with GenLink's own name, logo, words and original art.
- Invented proof. No fake customer logos, testimonials, people or numbers. Proof sections use only
  real data and stay behind the existing `SHOW_LIVE_DATA` flag.
- Misdescribing the product. Copy is rewritten (see Content), but every claim must be true of
  what GenLink does today.

## Pages in scope (22 routes)

- Landing: `/`
- Auth: `/signin`, `/signup`, `/forgot-password`, `/email-verification`, `/verify`, `/admin/login`,
  `/partner-pending`, `/onboarding`
- Info: `/organizers`, `/help`, `/terms`, `/privacy`, `/cookies`
- Browse: `/challenges`, `/projects`, `/community` (and its three tab routes)
- Detail: `/challenge/:id`, `/p/:id`, `/u/:id`, `/t/:id`, `/e/:id`
- Shared: header, footer, cookie banner and preferences, coming-soon placeholder, auth loading screen

## Constraints

- Stack stays: React 19, Vite, Tailwind, shadcn/ui, framer-motion, Geist Sans and Mono.
- `src/components/ui/*` and the global theme tokens are shared with the dashboards, so they are
  not edited in ways that change dashboard appearance.
- All user-facing strings keep going through `t('key', 'fallback')`.
- `make check` (lint, typecheck, build) must pass.

## Approaches

1. Global re-theme: edit the shared tokens and `ui/button`. Fast, but every dashboard changes
   without review. Rejected: dashboards are out of scope.
2. **Scoped site theme plus a site component kit (chosen).** A `.site` class on the root of each
   in-scope page redefines the CSS variables (the same mechanism `.section-inverse` already uses),
   and a small kit in `src/components/site/` supplies the Netlify-style building blocks. Dashboards
   never get the class, so they cannot change.
3. Page-by-page restyle with utility classes only. Rejected: with ten people working at once the
   pages would drift apart, which is the problem being fixed.

The owner left the how to the builder; option 2 is the builder's call.

## Design language (measured from netlify.com on 2026-12-02)

Light theme:

| Token | Value |
|---|---|
| Canvas | `#F7F6F4` |
| Ink (headings, primary text) | `#131619` |
| Body text | `#56534C` |
| Hairline | `#E7E5E0` |
| Sunken surface | `#F0EEEA` |
| Card | `#FFFFFF`, 1px hairline, shadow `0 10px 20px -5px rgba(19,22,25,.06)` |
| Accent | `#01D4E5` with ink text on it |

- Type (Geist Sans stands in for Netlify's typeface): headings weight 600, line-height 1,
  letter-spacing -0.04em. H1 80px desktop / 44px mobile. H2 60px / 36px. H3 32px / 24px. Small
  heading 26px, -0.02em. Body 16/24, lede 18/28, in body-text colour.
- Micro-labels: Geist Mono, 11-12px, uppercase, letter-spacing 0.12em (stat captions, footer
  column titles, legal row, status tags).
- Buttons: always pills. 40px tall, 15px weight 500, padding 10px 18px. Primary is accent fill
  with ink text. Secondary is transparent with a 1px ink border. On dark or coloured panels, a
  white pill. No arrows-in-every-button; an arrow only where it means "go somewhere".
- Radii: page-level panels 40px (24px mobile), cards 24px, inner cards and inputs 12px, pills full.
- Rhythm: sections are 96px top padding on one continuous canvas. No alternating colour bands.
  Content width 1280px, 24px gutters. The big feature container is a white 40px-radius card.
- Colour comes from framed gradient panels (warm peach to pink, yellow to green, teal to blue to
  violet), each with a white product-UI card inset in it, and from the hero and footer art.
- Header: 72px, canvas colour, plain 15px text links with a 12px-radius hover background, "Log in"
  as text and "Sign up" as the accent pill. A hairline bottom border appears once scrolled. Skip link.
- Footer: mono-labelled link columns, hairline, mono legal row, then a giant gradient wordmark
  "GenLink" cropped by the bottom edge.

Dark theme (Netlify's marketing site has none, so this is derived): canvas `#131619`, card
`#1C2024`, sunken `#0E1012`, hairline `#2A2F35`, ink `#F7F6F4`, body `#A8A49B`, same accent.
Elevation by lighter surface, not shadow. Gradient panels keep their colour at reduced brightness.

## Content

The owner asked for the content and the items on each page to be adjusted to match the reference,
not only the styling. So headings, ledes, section order, the number of items in a section and
button labels are rewritten to fit Netlify's shape and voice:

- Headlines are short, plain and confident, sentence case, at most about six words on two lines.
- One lede sentence of at most about 25 words under a headline. No stacked subtitles.
- Feature rows are named with two-word verb phrases (Netlify: "Make it", "Share it", "Run it"),
  each with one paragraph and exactly three short hairline list items.
- Sections that had five to eight equal cards are cut to the three or four that matter, or folded
  into a feature row. Fewer, larger things.
- Button labels are two words where possible.
- Words are GenLink's own. No sentence is taken from Netlify. Existing translation keys are reused
  only where the text is unchanged. Rewritten text gets a new key under a new `site` namespace in
  `src/lib/i18n/resources/pages/site.ts`, because an existing key would keep showing its old
  translation. One person owns that file; page builders send their strings to it through
  `t('common.site.…', 'English fallback')` and list the keys they added.
- Languages: English and French are written for every new key. Kinyarwanda and Swahili fall back
  to English for rewritten text until a fluent speaker supplies them (builder's call, flagged).

## Page designs

Landing, in Netlify's order:

1. Hero: an inset panel (24px from the page edges, 40px radius) with a soft pastel gradient.
   Headline, lede and two pills left-aligned; on the right an original collage of grainy gradient
   tiles built in CSS/SVG around GenLink's own mark. The current full-bleed hexagon grid is retired.
2. Logo row: partners, only when `SHOW_LIVE_DATA` is on.
3. One large white container: centred H2 and a pill, then three alternating rows (join a
   challenge, build with a team, submit and win). Each row is a framed gradient panel holding a
   mock built from the real card components, beside an H3, a paragraph and a hairline list.
4. A large grey statement line (GenLink's own positioning sentence, not a customer quote).
5. "Who it's for": centred H2, pill tabs, wide dark story cards (participants, organizers, teams).
6. Stat cards with mono captions, only when live data is on.
7. Two side-by-side cards with outlined pills: for builders, for organizations.
8. Closing call to action: centred H2 over a white card.
9. FAQ stays, restyled as hairline rows.

Auth pages share one layout: a centred column on the left (logo, large heading ending in a full
stop, one line of grey text, fields, pill button, footer links) and on the right an inset 40px
panel on the sunken surface holding one showcase card. The panel is hidden below 1024px.
Fields are 44px, 12px radius, 16px text, with a label above, error text below, and a show/hide
toggle on passwords. Sign-up and onboarding show "Step n of N". Verification and pending screens
are the same column with a status icon, the address in question, and one clear next action.

Info pages: `/organizers` follows the landing pattern. Legal pages are a 65-character column with
a sticky contents list on desktop. Help is a search field, category cards and hairline rows.

Browse pages: a left-aligned H1 with a count, a pill filter row, a grid of 24px-radius cards, and
skeletons, empty and error states that match the grid.

Detail pages: a framed header panel (title, mono status tag, key facts, one primary pill), then
content in white cards with a sticky side card for actions on desktop.

## Craft standard (every page is checked against this)

- Only theme tokens for colour; no hard-coded palette classes.
- Headings `text-balance`, paragraphs `text-pretty`; `tabular-nums` on numbers, dates, prizes.
- Text contrast at least 4.5:1, large text and UI boundaries 3:1, in both themes.
- Visible `:focus-visible` ring on every interactive element; hit areas at least 44px on touch.
- Every input has a label, correct `type`, `autocomplete` and `inputmode`; errors appear beside
  the field with text, are announced, and the first one gets focus on submit. Submit is disabled
  only while a request is in flight, and then keeps its label beside a spinner.
- Motion under 300ms, ease-out, transform and opacity only, reveal once. With reduced motion,
  movement is replaced by a short fade. Nothing loops.
- Icon-only buttons have an accessible name; decorative icons are hidden from assistive tech.
- No layout shift on load; no horizontal scroll at 320px.
- No leftover `console.log`.

## Builder's calls (not decided by the owner; flag if wrong)

- Accent is Netlify's cyan rather than GenLink's current blue. The logo file is unchanged.
- The hexagon hero is replaced by the framed panel and collage.
- Alternating section colour bands are removed on in-scope pages.
- Section headings drop the two-tone gradient text for solid ink.
- Dark mode is kept, using the derived palette above.
- The header's icons beside nav links are removed; language and theme switches move to the footer
  only, as they are today there.

## Settled after a builder's read-through (builder's calls unless marked)

- Landing sections today versus the new order: `PlatformFeatures` and `HowItWorks` become the
  three feature rows. `AudienceSplit` and `ChallengeThemes` become the "Who it's for" tabs and
  story cards. `WhyGenLink` becomes the statement line and the two side-by-side cards.
  `OrganizersTeaser` becomes the organizations card. `FeaturedChallenges`, `FeaturedProjects` and
  `RecentWinners` stay as one "Happening now" block after the feature container, restyled, and
  still only when live data is on. New copy is allowed (owner's instruction, see Content).
- Sign-up stays a single form. "Step n of N" applies to onboarding only, which already has steps.
- Header when signed in: the notifications and profile menus stay, restyled, in place of "Log in"
  and "Sign up". Below 1024px the links move into a full-height sheet. A small theme toggle stays
  at the right of the header. Auth pages carry language and theme controls at the foot of the
  column, since they have no site footer.
- Cyan is a fill colour only, always with ink text on it. Links, focus rings, active tabs and
  outlines are ink (canvas-coloured in dark). The filled pill on the light canvas keeps Netlify's
  look even though its edge is under 3:1; its label carries the contrast.
- Terms and Privacy keep their existing hard-coded English text. They get layout only.
- Tailwind's `primary`, `accent`, `secondary` and `muted` are fixed hex values shared with the
  dashboards and are left alone. The `.site` scope redefines the variable-based tokens
  (`--background`, `--foreground`, `--card`, `--border`, `--input`, `--ring`) and adds new
  `site-*` colours (canvas, ink, body, hairline, sunken, accent). In-scope pages use only those.
- Review is done on a local server with `VITE_SHOW_LIVE_DATA=true`, signed out, against the
  records already in the project. Screens that need a signed-in account (onboarding, email
  verification, signed-in header) are checked against the Firebase emulators with a throwaway
  account. Partner logos and stats appear only if real records exist; nothing is seeded into the
  live project.

## How the work is organised

1. Foundation, by one person: the `.site` theme, the site kit (header, footer, section, heading,
   pill button, card, framed panel, mono label, auth layout, field, state blocks), and a written
   copy of the craft standard for everyone to follow. Verified in the browser before anything else.
2. Pages, up to ten people at once, each owning a group of files nobody else touches.
3. Review of every group by someone who did not build it, against the craft standard and by
   screenshot in both themes and three widths. Then a whole-site pass for consistency.

## Left to the builder

Exact gradient stops, the collage composition, mock contents in the feature panels, component
names and props, which existing components are restyled in place versus wrapped, animation
details within the motion rules, and the grouping of pages into work packages.
