This is the Vida Latina website (a Latin dance studio and bar in Awaza, Osaka), built with EmDash: a CMS on Astro with a full admin UI.

## Commands

```bash
bun dev              # Start the Astro dev server
npx emdash types      # Regenerate TypeScript types from a running site
bun run test          # Run component tests once, headless, in Chromium
bun run test:watch    # Open the Vitest browser UI and re-run tests on save
```

Interactive pieces are React components built with ui-sdk (`@ui-sdk/react`); follow the `ui-sdk` skill and read `node_modules/@ui-sdk/react/docs/llms.txt` before using it. Component tests are `src/**/*.test.tsx` and run in a real browser through Vitest browser mode, apart from the Astro dev server. `src/test/setup.ts` loads `src/styles/global.css`, so a component renders with the site's look (light mode, as a browser without a dark preference sees it).

shadcn/ui is set up (`components.json`, Base UI primitives, Tailwind v4). Add components with `bunx --bun shadcn@latest add <name>`; they land in `src/components/ui/` and import through the `@/` alias for `src/`. Tailwind and the shadcn theme variables live in `src/styles/global.css`. Tailwind only scans the files named by the `@source` lines there (`source(none)`); add one before using Tailwind classes in a new folder.

The admin UI is at `http://localhost:4321/_emdash/admin`.

## The site

The project started from EmDash's marketing template. Its layout, blocks, styles, `pages` list and menus have been removed; nothing of it is left to maintain.

- Routes: `src/pages/*.astro` (Japanese at `/`) and `src/pages/en/*.astro` (English). Each is a thin file that renders a view from `src/site/` with a `lang` prop. Pages: home, schedule, lessons, events, events/[slug], venue-hire, about, access, first-time, 404.
- Layout: `src/layouts/Site.astro` (header, footer, phone booking bar, EmDash head and body wiring). The header and footer follow the mockup: a burgundy band with the wordmark, "EST. 2002", a language button that opens the same page in the other language, and a row of pill links (`siteMenu` in `src/components/vl/shell/strings.ts`, the mockup's seven pages, the current one in gold) that wraps onto rows on a phone. `/schedule` and `/first-time` have no pill: the footer lists them after the seven, and the home page links to both.
- Components: React, in `src/components/vl/{shell,home,schedule,events,pricing,content,contact}/` (`home/styles.ts` holds the mockup's card, button, tag and badge classes; Tailwind scans it through its own `@source` line), with `common.tsx` for the shared date, price and style pieces. Each takes `lang` and gets its data through props. Tests and screenshots sit next to them.
- Content starts as typed modules in `src/data/` (site facts, weekly schedule, prices, FAQ, page copy in `copy.ts`, page-level texts in `view-texts.ts`, photos). Types are in `src/data/types.ts`; date and path helpers in `src/lib/format.ts`.
- Editors change content in the EmDash admin, and the site overlays it on those modules. `src/content/registry.ts` walks the data modules and turns them into forms: each page (`home`, `lessons`, …, plus `site` for shared texts) is one collection `page_<name>` with one entry per language, whose fields are that page's texts and lists. An array of plain texts or of flat rows without an `id` becomes a list field (rows editors add, remove and reorder); prices, and items other code picks by `id`, stay single. `src/content/sync.ts` reads those tables, plus `prices`, `details`, `photos`, `faq`, `calendar_changes` and `regular_nights`, and writes the saved values into the same objects; `src/middleware.ts` runs that before each page. So pages keep importing `copy`, `site`, `tiers` and the rest, and a value with nothing saved shows the wording in code.
- News posts are the `news` collection (rich text), read with `loadNews()` in `src/lib/news.ts` and rendered by `src/site/News.astro` and `NewsPost.astro`; `.vl-prose` in `global.css` styles the rich text.
- A route that can answer 404 decides it in the page file (`src/pages/**/[slug].astro`), before rendering: a status set inside a view after an `await` comes too late, because the page is already streaming.
- `sync.ts` reads the `ec_*` content tables with plain SQL, not `getEmDashCollection()`: hydrating hundreds of entries per request exceeds the Cloudflare free plan's CPU allowance. A content table row holds the published values; drafts are in `revisions`.
- Labels inside components (`src/components/vl/*/strings.ts`: button names, form labels, error messages) are not editable in the admin. They change in the code. If the studio needs to change one, move it into `src/data/` so it becomes a field of its page's form.
- Edit mode on the public pages: `Site.astro` gives a signed-in editor the list of texts on the page and a script marks matching elements with `data-emdash-ref`, which EmDash's toolbar turns into click-to-edit: a text is typed over in place, in the language of the page it is on. Only a `string` or `text` field can be typed over; a click on anything else (a row of a list, a time, an amount) opens the entry in the dashboard, at the top of its form. In edit mode the middleware also shows unpublished drafts, then restores the published content, because the content objects are shared by all requests.
- Events, news and the pages' forms have one entry per language, the way EmDash is built (Japanese is the default locale; English is added from the entry's Translations panel). That keeps every text a plain field, which is what typing over it on the page needs. The lists (`prices`, `faq`, `photos`, `regular_nights`, `calendar_changes`, `details`) are one entry that holds both languages, so nothing is entered twice: a text is two fields (`name_ja`, `name_en`), all fields are `translatable: false`, and an empty language shows the other one. EmDash still offers the Translations panel on those entries; a translation made there is only a copy, and `sync.ts` reads the Japanese row. A list inside a page (steps, bullets) is a `translatable: false` field too: each row keeps its texts as `<column>_ja` and `<column>_en`, and EmDash copies the list to the page's other entry on publish, so the two languages cannot drift apart. Do not turn a page text into a `json` field holding both languages: it can no longer be typed over in place, and the dashboard does not scroll to it.
- Events are the `events` collection. Pages read them with `loadEvents()` from `src/lib/events.ts`, which joins the two languages into one `VLEvent` (`src/lib/event-records.ts` holds that mapping). `createSchedule(events, changes, regular)` in `src/data/schedule.ts` builds the calendar: an event wins, then a calendar change from the admin, then the weekly schedule (the `regular_nights` list from the admin, or the pattern in code when that list is empty).
- The admin forms are defined in `scripts/seed-content.ts`, which writes them and the starting entries into `seed/seed.json`. A seed only applies to a new database. After adding a form or a text, run `bun scripts/seed-content.ts`, then `bun scripts/push-content.ts <site address>` for each site that is already set up (local and live): it creates missing forms, fields and entries, fills the new, empty fields of a page's form, keeps form names and labels in step with the code, and never changes a value an editor may have set. A run that was cut off (the free plan answers 503 now and then) can be run again; `--finish` also tops up a list a cut-off run left short, and is only for a site nobody has edited yet.
- Hosting: the studio's own Cloudflare account, pinned by `account_id` in `wrangler.jsonc`, at `https://vidalatina.vidalatina.workers.dev` until the domain moves. `bun run deploy` builds and deploys. When an EmDash update brings database migrations, run `bunx emdash migrate --wrangler-config wrangler.jsonc` before deploying: on the free plan the Worker cannot finish them itself and leaves a stuck lock.
- Visitors get stored pages. `astro.config.mjs` sets Cloudflare's Workers Cache as Astro's cache provider and lists the public routes in `routeRules` (an hour, tagged with every list the site reads); EmDash clears them by tag when something is published. A new public route needs a rule there, and a new list needs its name in `lists`. Pages that show today's date call `keepUntilMidnight()`. `astro dev` never stores pages: check with `curl -I` on the deployed site (`cf-cache-status`). The middleware keeps a page out of the store when the dashboard could not be read, and answers 503 instead of a page that stopped half way.
- `toolbar: "client"` goes with that: an editor sees an "Edit" button on a stored page, which reloads it fresh at `?_edit` with the toolbar. Pages rendered for a signed-in user are never stored.
- `syncContent()` checks a stamp on every page render (newest revision, plus the newest `updated_at` and `deleted_at` of each list, about 40 row reads) and reads everything only when it changed. Publishing adds no revision, which is why the stamp also looks at `updated_at`.
- `scripts/update-wording.ts <site address>` replaces saved wording that still equals the old text in code, for when a fact changes in the code after a site was set up.
- Theme: Lenny's mockup (`research/muse-mockup/index.html`, the design the studio chose in November 2026), in `src/styles/global.css` with the mockup's exact colours, plus one colour per dance style. Light by default (cream page `#fdf7ec`, ink `#33201d`) and dark when the device asks for it (`prefers-color-scheme`; the `dark:` variant follows it, and there is no `dark` class). The header, footer and panels are burgundy in both modes. Gold fills the current page's pill, the language button, the main actions and "tonight"; as text on the light page it is too pale, so text accents use `text-highlight` (berry in light, pale gold in dark). `cream` is the page's contrast colour: light cream on the dark page, burgundy on the light one, so `bg-cream text-background` panels and `text-cream` / `border-cream/40` read in both modes. A `bg-wine`, `bg-wine-deep` or `bg-wine-soft` panel sets light text and light tokens for everything inside it. Headings are Shippori Mincho B1 (`font-display`, bold), text is Zen Kaku Gothic New, and the "VIDA LATINA" wordmark is Times (`font-wordmark`). The `shell` utility is the mockup's 1060px column with 20px gutters; use it for page gutters, never the class `container`. A focus outline needs `focus-visible:outline-solid` next to `outline-none`, or it never shows.
- Pictures in `public/photos` and `public/flyers` get smaller WebP copies in `public/sized` (not committed), made by `scripts/size-photos.ts` before `dev` and `build`; `src/data/photo-sizes.json` lists them. Every `<img>` spreads `sizedPhoto(src, sizes)` from `src/lib/photo-sizes.ts` (`sizedPhotoAttrs` in Astro) next to `src`, with the width it is shown at. A picture uploaded in the dashboard has no copies and loads from its `src`. `public/_headers` lets browsers keep pictures for a day.
- The font list (`src/styles/fonts.css`, 364 `@font-face` rules, 130 KB sent) is a separate stylesheet. On a first visit `Site.astro` loads it without blocking the page; once the browser has it (a mark in `localStorage`), a script makes the page wait for it, so later loads are drawn in the right fonts with no flicker. Do not import fonts in `global.css`: the list would block every first paint.
- Links swap the page in place (`<ClientRouter />` in `Site.astro`) and are prefetched on hover or touch (`prefetch` in `astro.config.mjs`). In edit mode the layout leaves the router out, so an editor gets full page loads there: the script that marks editable texts runs once per load. Outside edit mode a signed-in editor gets the router too, and a small script in the layout runs EmDash's toolbar script again after each swap so the "Edit" button stays. A script that must run on every page needs `astro:page-load`, not just a `<script>`.
- Search engines: `src/pages/sitemap.xml.ts` lists the main pages, events and news posts in both languages (it replaces EmDash's sitemap, which only knows collections with SEO turned on; a new page needs its path there). `src/lib/structured-data.ts` builds the JSON-LD: the studio as a local business on every page (the layout adds it), an event on its page and the questions on the first-time page (handed to the layout's `jsonLd` prop). A page without a picture is shared with `sharePicture`. Pages on `workers.dev` are `noindex` until the domain moves.
- Agents edit content through EmDash's own MCP server at `/_emdash/api/mcp` (OAuth; the account's role limits what it can do). They see the forms as they are, so the form descriptions in `scripts/seed-content.ts` say what an agent must know: which forms hold both languages in one entry, which have one entry per language, and which entries must not be added or removed.
- Hydrated components cannot take function props from Astro; wrap them in `src/site/islands/`.
- Facts come from `docs/content-inventory.md`. Do not invent prices, dates or claims.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | The admin forms and starting entries, written by `scripts/seed-content.ts`         |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Site.astro` | The layout: header, footer, EmDash head and body wiring, edit-mode marking         |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
