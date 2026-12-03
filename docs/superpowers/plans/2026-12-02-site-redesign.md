# Public and Auth Pages Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the 22 public and auth routes in the Netlify design language, content included, without changing dashboards or behaviour.

**Architecture:** A `.site` CSS scope redefines theme variables for in-scope pages only, and a component kit in `src/components/site/` supplies every shared building block. Task 1 builds that foundation alone; Tasks 2-14 each own a disjoint set of page files and run in parallel (up to 10 at once); Tasks 15-17 integrate, translate and review the whole site.

**Tech Stack:** React 19, Vite 6, Tailwind 3, shadcn/ui, framer-motion, Geist Sans/Mono, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-02-site-redesign-design.md` (read it first; its "Design language", "Content", "Page designs" and "Craft standard" sections are binding).

## Global Constraints

- Do not edit: `src/components/ui/*`, `src/components/dashboard/**`, `src/components/partner-dashboard/**`, `src/components/admin-dashboard/**`, `src/components/teams/**`, `src/pages/{Dashboard,PartnerDashboard,AdminDashboard,TeamManagement}.tsx`, `src/services/**`, `src/contexts/**`, `src/App.tsx` routes, `functions/**`, rules files, and the `primary`/`accent`/`secondary`/`muted` entries of `tailwind.config.ts`.
- Do not change handlers, effects, data fetching, navigation targets or validation rules. Markup, classes, copy and presentational state only.
- Colour only through `site-*` tokens and the variable-based shadcn tokens (`background`, `foreground`, `card`, `border`, `input`, `ring`, `destructive`). No palette classes (`text-gray-500`, `bg-blue-50`, `bg-white`, `text-black` …), no `bg-accent`, `text-primary`, `text-muted-foreground`, `gradient-text*`, `transition-all`, `console.log`.
- Every user-facing string: `t('key', 'English fallback')`. Unchanged text keeps its key. Rewritten or new text uses a new key `common.site.<area>.<name>`; do not edit files under `src/lib/i18n/` (Task 16 owns them).
- Copy rules from the spec: headlines ≤ ~6 words, sentence case; one lede ≤ ~25 words; feature rows have exactly three list items; button labels two words where possible. Never use a Netlify sentence. No invented customers, quotes, people or numbers; every claim true of GenLink today.
- Parallel tasks do not run `git add`/`git commit`; the coordinator commits each task after review. Commit messages: short, what changed only, no trailers.
- Each task's own files must pass `node scripts/check-site.mjs <files>` and add no new errors in `npx tsc --noEmit -p tsconfig.app.json` for those files.
- Screenshots: `node $SHOTS <route> [route…]` writes `light`/`dark` × `390`/`768`/`1440` JPEGs for each route and prints the paths (script and output directory given by the coordinator; server is `http://localhost:5183`, live data on). Look at them. A page is not done until you have looked at it in both themes at 390 and 1440.

## Review Focus

- French strings run ~30% longer: a pill, tab or headline must wrap or shrink gracefully, never clip or overflow. (Tasks 2-14 check their longest label doubled in length; Task 16 screenshots `fr`.)
- Signed-in visitor on a public page: header shows notifications and profile menus, not "Log in"/"Sign up", with no overlap at 390px. (Task 1, Task 17 via emulator.)
- Empty and hostile data: zero records, a 120-character unbroken title, a missing image or avatar. Cards keep their shape, text truncates or wraps, empty state shows one sentence and one action. (Tasks 9-14.)
- 320px wide and 200% zoom: no horizontal scroll, no overlapping header items. (Tasks 2-14, Task 17.)
- Keyboard only with reduced motion on: skip link works, the mobile menu traps and restores focus, every control shows a ring, nothing slides. (Task 1, Task 17.)

---

### Task 1: Foundation — site theme, component kit, header, footer, checker

**Files:**
- Modify: `src/index.css` (add `.site` scope, type and gradient utilities, reduced-motion rule), `tailwind.config.ts` (add `site` colours and radii only), `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/LiveDataRoute.tsx`, `Makefile` (add `check-site`)
- Create: `src/components/site/{SitePage,Section,Heading,PillButton,SiteCard,Panel,MonoLabel,StatusTag,HairlineList,PillTabs,Field,AuthLayout,States,Reveal,SiteFAQ,index}.tsx|ts`, `scripts/check-site.mjs`, `docs/superpowers/plans/site-kit.md` (one page: every export with a usage line, the token table, the craft standard)

**Interfaces — Produces** (all exported from `@/components/site`):
- Tokens (Tailwind): `bg-site-canvas`, `text-site-ink`, `text-site-body`, `border-site-hairline`, `bg-site-sunken`, `bg-site-card`, `bg-site-accent`; radii `rounded-panel` (40px, 24px below `md`), `rounded-card` (24px), `rounded-field` (12px). Values from the spec's light and dark tables, defined as CSS variables under `.site` and `.dark .site`.
- CSS utilities: `site-h1`, `site-h2`, `site-h3`, `site-h4`, `site-lede`, `site-mono`, `site-link`, `site-focus`, `site-gradient-{sunrise|meadow|ocean|blossom|dusk}`, `site-grain`.
- `SitePage({ children, header = true, footer = true, className })` — root `div.site`, skip link to `#main`, `<Header/>`, `<main id="main">`, `<Footer/>`.
- `Section({ id, width = 'default' | 'narrow' | 'wide', className, children })` — 96px top padding, 1280px/768px/1440px max width, 24px gutters.
- `Heading({ level: 1 | 2 | 3 | 4, as?, className, children })`, `Lede`, `MonoLabel`.
- `PillButton({ variant = 'primary' | 'outline' | 'white' | 'ghost', size = 'md' | 'sm' | 'lg', asChild, loading, ...button })` and `pillButtonVariants`. 40px/36px/48px; `loading` keeps the label, adds a spinner, sets `aria-busy` and `disabled`.
- `SiteCard({ as, padded = true, interactive = false, className })`, `Panel({ gradient = 'plain' | 'sunrise' | 'meadow' | 'ocean' | 'blossom' | 'dusk', inset = true, className })`.
- `StatusTag({ tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' })`, `HairlineList({ items: ReactNode[] })`, `PillTabs({ tabs: { value: string; label: string }[], value, onChange, label })` (roving tabindex, `role="tablist"`).
- `Field({ id, label, error, hint, children })`, `SiteInput` (forwardRef `<input>`, 44px, 16px text), `PasswordInput` (show/hide toggle with accessible name).
- `AuthLayout({ title, subtitle, children, footer, showcase })` — spec's split layout; right panel hidden below `lg`; language and theme controls at the foot of the column.
- `EmptyState({ icon, title, description, action })`, `ErrorState({ title, description, onRetry })`, `CardSkeleton({ lines })`, `SkeletonGrid({ count, columns })`.
- `Reveal({ delay, children })` — once, y 12px → 0, 250ms ease-out; opacity-only under reduced motion.
- `SiteFAQ({ items: { q: string; a: ReactNode }[] })` — hairline rows on the existing Radix accordion.
- `Header` / `Footer` keep their export names and props. Header per spec (72px, text links, hairline on scroll, signed-in menus kept, sheet below `lg`, theme toggle). Footer per spec including the cropped gradient wordmark.
- `scripts/check-site.mjs [files…]` — with no args checks every in-scope file listed in the script; prints `file:line: rule` and exits 1 on any banned pattern from Global Constraints.

- [ ] **Step 1:** Write `scripts/check-site.mjs` and the `check-site` Make target. Run `node scripts/check-site.mjs`; expected: exits 1 listing today's violations (this is the failing test for the whole plan).
- [ ] **Step 2:** Add tokens and utilities to `src/index.css` and `tailwind.config.ts`.
- [ ] **Step 3:** Build the kit files and `index.ts`.
- [ ] **Step 4:** Rebuild `Header.tsx`, `Footer.tsx` and the coming-soon placeholder in `LiveDataRoute.tsx` on the kit.
- [ ] **Step 5:** Write `docs/superpowers/plans/site-kit.md`.
- [ ] **Step 6:** Verify: `node scripts/check-site.mjs src/components/site/* src/components/Header.tsx src/components/Footer.tsx src/components/LiveDataRoute.tsx` exits 0; `make typecheck` passes; screenshots of `/terms` (header and footer on an untouched page) in both themes at three widths look right; `/dashboard` redirect and a dashboard component render unchanged (no `.site` ancestor).
- [ ] **Step 7:** Commit: `Add site theme, component kit, header and footer`.

### Tasks 2-14: Pages (parallel, disjoint files)

Every task follows the same steps; only files and page-specific decisions differ.

- [ ] **Step 1:** Read the spec, `docs/superpowers/plans/site-kit.md`, the reference captures the coordinator names, and your files. Run `node scripts/check-site.mjs <your files>`; note the failures.
- [ ] **Step 2:** Rebuild the page(s) on the kit to the spec's page design and content rules. Wrap each page in `SitePage` (or `AuthLayout`).
- [ ] **Step 3:** `node scripts/check-site.mjs <your files>` exits 0; typecheck clean for your files.
- [ ] **Step 4:** Screenshot your routes, look at every image, fix what is off; repeat until it holds against the reference and the craft standard. Check the Review Focus lines that name your task.
- [ ] **Step 5:** Report: files changed, new `common.site.*` keys with English text, anything you could not verify, anything in the kit you needed and lacked (do not edit the kit; say so).

| Task | Routes | Files owned | Page-specific decisions |
|---|---|---|---|
| 2 Landing | `/` | `src/pages/Index.tsx`, `src/components/Hero.tsx`, `src/components/landing/*` (may delete or replace) | Spec landing order 1, 3, 4, 5, 7, 8, 9. Feature rows: "Join it", "Build it", "Ship it". Mocks inside panels are built from kit cards with illustrative challenge content clearly generic (no real names, no numbers presented as platform stats). Imports Task 3's exports for the flagged blocks. Do not export anything other tasks import. |
| 3 Landing live blocks | `/` with flag on | `src/components/{Partners,FeaturedChallenges,FeaturedProjects,RecentWinners,HackathonCard,LiveStats}.tsx` | Keep default/named exports and props. Partners becomes the logo row; the other three become one visual family for the "Happening now" block; hero stats become stat cards with mono captions in a new file `src/components/LiveStats.tsx` exporting `LiveStats()`, using the data source the current hero stats use. Render nothing when there are no records. |
| 4 Sign in | `/signin`, `/forgot-password`, `/admin/login` | `src/pages/{SignIn,ForgotPassword,AdminLogin}.tsx` | Headings "Welcome back.", "Reset your password.", "Admin sign in." Remove `console.log`. |
| 5 Sign up | `/signup` | `src/pages/SignUp.tsx` | One form. Role picker as two selectable cards. `?type=partner` preselect keeps working. Heading "Create your account." |
| 6 Verification | `/email-verification`, `/verify`, `/partner-pending` | `src/pages/{EmailVerification,VerifyAction,PartnerPending}.tsx` | `AuthLayout` column with status icon, the address, one primary action, resend with its existing cooldown logic untouched. |
| 7 Onboarding | `/onboarding` | `src/pages/Onboarding.tsx` | Mono "Step n of N" label and a thin progress bar; steps, fields and saving logic unchanged. |
| 8 Organizers and help | `/organizers`, `/help` | `src/pages/{Organizers,HelpCenter}.tsx` | Import only from `@/components/site` (not `landing/*`). Organizers follows the landing pattern with its own three rows. Help: search field, category cards, `SiteFAQ` rows. `SupportChat` is used as is. |
| 9 Legal and cookies | `/terms`, `/privacy`, `/cookies`, banner | `src/pages/{TermsOfService,PrivacyPolicy,CookiePolicy}.tsx`, `src/components/cookies/{CookieBanner,CookiePreferences}.tsx` | 65ch column, sticky contents list from the page's headings at `lg`+, `scroll-margin-top`. Legal wording unchanged. Banner: card at bottom-left, pill buttons, same three choices and same consent logic. |
| 10 Challenges list | `/challenges` | `src/pages/Challenges.tsx`, `src/components/challenges/PublicChallenges.tsx` | Spec browse pattern; filters become a pill row plus a sort menu. |
| 11 Challenge detail | `/challenge/:id` | `src/pages/ChallengeView.tsx` | Spec detail pattern; sticky action card at `lg`+. Largest file: restyle in place, do not restructure logic. |
| 12 Projects | `/projects`, `/p/:id` | `src/pages/{Projects,ProjectShowcase}.tsx` | Browse and detail patterns. |
| 13 Community | `/community` and tabs | `src/pages/Community.tsx`, `src/components/community/*` | `PillTabs` for People/Teams/Events (routes unchanged); cards and list items on the kit. |
| 14 Profiles, teams, events | `/u/:id`, `/t/:id`, `/e/:id` | `src/pages/{UserProfile,TeamDetails,EventDetails}.tsx` | Detail pattern; one family across the three. |

Each of Tasks 2-14 is committed by the coordinator after its review passes: `Rebuild <page group> in the site design`.

### Task 15: Integration

**Files:** whatever the reports from Tasks 2-14 name as kit gaps; unused files under `src/components/landing/`.

- [ ] **Step 1:** Apply kit gaps reported by page tasks (one place, one fix each).
- [ ] **Step 2:** Delete components no longer imported (`grep -r` each before deleting).
- [ ] **Step 3:** `node scripts/check-site.mjs` exits 0 for the whole list; `make check` passes.
- [ ] **Step 4:** Commit: `Remove unused landing components and close kit gaps`.

### Task 16: Translations

**Files:** Create `src/lib/i18n/resources/pages/site.ts`; modify `src/lib/i18n/resources/pages/index.ts` to merge it.

- [ ] **Step 1:** Extract every `t('common.site.…', '…')` call with its fallback (script, not by hand); fail on a key used with two different fallbacks.
- [ ] **Step 2:** Write `site.ts` with `en` (the fallbacks) and `fr` for every key, in the shape the other files in that folder use. `rw` and `sw` are left out so they fall back to English.
- [ ] **Step 3:** Verify: a script asserts the `en` and `fr` key sets equal the extracted set; screenshot `/`, `/signin`, `/signup`, `/organizers` with language `fr` at 390 and 1440 and fix overflow.
- [ ] **Step 4:** Commit: `Add English and French text for the redesigned pages`.

### Task 17: Whole-site review

- [ ] **Step 1:** Fresh reviewers, one per page group (up to 10 at once), each given the spec, the kit doc, the reference captures and fresh screenshots, not the builder's report. Each returns findings ranked, with file and line; the coordinator verifies each finding before fixing.
- [ ] **Step 2:** One consistency reviewer looks at all routes side by side at 1440 light: header, heading sizes, spacing, card radii, button styles must match across pages.
- [ ] **Step 3:** Review Focus checks not yet covered: 320px on every route; keyboard and reduced motion on `/`, `/signin`, `/challenges`; signed-in header and `/onboarding`, `/email-verification` against the Firebase emulators with a throwaway account (if the emulators cannot start, say so in the report rather than skip silently).
- [ ] **Step 4:** Dashboard guard: `git diff --stat main -- <the do-not-edit paths>` is empty.
- [ ] **Step 5:** `make check` passes. Commit fixes: `Fix review findings on redesigned pages`. Push the branch.
