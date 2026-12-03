# Site kit

Building blocks for the public and auth pages. Import everything from `@/components/site`.
Source: `src/components/site/`, tokens in `src/index.css` ("Site theme") and `tailwind.config.ts`.

## Page shells

```tsx
<SitePage>…</SitePage>                       // public page: theme, skip link, Header, <main id="main">, Footer
<SitePage footer={false}>…</SitePage>
<AuthLayout title="Welcome back." subtitle="…" eyebrow="Step 2 of 7" footer={…} wide showcase={…}>…</AuthLayout>
```

`SitePage` already renders `Header` and `Footer` and offsets the fixed 72px header. Remove the
page's own `<Header />`, `<Footer />`, `min-h-screen` wrapper and top padding hacks.
A page that returns early (loading, not found) must wrap those returns in `SitePage` too.

## Tokens (Tailwind classes)

| Use | Class | Light | Dark |
|---|---|---|---|
| Page background | `bg-site-canvas` | `#F7F6F4` | `#131619` |
| Headings, primary text | `text-site-ink` | `#131619` | `#F7F6F4` |
| Body and secondary text | `text-site-body` | `#56534C` | `#A8A49B` |
| Borders, dividers | `border-site-hairline` | `#E7E5E0` | `#2A2F35` |
| Recessed surface | `bg-site-sunken` | `#F0EEEA` | `#0E1012` |
| Card surface | `bg-site-card` | `#FFFFFF` | `#1C2024` |
| Accent fill (text on it: `text-site-on-accent`) | `bg-site-accent` | `#01D4E5` | same |
| Status | `text-site-success` `-warning` `-danger` (tints: `bg-site-success/10`) | | |

Radii: `rounded-panel` (40px, 24px on phones), `rounded-card` (24px), `rounded-field` (12px),
`rounded-full` for pills. Shadows: `shadow-site`, `shadow-site-lg` (both vanish in dark; elevation
there comes from the lighter card colour). Opacity works: `bg-site-ink/[0.06]`, `border-site-ink/20`.

Cyan is a fill only. Never cyan text, borders, links or focus rings on the canvas.
Text placed directly on a coloured gradient panel does not flip with the theme: use `text-[#131619]`
on light gradients (`blossom`, `sunrise`, `meadow`) and `text-[#fff]` on `ocean`/`dusk`.

## Type

`site-h1` (80→44px), `site-h2` (60→36px), `site-h3` (32→24px), `site-h4` (26→20px): weight 600,
tight tracking, line-height ~1, balanced. Use `<Heading level={2}>` or the class. One `h1` per page;
`as` changes the tag without changing the look. `site-lede` (18/28 body colour) or `<Lede>`.
`site-mono` or `<MonoLabel>`: 12px uppercase monospace for captions, counters, column titles.
Body copy: `text-site-body`, 16/24 (`leading-6`) or 16/28 for long prose, `text-pretty`,
max `max-w-[65ch]`. Numbers, dates, money: `tabular-nums`. `site-link` for inline links.

## Components

```tsx
<Section id="…" width="default|narrow|wide" flush>…</Section>   // 96px top rhythm, 1280/768/1440 max, gutters
<PillButton variant="primary|outline|white|ghost|subtle" size="sm|md|lg" loading={busy}>Save changes</PillButton>
<PillButton asChild><Link to="/signup">Sign up</Link></PillButton>   // links that look like buttons
<SiteCard as="article" padded interactive>…</SiteCard>               // interactive only when the whole card is a link
<Panel gradient="plain|sunrise|meadow|ocean|blossom|dusk" className="p-6 md:p-10">…</Panel>
<StatusTag tone="neutral|accent|success|warning|danger">Open</StatusTag>
<HairlineList items={[…three short items…]} />
<PillTabs label="Audience" tabs={[{ value, label }]} value={v} onChange={setV} />
<Field id="email" label="Email" error={err} hint="…" aside={<Link …/>}>
  <SiteInput id="email" type="email" autoComplete="email" aria-invalid={!!err} aria-describedby={fieldDescribedBy('email', { error: err })} />
</Field>
<PasswordInput id="password" autoComplete="current-password" />
<SiteTextarea id="bio" />            // siteInputClass is exported for <select> and third-party inputs
<EmptyState icon={<Search />} title="No challenges match" description="…" action={<PillButton variant="outline">Clear filters</PillButton>} />
<ErrorState onRetry={refetch} />
<SkeletonGrid count={6} columns={3} media />   <CardSkeleton lines={3} />   <Shimmer className="h-6 w-40" />
<Reveal delay={0.05}>…</Reveal>                // scroll reveal, once; use sparingly, never on every element
<SiteFAQ items={[{ q, a }]} />
<SiteLogo />  <SiteThemeToggle />  <SiteLanguageMenu />
<SiteSelect label="Sort by" compact value={v} onChange={…} onValueChange={setV}>…options…</SiteSelect>   // native select; `compact` in filter rows, plain inside a Field
<SearchInput label="Search projects" placeholder="…" value={q} onChange={setQ} />   // browse-page search with its own clear button
<ClearFilters onClick={reset}>Clear filters</ClearFilters>   <LoadMore loading={busy} onClick={more}>Load more</LoadMore>
<BackLink to="/projects">All projects</BackLink>             // above a detail page's header panel, never inside it
<dl><Fact label="Prize">$5,000</Fact></dl>                    // 18px key fact; size="sm" for the facts row at the foot of a card
<Avatar name="Ada Obi" photo={url} size="xs|sm|lg" />         // round, initials fallback, decorative
coverFor(id)                                                  // { className, ink }: gradient stand-in cover, stable per id
```

`PillButton` defaults to `type="button"`; pass `type="submit"` in forms. `loading` keeps the label,
adds a spinner and blocks presses. Do not disable a submit button because the form is incomplete.

Radix menus, dialogs and sheets render outside the page root. `SitePage`/`AuthLayout` put the theme
on `<body>` too, so `site-*` classes work inside them; give their content explicit
`bg-site-card text-site-ink border-site-hairline` classes.

## Patterns

- Page head for browse pages: `<Section>` with `<Heading level={1}>` left-aligned, a `MonoLabel`
  count beside or under it, then a `PillTabs`/filter row, then a grid with `gap-6`.
- Feature row: two columns at `lg`; one side a gradient `Panel` holding a white card mock, the
  other an `h3`, one paragraph, a `HairlineList` of exactly three items. Alternate sides.
- Detail page head: `<Section flush className="pt-4 md:pt-6">`, a `BackLink`, then `Panel gradient="plain"`
  (optional colour band `h-24 md:h-32` on top, body `p-6 md:p-10`) with `StatusTag`s, `Heading level={1}`
  at a reduced size (`mt-4 max-w-4xl !text-[clamp(2rem,1.4rem+2.6vw,3.25rem)]`), one 18/28 line under it
  (`mt-3`), key facts as a `<dl className="mt-8 … border-t pt-6">` of `Fact`s. Below, `mt-6 md:mt-8`:
  `lg:grid-cols-[minmax(0,1fr)_360px] gap-6 lg:gap-8`, cards with `site-h4` headings, side card `!p-6`
  in `lg:sticky lg:top-24`. Not found: `<Section width="narrow">`, an sr-only `h1`, `EmptyState` with a back button.
- Words: "Log in" / "Sign up" (never "Sign in", "Create account"); "challenge" for the unit of work;
  "participants" for the people who enter, "organizations" for those who host; "Help Center" is a name.
- Long text from data: `break-words` plus `line-clamp-2`/`truncate` with `min-w-0` on flex children.
- Images from data: fixed `aspect-*` box, `object-cover`, `bg-site-sunken` behind, sensible `alt`.

## Craft standard (checked on every page)

1. Colour only through the tokens above and shadcn's variable tokens (`background`, `foreground`,
   `card`, `border`, `input`, `ring`, `destructive`). `node scripts/check-site.mjs <files>` must pass.
   A line that truly needs an exception carries a `check-site-ignore` comment saying why.
2. Headings balanced, paragraphs pretty, numbers tabular. Sentence case everywhere.
3. Contrast: text ≥ 4.5:1, large text and UI boundaries ≥ 3:1, both themes. `text-site-body` on
   `bg-site-sunken` passes; `text-site-body/60` is for placeholders only.
4. Every interactive element is a real `<a>`/`<button>`/input, reachable by keyboard, with the
   default focus outline left intact (never `outline-none` without a replacement), and at least
   40px tall (44px for form fields).
5. Inputs: a `Field` label, correct `type`, `autoComplete`, `inputMode`; errors beside the field;
   on submit focus the first invalid field. Buttons stay enabled until a request is in flight.
6. Motion: under 300ms, ease-out, transform/opacity only, once. No infinite animations, no
   hover scale on cards beyond the `interactive` lift, no `transition-all`.
7. Icon-only buttons have `aria-label`; decorative icons have `aria-hidden="true"`.
8. Loading states mirror the final layout (same grid, same card outline). Empty states: one
   sentence, one action. Errors: `ErrorState` with retry where a retry exists.
9. No horizontal scroll at 320px. No layout shift when data arrives.
10. No `console.log`. Strings through `t('key', 'English')`; rewritten text uses a new
    `common.site.<area>.<name>` key.

## Copy rules

Headlines: sentence case, about six words at most. One lede sentence of about 25 words at most.
Feature rows: two-word verb names, one paragraph, three list items. Buttons: two words where
possible. Plain words; no "seamless", "cutting-edge", "unlock", "empower", "revolutionize".
GenLink's own words only. No invented customers, quotes, people or statistics. Illustrative
content inside mock cards must read as an example (generic titles), never as a platform claim.

## Mobile rule: picture first, text below

On phones, every section that pairs a picture, mock or art panel with text shows the picture first and the text below it. Do it with CSS order, not by moving the markup: keep the text first in the DOM (reading and tab order), and give the picture `order-first` plus `lg:order-none` (or keep its existing `lg:order-*`) so desktop is unchanged. Sections with no picture on phones (the auth showcase) are exempt.

## Illustrations: African sectors

Illustrations show people at work in sectors that matter across Africa (farming, education, health, water, energy, mobile money; next candidates: logistics, trade, climate, creative industries). They are original SVG scenes drawn in code in `src/components/landing/SectorArt.tsx`, not icon-library icons.

Art direction, so new scenes match the set:
- Flat shapes, no outlines, faceless figures, one subject per scene, drawn on a 200x200 canvas anchored to the bottom and cropped to the tile (keep the subject within x 30-170).
- Deep, varied skin tones (`SKIN`), natural hair, headwraps, hats and work clothes that fit the job; bright collage palette for clothing and props.
- Fixed art colours that do not follow the theme; the tile's gradient shows behind the scene. Decorative: `aria-hidden`.
- Show the work itself (hoe in the field, laptop, stethoscope and clipboard, solar panel, jerrycan at the tap, phone with a paid tick), not a generic person.

### Where the illustrations go
The scenes are the brand's picture language, so use them wherever a page needs a picture. Do not draw new abstract lines, nodes or blobs. The kit (`src/components/site/SceneArt.tsx`, scenes in `SectorArt.tsx`):
- `SceneTile`: one scene in a rounded gradient tile, any size, tilted with a class.
- `CoverScene`: scene card on the right of a 16:9 stand-in cover for an item without an image. It picks the scene from the item's categories and title (`sceneFor`), else from its id, so an item always gets the same picture.
- `SceneCluster`: two or three overlapping tiles beside a page header (picture first on phones).
- `CornerScenes`: four tiles bleeding in from the lower corners of a centred call-to-action panel (hidden on phones).
- `EmptyState` shows a scene by default; `AuthShowcase` shows the builder scene; the audience panel on the home page uses the wide scenes (`BuilderScene`, `PodiumScene`, `TeamScene`).
