import { fileURLToPath } from "node:url";
import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { fieldKitPlugin } from "@emdash-cms/plugin-field-kit";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

// Cloudflare keeps each rendered page and serves it to visitors without running the site or reading the
// database. EmDash clears the kept pages when something is published: it clears by the name of the list
// that changed, so every page is tagged with every list the site reads (shared texts are on all of
// them). A day is the longest a page can stay behind if that clearing fails; for a day after it, one
// more visitor may get the old page while a new one is built. It is a day and not an hour because few
// people visit: a page that had run out was rendered for whoever clicked it next, and that visitor
// waited up to a second when Cloudflare had to start the Worker for it. Pages that show today's date
// run out at midnight (see `keepUntilMidnight`). "all" is ours, to clear everything by hand. A deploy
// empties the store, so `bun run deploy` ends by asking for every page (scripts/fill-store.ts).
const lists = [
	"events",
	"regular_nights",
	"calendar_changes",
	"prices",
	"faq",
	"news",
	"photos",
	"details",
	...["home", "schedule", "lessons", "events", "rental", "about", "access", "first_time", "site"].map((page) => `page_${page}`),
];
const kept = { maxAge: 86_400, swr: 86_400, tags: [...lists, "emdash:settings", "all"] };
const pages = ["", "/schedule", "/lessons", "/events", "/events/[slug]", "/venue-hire", "/about", "/access", "/first-time", "/news", "/news/[slug]"];
const routeRules = Object.fromEntries(pages.flatMap((page) => [[page || "/", kept], [`/en${page}`, kept]]));

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	cache: { provider: cacheCloudflare() },
	routeRules,
	// The old site (vidalatinajapan.com before the move) was plain .html files, and search engines and other
	// sites still link to them. Each one moves for good to the page that took its place. Its press page and
	// links page have no page of their own here: About tells the studio's story and lists the press.
	redirects: {
		"/index.html": "/",
		"/eng_index.html": "/en",
		"/dancelessons.html": "/lessons",
		"/rental.html": "/venue-hire",
		"/showevents.html": "/events",
		"/aboutus.html": "/about",
		"/contact.html": "/access",
		"/media.html": "/about",
		"/link.html": "/about",
		"/images/Japan_DanceViewMagazine_Feb2012_weblarge.pdf": "/about",
	},
	// Japanese is served at /, English under /en. EmDash stores one entry per language for a translated event.
	// A link is fetched when it is hovered or touched, so the next page is ready when the click lands. Safari
	// does not keep the fetched page, so this helps Chrome, Edge and Android; it costs nothing elsewhere.
	prefetch: { prefetchAll: true, defaultStrategy: "hover" },
	i18n: {
		defaultLocale: "ja",
		locales: ["ja", "en"],
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		plugins: [tailwindcss()],
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			// R2 is not enabled on the preview account yet. Building with EMDASH_NO_MEDIA=1 leaves out the media
			// library (and the bucket binding) so the site can still be deployed; the pages do not use it.
			...(process.env.EMDASH_NO_MEDIA ? {} : { storage: r2({ binding: "MEDIA" }) }),
			// Row editors for the event times and prices, and the dashboard's "Pages" item (one link per page and
			// language, in place of the nine page forms, which are hidden from the sidebar).
			plugins: [
				fieldKitPlugin(),
				{ id: "pages-menu", version: "0.1.0", entrypoint: fileURLToPath(new URL("./src/plugins/pages-menu.ts", import.meta.url)) },
			],
			// Visitors get kept pages, the same for everyone. An editor gets an "Edit" button on them, which
			// reloads the page fresh with the editing toolbar.
			toolbar: "client",
			// Areas of the dashboard the site does not use: its menu is in code, it has no sidebar boxes and no comments,
			// and nothing is imported. Hiding only takes the link out of the sidebar; to bring one back, remove its name.
			admin: { hiddenNavItems: ["comments", "menus", "widgets", "import"] },
			// Updating EmDash is the developer's job; editors do not need the notice.
			updateCheck: false,
		}),
	],
	devToolbar: { enabled: false },
});
