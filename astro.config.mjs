import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { fieldKitPlugin } from "@emdash-cms/plugin-field-kit";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-iconset";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { Features } from "lightningcss";

// Cloudflare keeps each rendered page and serves it to visitors without running the site or reading the
// database. EmDash clears the kept pages when something is published: it clears by the name of the list
// that changed, so every page is tagged with every list the site reads (labels and shared texts are on all
// of them). An hour is the longest a page can stay behind if that clearing fails; after it, one more
// visitor may get the old page while a new one is built. Pages that show today's date shorten this
// themselves (see `keepUntilMidnight`). "all" is ours, to clear everything by hand.
const lists = [
	"events",
	"regular_nights",
	"calendar_changes",
	"prices",
	"faq",
	"news",
	"photos",
	"details",
	"labels",
	...["home", "schedule", "lessons", "events", "rental", "about", "access", "first_time", "site"].map((page) => `page_${page}`),
];
const kept = { maxAge: 3600, swr: 3600, tags: [...lists, "emdash:settings", "all"] };
const pages = ["", "/schedule", "/lessons", "/events", "/events/[slug]", "/venue-hire", "/about", "/access", "/first-time", "/news", "/news/[slug]"];
const routeRules = Object.fromEntries(pages.flatMap((page) => [[page || "/", kept], [`/en${page}`, kept]]));

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	cache: { provider: cacheCloudflare() },
	routeRules,
	// Japanese is served at /, English under /en. EmDash stores one entry per language for a translated event.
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
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
		ssr: {
			optimizeDeps: {
				// Pre-bundle so it isn't discovered mid-render, which would trigger
				// a Vite dep re-optimization and break in-flight worker imports
				// under the Cloudflare dev runner (workerd).
				include: ["astro-iconset/components"],
			},
		},
	},
	integrations: [
		react(),
		icon({
			// Only ship the Phosphor icons actually referenced in templates,
			// not the full @iconify-json/ph set (which adds megabytes to the
			// deployed worker bundle).
			include: {
				ph: [
					"arrow-right",
					"bell-simple",
					"buildings",
					"chart-bar",
					"chat-circle",
					"check",
					"check-circle",
					"clock",
					"cloud",
					"code",
					"currency-dollar",
					"envelope",
					"file-text",
					"gauge",
					"globe",
					"heart",
					"leaf",
					"lifebuoy",
					"lightning",
					"list",
					"lock",
					"map-pin",
					"pause",
					"phone",
					"play",
					"plug",
					"plus",
					"shield-check",
					"sparkle",
					"star",
					"sun",
					"thermometer-simple",
					"trend-up",
					"users-three",
					"x",
				],
			},
		}),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			// R2 is not enabled on the preview account yet. Building with EMDASH_NO_MEDIA=1 leaves out the media
			// library (and the bucket binding) so the site can still be deployed; the pages do not use it.
			...(process.env.EMDASH_NO_MEDIA ? {} : { storage: r2({ binding: "MEDIA" }) }),
			// Row editors for the event times and prices.
			plugins: [fieldKitPlugin()],
			// Visitors get kept pages, the same for everyone. An editor gets an "Edit" button on them, which
			// reloads the page fresh with the editing toolbar.
			toolbar: "client",
			// Updating EmDash is the developer's job; editors do not need the notice.
			updateCheck: false,
		}),
	],
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Inter",
			cssVariable: "--font-body",
			weights: [400, 500, 600, 700],
			fallbacks: ["sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Instrument Serif",
			cssVariable: "--font-display",
			weights: [400],
			styles: ["normal", "italic"],
			fallbacks: ["serif"],
		},
	],
	devToolbar: { enabled: false },
});
