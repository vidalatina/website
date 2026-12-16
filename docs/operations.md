# Operations

How the live site is hosted, deployed and kept running. For people and agents doing that work; coding rules are in `src/test/conventions.test.ts`.

## Hosting and domain

- The studio's own Cloudflare account (`accountId` in `cloudflare.config.ts`), served at `https://vidalatinajapan.com` only (`domains`, `workersDev: false`). Deploys use Cloudflare's `cf` CLI (`cf deploy --prebuilt`, after `astro build`), not Wrangler. A passkey works only at the address where it was made.
- The bare domain must have no address record (A, AAAA, CNAME) but the Worker's: a deploy does not replace one. `www` is a proxied `AAAA 100::` record that a Redirect Rule sends to the bare domain.
- Cloudflare Web Analytics (no cookies) is set to manual setup in the dashboard; the script is in the layout's head.

## Scheduling a recurring change

In EmDash → Weekly schedule, **Valid from** and **Valid until** include the selected Osaka calendar day. The time of day is ignored. Leave a boundary empty for no limit.

1. Set **Valid until** on the outgoing entry to the day before the change.
2. Create a new entry with its own slug, the same weekday and weeks, and the new lesson slots and price group. Set **Valid from** to the first day of the new schedule.
3. Link the English translation and publish both languages. The dates are shared. Repeat for each alternating set of weeks. Avoid overlapping versions of the same night.
4. Check the calendar on both sides of the change. Lessons and the studio opening hours follow today's Osaka date. Use Calendar changes for one-off exceptions.

A price group selects an existing set of prices. Editing amounts in Prices affects every entry using that group immediately.

### Rolling back after a timetable change

The schedule lives in EmDash independently of Worker deployments. Keep a Worker that reads both validity fields when reverting unrelated changes. A Worker from before PR #129 ignores the dates, so it can pick the wrong version and combine opening hours from different periods.

Do not deploy the immediate predecessor of PR #129 unchanged during December 2026. Its Lessons view expects Kizomba in the first slot and can turn a one-class Thursday into two party slots. Backport the date-aware reader and views for that rollback.

For an older Worker that can render a single active version, first verify it with a copy of the current entries. Record the published entries, dates and translation links. Before switching, unpublish inactive versions in both languages and keep only the current timetable published. That release cannot switch versions automatically or show both periods correctly. If the rollback spans a boundary, switch the published versions manually at Osaka midnight.

Restore the date-aware Worker before republishing the recorded versions. Verify both languages on Lessons and Home, the calendar across the boundary and the structured opening hours. Clear and refill the page store from Japan after each switch. A refill alone cannot fix an incompatible reader.

## Email

- Outgoing mail (sign-in links, invitations, form notifications) goes through Resend's SMTP server, from `noreply@vidalatinajapan.com`: the Worker's `EMAIL_SMTP_*` secrets, and Resend's records `resend._domainkey`, `send` and `rsend` in the zone.
- Mail to the domain is received by Cloudflare Email Routing (its MX and SPF records in the zone, forwarding rules in the dashboard). There is no mailbox.

## Secrets

- `EMDASH_ENCRYPTION_KEY` encrypts plugin secrets (the Turnstile secret) and is in no database backup. A copy is in `.env` as `LIVE_EMDASH_ENCRYPTION_KEY`; the `.env`'s `EMDASH_ENCRYPTION_KEY` is the local site's. To rotate it, put the new key first and keep the old one after a comma.
- `FILL_STORE_TOKEN` is in `.env` and in Workers Builds.

## Deploys and CI

- GitHub Actions (`.github/workflows/ci.yml`, Blacksmith runners) typechecks, builds and tests every pull request and every push to `main`.
- Cloudflare Workers Builds deploys `main`: `bun run build`, then `bun run deploy:live`, which runs EmDash's migrations first (refusing any database but the live one, `--expected-target-fingerprint`), then the deploy of that build (`cf deploy --prebuilt`), then a fill of the page store. Settings (Workers → vidalatina → Settings → Build): `BUN_VERSION` variable, `FILL_STORE_TOKEN` secret, build cache on, preview builds off (a preview would share the live database). Its API token needs D1 edit.
- Workers Builds does not wait for GitHub's checks, so the ruleset "Protect main" refuses direct pushes and merges a pull request only once both CI jobs pass (the `website-admins` team can bypass it).
- `bun run deploy` builds and runs `deploy:live` by hand.
- Processing time per request: `bunx cf observability tail --worker vidalatina` gives `cpuTime` and `wallTime`. Add a throwaway query (`?m=1`) so the page is rendered, not answered from the store.
- Renovate (`renovate.json`) opens dependency updates on Monday mornings (Tokyo) and merges minor and patch ones itself once CI passes, so they go live; majors wait for a person.
- `.node-version` holds the Node major only. The Bun version is `packageManager` in `package.json`; keep `BUN_VERSION` in Workers Builds in step.

## The page store

- Visitors get pages stored by Cloudflare's Workers Cache until Osaka midnight at the latest, tagged with every list the site reads; EmDash clears them by tag on publish. `astro dev` never stores pages: check `cf-cache-status` with `curl -I` on the live site.
- A deploy (a new secret included) empties the store. `bun run fill-store` calls a function in AWS Osaka (`aws/fill-store.yaml`, stack `vidalatina-fill-store` in `ap-northeast-3`): it waits until `/_version` answers the deployed version eight times in a row, asks for every page in the sitemap and reports how many are stored. It has to run from Japan: Osaka and Tokyo share an upper tier, the United States another.
- After changing the template or the token: `aws login`, then `bun run fill-store:cfn`. Run `fill-store` by hand after a lot of publishing or a run of deploys.

## Content

- The database is where the texts live. A new text is a field added to its form on each site (`bunx emdash schema add-field`, or Content Types in the dashboard), then typed in there.
- `seed/seed.json` is what a new database starts from: `bunx emdash export-seed --database <the local D1 .sqlite file under .cloudflare/state> --with-content=all > seed/seed.json` writes it from the local database (best a copy of live).

## Contact form

- Messages go to the forms plugin (`@emdash-cms/plugin-forms`), forms `contact` (Japanese) and `contact-en` (English); the plugin keeps them under Forms → Submissions and emails them.
- Spam is stopped by Cloudflare Turnstile, the "Contact form" widget (vidalatinajapan.com only). A local site holds Cloudflare's test keys.
- `bun scripts/push-contact-forms.ts <site address>` creates missing forms from the form's wording and sets the Turnstile keys when the site has none (live secret from `TURNSTILE_SECRET_KEY` in `.env`; `--replace-keys` to set them again). It fails when a form no longer matches the code: export its messages, delete it in the dashboard and run it again.
- A form it creates notifies `dev@vidalatinajapan.com`. After testing, switch it to `info@vidalatinajapan.com` (Forms → the form; administrators only).
