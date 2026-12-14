The Vida Latina website (a Latin dance studio and bar in Awaza, Osaka): Astro with EmDash (CMS and admin at `/_emdash/admin`), on Cloudflare Workers. Japanese at `/`, English at `/en`.

```bash
bun dev                          # Astro dev server, http://localhost:4321
bun run test                     # browser tests (Vitest, Chromium); src/test/conventions.test.ts holds the project's code rules
bun run typecheck                # astro check, then the oracle files
bun run lint                     # strict type-aware rules (eslint.config.js): no `any`, casts or `!` in place of a check, no branch that cannot run; fix the code, a file cannot switch a rule off
bun scripts/measure-photos.ts    # after adding, replacing or removing a picture
```

## How content flows

EmDash's database holds every text editors can change: one form per page (`page_home`, …, `page_site` for the shared texts) and the lists (events, weekly nights, calendar changes, monthly calendars, prices, photos, contact details). A page is `src/site/<View>.astro`, rendered by thin route files in `src/pages/` and `src/pages/en/`, named once in `src/site/routes.ts`. It starts all its reads in one `Promise.all` (EmDash sends reads begun together as one batch; each trip costs ~80 ms): `getStudio(lang)` (contact details and shared texts), `getLists(lang)` (the lists, photos, prices and venues, `src/content/lists.ts`) and `pageEntry(form, slug, lang)` for its own form. Components are React in `src/components/vl/`, getting `lang` and texts in that language (`Shown`: `{ text, edit }`) as props. `src/data/` keeps what the code itself needs: the starting prices and weekly schedule the oracles check, the photos' files, the venues.

- Facts (prices, dates, times, claims) come from `docs/content-inventory.md`. Do not invent any; open questions for the studio are GitHub issues labelled `question`.
- Every form has one entry per language; a text is its entry's own field. A value both languages share is `translatable: false`. A list inside an entry is a `translatable: false` field whose rows keep `<column>_ja` and `<column>_en`. Never make a text a `json` field holding both languages: it can no longer be typed over on the page.
- A new text is a field added to its form (`bunx emdash schema add-field`, or Content Types in the dashboard) on each site (local and live), typed in there in both languages, then read from `entry.data`. `bunx emdash export-seed --database <the local D1 .sqlite file> --with-content=all > seed/seed.json` refreshes the seed a new database starts from; a form's description says which values the languages share and which entries must not be added or removed.
- The header's and footer's menu is the dashboard's Menus: `primary`, one per language, with each link's address written out (`/lessons`, `/en/lessons`). `getStudio` reads it; `siteMenu` in `shell/strings.ts` is shown only while a site has no menu or an empty one.
- Labels in `src/components/vl/*/strings.ts` (buttons, form labels, errors) are not editable in the dashboard. To make one editable, give it a field in its form.
- Agents editing content use EmDash's MCP server at `/_emdash/api/mcp`, and read each form's description first.

## Adding a photo or flyer

- For a permanent page image, save the original in `public/photos/` or `public/flyers/`, run `bun scripts/measure-photos.ts`, and register it in `src/data/photos.ts` with a stable ID, measured dimensions and Japanese and English alt text. Keep EmDash upload URLs out of page templates.
- Read the image through `getLists(lang).photo` after awaiting the page's existing batch (see `getPhoto("bonenkai")` in `src/site/VenueHire.astro`). For a new ID, provision matching linked Japanese and English Photos entries with key `photos.<id>` and slug `photos-<id>` locally and on live through EmDash MCP, then refresh the seed. The seed only initializes new databases. For a replacement, use Replace on the existing entry and keep its key.
- For flyers and photos visitors should enlarge, use `<ZoomablePhoto client:visible lang={lang} photo={getPhoto(id)} sizes="…" />` with the actual displayed sizes and the localized `enlargeChip` as in VenueHire. The component supplies responsive images and the fullscreen controls. A plain `<img>` with `sizedPhotoAttrs` only handles responsive loading.
- Check both languages, open the image by click and keyboard, zoom and close it. Verify the dashboard replacement and alt text in edit mode.

## Edit mode (nothing fails when this is forgotten: check a new text in edit mode, `?_edit` while signed in)

- Each dashboard text on a page needs EmDash's edit attribute on the element that shows it: `<h2 {...entry.edit.title}>{entry.data.title}</h2>` in Astro; a component gets `{ text, edit }` and spreads `{...text.edit}` on the element. A list's text arrives with its `edit` already set (`getLists`).
- Typing over replaces the element's whole text: give the attribute only to an element that shows that text whole and alone. Something worded from numbers or several entries (a timetable, an amount) carries `data-vl-edit="collection:slug:field"` instead, which opens the entry.
- An emptied text (`""`) stays drawn, empty; only links and buttons are left out when their label is empty.

## Stored pages and deploys

Hosting, email, secrets, CI and the page store in detail: `docs/operations.md`.

- Visitors get pages stored by Cloudflare (keyed by path, cleared by tag on publish). A new public route or dashboard list is named in `src/site/routes.ts`. Put nothing in front of the store in `src/worker.ts` or `cloudflare.config.ts` (no extra entrypoint): `placement` keeps the Worker in Japan, near Tokyo, so code that ran before the store would send every visitor there first.
- `main` deploys itself (Workers Builds, `bun run deploy:live`); changes go through a pull request. After a deploy the store is refilled from AWS Osaka (`bun run fill-store`): it has to run from Japan.
- The Worker's `EMDASH_ENCRYPTION_KEY` (encrypts plugin secrets such as Turnstile's) is in no database backup; a copy is in `.env` as `LIVE_EMDASH_ENCRYPTION_KEY`. To rotate it, put the new key first and keep the old one after a comma.
- A page that moves needs a 301 line in `redirects` in `astro.config.mjs`.

## Look

The design is Lenny's mockup, in `src/styles/global.css`. Light by default, dark through the `dark:` variant. Text accents use `text-highlight` (gold text is too pale on the light page). `bg-wine`, `bg-wine-deep` and `bg-wine-soft` panels set light text for everything inside. Headings `font-display`; page column `shell`. A new font weight needs its own fallback face in `global.css`, fitted to the font's metrics, or text jumps when the font arrives. A script that must run on every page listens for `astro:page-load` (links swap pages in place). React components hydrated from Astro cannot take function props: wrap them in `src/site/islands/`.

Interactive pieces use ui-sdk (`@ui-sdk/react`; read `node_modules/@ui-sdk/react/docs/llms.txt`) through shadcn components in `src/components/ui/` (`bunx --bun shadcn@latest add <name>`; never `add carousel`: `carousel.tsx` stays on Embla, because ui-sdk's carousel sprang trackpad swipes back).

<!-- BEGIN @tanstack/oracles (template 4, shortened) -->
## Oracle tests

`oracles/*.oracle.ts` (`@tanstack/oracles`) hold the laws of `snippet`, `openingHours`/`eventData`, the tracking-parameter helpers and `scheduleRows`, each checked against its own model. The laws belong to the maintainers: propose one, never adopt or change one without approval, and never weaken an oracle (no skip, no loosened expectation). Production code an oracle owns is yours to improve; the oracle is the review.

```bash
bun run test:oracles   # the gap check: every oracle, then each mutant of the owned code no law notices; ends with "oracle-gaps: done".
                       # CI only runs each law once: run this by hand after changing an oracle or a file it owns
bun run lint:oracles   # after editing an oracle or a file it owns; fix every report, disable nothing
```

- A bug becomes a law and a history that fail on the unchanged code first; then fix production and show it green. A gap is a missed bug: widen the histories or the check, never call a mutant equivalent.
- Before you explore for, create or change an oracle (or code it owns), read `node_modules/@tanstack/oracles/skills/<oracles-explore | oracles-design>/SKILL.md` in full; before reviewing oracle work, `oracles-review`; before acting on a review, `oracles-evaluate-review`.
<!-- END @tanstack/oracles -->
