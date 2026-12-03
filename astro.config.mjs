import { fileURLToPath } from "node:url";
import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { fieldKitPlugin } from "@emdash-cms/plugin-field-kit";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";
import { entryPages, lists, publicPages } from "./src/site/routes.ts";

// Cloudflare keeps each rendered page and serves it to visitors without running the site or reading the
// database. EmDash clears the kept pages when something is published: it clears by the name of the list
// that changed, so every page is tagged with every list the site reads (shared texts are on all of
// them). A day is the longest a page can stay behind if that clearing fails; for a day after it, one
// more visitor may get the old page while a new one is built. It is a day and not an hour because few
// people visit: a page that had run out was rendered for whoever clicked it next, and that visitor
// waited up to a second when Cloudflare had to start the Worker for it. Pages that show today's date
// run out at midnight (see `keepUntilMidnight`). "all" is ours, to clear everything by hand. A deploy
// empties the store, so `bun run deploy` ends by asking for every page (scripts/fill-store.ts).
// The pages and the lists are named in src/site/routes.ts.
const kept = { maxAge: 86_400, swr: 86_400, tags: [...lists, "emdash:settings", "all"] };
const pages = [...publicPages, ...entryPages].map((page) => (page === "/" ? "" : page));
/**
 * Pages ask Cloudflare's Image Transformations for smaller copies of the site's pictures
 * (`/cdn-cgi/image/width=800,…/photos/x.jpg`, see src/lib/photo-sizes.ts). `astro dev` has no such service, so
 * there such an address is answered with the original picture.
 */
function originalPhotosInDev() {
	return {
		name: "vl-original-photos-in-dev",
		apply: "serve",
		configureServer(server) {
			server.middlewares.use((request, _response, next) => {
				const original = /^\/cdn-cgi\/image\/[^/]+(\/(?:photos|flyers)\/.+)$/.exec(request.url ?? "")?.[1];
				if (original) request.url = original;
				next();
			});
		},
	};
}

const routeRules = {
	...Object.fromEntries(pages.flatMap((page) => [[page || "/", kept], [`/en${page}`, kept]])),
	// The list of pages for search engines is built from the events and the posts: kept and cleared like a page.
	"/sitemap.xml": kept,
};

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	cache: { provider: cacheCloudflare() },
	routeRules,
	// The old site (vidalatinajapan.com before the move) was plain .html files, and an older one before it .htm
	// files, and search engines and other sites still link to them. Each one moves for good to the page that took
	// its place. Its press page and links page have no page of their own here: About tells the studio's story and
	// lists the press. Its blog is the news; its yoga, Zumba and private lesson pages go to the lessons, and its
	// club and bar page to the home page.
	redirects: {
		"/index.htm": "/",
		"/index_eng.htm": "/en",
		"/lesson.htm": "/lessons",
		"/jp.lesson.htm": "/lessons",
		"/lesson_private.htm": "/lessons",
		"/yoga.htm": "/lessons",
		"/zumba_osaka.htm": "/lessons",
		"/eng_lessons.htm": "/en/lessons",
		"/rental.htm": "/venue-hire",
		"/rentalspage.htm": "/venue-hire",
		"/eng_rental.htm": "/en/venue-hire",
		"/events.htm": "/events",
		"/blog.htm": "/news",
		"/jp.blog.htm": "/news",
		"/eng_blog.htm": "/en/news",
		"/jp.media.htm": "/about",
		"/eng_link.htm": "/en/about",
		"/contact.htm": "/access",
		"/eng_contact.htm": "/en/access",
		"/jp_club_bar.htm": "/",
		"/index.html": "/",
		"/eng_index.html": "/en",
		"/dancelessons.html": "/lessons",
		"/rental.html": "/venue-hire",
		"/showevents.html": "/events",
		"/aboutus.html": "/about",
		"/contact.html": "/access",
		"/media.html": "/about",
		"/link.html": "/about",
		"/cafebar.html": "/",
		"/shop.html": "/events",
		"/profile.htm": "/about",
		"/video.htm": "/about",
		"/subpage.html": "/",
		"/english.htm": "/en",
		"/eng_aboutus.htm": "/en/about",
		"/eng_club_bar.htm": "/en",
		"/eng_events.htm": "/en/events",
		"/eng_media.htm": "/en/about",
		"/jp.aboutus.htm": "/about",
		"/jp.contact.htm": "/access",
		"/jp.link.htm": "/about",
		"/jp.rental.htm": "/venue-hire",
		"/jp_events.htm": "/events",
		"/events_past.htm": "/events",
		"/lesson_osaka.htm": "/lessons",
		"/lesson_kyoto.htm": "/lessons",
		"/zumba_japan.htm": "/lessons",
		"/images/Japan_DanceViewMagazine_Feb2012_weblarge.pdf": "/about",
	},
	// Japanese is served at /, English under /en. EmDash stores one entry per language for a translated event.
	// A link's page is fetched once the link is on screen, so it is ready when the tap lands. "hover" did nothing
	// on a phone, which has no hover. Pages come from Cloudflare's store, so the fetches cost little.
	prefetch: { prefetchAll: true, defaultStrategy: "viewport" },
	i18n: {
		defaultLocale: "ja",
		locales: ["ja", "en"],
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		plugins: [tailwindcss(), originalPhotosInDev()],
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			// R2 is not enabled on the preview account yet. Building with EMDASH_NO_MEDIA=1 leaves out the media
			// library (and the bucket binding) so the site can still be deployed; the pages do not use it.
			...(process.env.EMDASH_NO_MEDIA ? {} : { storage: r2({ binding: "MEDIA" }) }),
			// Row editors for the event times and prices, and the page forms' rule: one entry per language, opened
			// straight from the sidebar (src/plugins/page-forms.ts).
			plugins: [
				fieldKitPlugin(),
				{
					id: "page-forms",
					version: "0.3.0",
					entrypoint: fileURLToPath(new URL("./src/plugins/page-forms.ts", import.meta.url)),
					adminEntry: fileURLToPath(new URL("./src/plugins/page-forms-admin.ts", import.meta.url)),
				},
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
