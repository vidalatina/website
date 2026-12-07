# Operations

How the live site is hosted, deployed and kept running. For people and agents doing that work; coding rules are in `src/test/conventions.test.ts`.

## Hosting and domain

- The studio's own Cloudflare account (`account_id` in `wrangler.jsonc`), served at `https://vidalatinajapan.com` only (`routes`, `workers_dev: false`). A passkey works only at the address where it was made.
- The bare domain must have no address record (A, AAAA, CNAME) but the Worker's: a deploy does not replace one. `www` is a proxied `AAAA 100::` record that a Redirect Rule sends to the bare domain.
- Cloudflare Web Analytics (no cookies) is set to manual setup in the dashboard; the script is in the layout's head.

## Email

- Outgoing mail (sign-in links, invitations, form notifications) goes through Resend's SMTP server, from `noreply@vidalatinajapan.com`: the Worker's `EMAIL_SMTP_*` secrets, and Resend's records `resend._domainkey`, `send` and `rsend` in the zone.
- Mail to the domain is received by Cloudflare Email Routing (its MX and SPF records in the zone, forwarding rules in the dashboard). There is no mailbox.

## Secrets

- `EMDASH_ENCRYPTION_KEY` encrypts plugin secrets (the Turnstile secret) and is in no database backup. A copy is in `.env` as `LIVE_EMDASH_ENCRYPTION_KEY`; the `.env`'s `EMDASH_ENCRYPTION_KEY` is the local site's. To rotate it, put the new key first and keep the old one after a comma.
- `FILL_STORE_TOKEN` is in `.env` and in Workers Builds.

## Deploys and CI

- GitHub Actions (`.github/workflows/ci.yml`, Blacksmith runners) typechecks, builds and tests every pull request and every push to `main`.
- Cloudflare Workers Builds deploys `main` with `bun run deploy:live`: EmDash's migrations first (refusing any database but the live one, `--expected-target-fingerprint`), then the deploy, then a fill of the page store. Settings (Workers → vidalatina → Settings → Build): `BUN_VERSION` variable, `FILL_STORE_TOKEN` secret, build cache on, preview builds off (a preview would share the live database). Its API token needs D1 edit.
- Workers Builds does not wait for GitHub's checks, so the ruleset "Protect main" refuses direct pushes and merges a pull request only once both CI jobs pass (the `website-admins` team can bypass it).
- `bun run deploy` builds and runs `deploy:live` by hand.
- Renovate (`renovate.json`) opens dependency updates on Monday mornings (Tokyo) and merges minor and patch ones itself once CI passes, so they go live; majors wait for a person.
- `.node-version` holds the Node major only. The Bun version is `packageManager` in `package.json`; keep `BUN_VERSION` in Workers Builds in step.

## Preview

A copy of the site at `preview.vidalatinajapan.com` (Worker `vidalatina-preview`, `env.preview` in `wrangler.jsonc`), to try a branch on Cloudflare before it reaches visitors. Nothing it does reaches the live site.

- `bun run deploy:preview` builds the current checkout for the preview and deploys it. It runs no migrations: a branch that adds one runs `bunx emdash migrate --wrangler-config wrangler.jsonc --wrangler-env preview` (needs `CLOUDFLARE_API_TOKEN`).
- `bun scripts/preview-copy.ts` replaces the preview's database (`vidalatina-preview`) with a copy of live, leaving out messages sent through the contact form. Live is only read. Deploy the preview after each copy (`bun run deploy:preview`), even with no code change: the import clears no stored page, and a deploy empties the store.
- Its own sessions (KV `vidalatina-preview-session`), media bucket (`vidalatina-preview-media`) and page store. No `EMAIL_SMTP_*` secrets, so it sends no mail; `EMDASH_ENCRYPTION_KEY` is live's, so the copied Turnstile secret can be read.
- Every answer carries `X-Robots-Tag: noindex` (`ROBOTS` in its vars, src/middleware.ts). Its canonical links name the live site.
- Editors sign in with their live passkeys at `https://preview.vidalatinajapan.com/_emdash/admin/login`: the canonical address is the domain (`EMDASH_SITE_URL`) and the preview is allowed beside it (`EMDASH_ALLOWED_ORIGINS`). Opening `/_emdash/admin` signed out sends you to the live sign-in instead.
- Processing time per request: `bunx wrangler tail vidalatina-preview --format json` gives `cpuTime` and `wallTime`. Add a throwaway query (`?m=1`) so the page is rendered, not answered from the store.

## The page store

- Visitors get pages stored by Cloudflare's Workers Cache for a day, tagged with every list the site reads; EmDash clears them by tag on publish. `astro dev` never stores pages: check `cf-cache-status` with `curl -I` on the live site.
- A deploy (a new secret included) empties the store. `bun run fill-store` calls a function in AWS Osaka (`aws/fill-store.yaml`, stack `vidalatina-fill-store` in `ap-northeast-3`): it waits until `/_version` answers the deployed version eight times in a row, asks for every page in the sitemap and reports how many are stored. It has to run from Japan: Osaka and Tokyo share an upper tier, the United States another.
- After changing the template or the token: `aws login`, then `bun run fill-store:cfn`. Run `fill-store` by hand after a lot of publishing or a run of deploys.

## Content

- The database is where the texts live. A new text is a field added to its form on each site (`bunx emdash schema add-field`, or Content Types in the dashboard), then typed in there.
- `seed/seed.json` is what a new database starts from: `bunx emdash export-seed --database <the local D1 .sqlite file under .wrangler/state> --with-content=all > seed/seed.json` writes it from the local database (best a copy of live).

## Contact form

- Messages go to the forms plugin (`@emdash-cms/plugin-forms`), forms `contact` (Japanese) and `contact-en` (English); the plugin keeps them under Forms → Submissions and emails them.
- Spam is stopped by Cloudflare Turnstile, the "Contact form" widget (vidalatinajapan.com only). A local site holds Cloudflare's test keys.
- `bun scripts/push-contact-forms.ts <site address>` creates missing forms from the form's wording and sets the Turnstile keys when the site has none (live secret from `TURNSTILE_SECRET_KEY` in `.env`; `--replace-keys` to set them again). It fails when a form no longer matches the code: export its messages, delete it in the dashboard and run it again.
- A form it creates notifies `dev@vidalatinajapan.com`. After testing, switch it to `info@vidalatinajapan.com` (Forms → the form; administrators only).
