The Vida Latina website (a Latin dance studio and bar in Awaza, Osaka): Astro with EmDash (CMS and admin at `/_emdash/admin`), on Cloudflare Workers. Japanese at `/`, English at `/en`.

```bash
bun dev                          # Astro dev server, http://localhost:4321
bun run test                     # browser tests (Vitest, Chromium); src/test/conventions.test.ts holds the project's code rules
bun run typecheck                # astro check
bun scripts/seed-content.ts      # after adding a form or a text: rewrites seed/seed.json
bun scripts/push-content.ts <site address>   # then for each site already set up (local and live)
bun scripts/measure-photos.ts    # after adding, replacing or removing a picture
```

## How content flows

Content starts as typed modules in `src/data/` (`copy.ts`, `view-texts.ts`, `site.ts`, prices, schedule, photos). `src/content/registry.ts` turns them into the dashboard's forms; `src/content/sync.ts` writes what editors saved back into the same objects before each page, so views keep importing `copy`, `site` and the rest. A page is `src/site/<View>.astro`, rendered by thin route files in `src/pages/` and `src/pages/en/`, named once in `src/site/routes.ts`. Components are React in `src/components/vl/`, getting `lang` and data as props.

- Facts (prices, dates, times, claims) come from `docs/content-inventory.md`. Do not invent any; open questions for the studio are GitHub issues labelled `question`.
- Every form has one entry per language; a text is its entry's own field. A value both languages share is `translatable: false`. A list inside an entry is a `translatable: false` field whose rows keep `<column>_ja` and `<column>_en`. Never make a text a `json` field holding both languages: it can no longer be typed over on the page.
- Labels in `src/components/vl/*/strings.ts` (buttons, form labels, errors) are not editable in the dashboard. To make one editable, move it into `src/data/`.
- Agents editing content use EmDash's MCP server at `/_emdash/api/mcp`, and read the form descriptions in `scripts/seed-content.ts`: say there which values the languages share and which entries must not be added or removed.

## Edit mode (nothing fails when this is forgotten: check a new text in edit mode, `?_edit` while signed in)

- Each dashboard text on a page needs EmDash's edit attribute on the element that shows it: `<h2 {...editOf(lang, copy.x.title)}>` in Astro; for a component, pass data through `shown(lang, data)` and spread `{...text.edit}` on the element. Texts are found by object, never by their words.
- Typing over replaces the element's whole text: give the attribute only to an element that shows that text whole and alone. Something worded from numbers or several entries (a timetable, an amount) carries `data-vl-edit="collection:slug:field"` instead, which opens the entry.
- An emptied text (`""`) stays drawn, empty; only links and buttons are left out when their label is empty.

## Stored pages and deploys

Hosting, email, secrets, CI and the page store in detail: `docs/operations.md`.

- Visitors get pages stored by Cloudflare (keyed by path, cleared by tag on publish). A new public route or dashboard list is named in `src/site/routes.ts`. Put nothing in front of the store in `src/worker.ts` or `wrangler.jsonc` (no `placement`, no extra entrypoint).
- `main` deploys itself (Workers Builds, `bun run deploy:live`); changes go through a pull request. After a deploy the store is refilled from AWS Osaka (`bun run fill-store`): it has to run from Japan.
- The Worker's `EMDASH_ENCRYPTION_KEY` (encrypts plugin secrets such as Turnstile's) is in no database backup; a copy is in `.env` as `LIVE_EMDASH_ENCRYPTION_KEY`. To rotate it, put the new key first and keep the old one after a comma.
- A page that moves needs a 301 line in `redirects` in `astro.config.mjs`.

## Look

The design is Lenny's mockup, in `src/styles/global.css`. Light by default, dark through the `dark:` variant. Text accents use `text-highlight` (gold text is too pale on the light page). `bg-wine`, `bg-wine-deep` and `bg-wine-soft` panels set light text for everything inside. Headings `font-display`; page column `shell`. A new font weight needs its own fallback face in `global.css`, fitted to the font's metrics, or text jumps when the font arrives. A script that must run on every page listens for `astro:page-load` (links swap pages in place). React components hydrated from Astro cannot take function props: wrap them in `src/site/islands/`.

Interactive pieces use ui-sdk (`@ui-sdk/react`; read `node_modules/@ui-sdk/react/docs/llms.txt`) through shadcn components in `src/components/ui/` (`bunx --bun shadcn@latest add <name>`; never `add carousel`).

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
