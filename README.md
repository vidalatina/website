# Vida Latina

The website of Vida Latina, a Latin dance studio and bar in Awaza, Osaka. Japanese at `/`, English at `/en`.

Built with [EmDash](https://github.com/emdash-cms/emdash) on Astro and hosted on Cloudflare Workers (D1, R2). Lenny and Mio edit the content in the admin at `/_emdash/admin`.

```bash
bun install
bun dev          # http://localhost:4321
bun run test     # component tests, headless Chromium
bun run deploy   # build and deploy to Cloudflare
```

How the site is put together, and the rules for changing it, are in [AGENTS.md](AGENTS.md). The facts on the site come from [docs/content-inventory.md](docs/content-inventory.md).
