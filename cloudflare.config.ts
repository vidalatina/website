import { bindings, defineConfig, exports, triggers } from "cf/config";

/**
 * The Worker's Cloudflare settings, read by `astro dev`, `astro build` and `cf deploy`. Kept here, not in the
 * dashboard: a deploy replaces the dashboard's settings with these.
 */
export default defineConfig({
	// The studio's own Cloudflare account, so a deploy never lands in a personal one.
	accountId: "3093595b67d33d40e2cde2a13fcf5b97",
	worker: {
		name: "vidalatina",
		// 2026-08-04 or later is what @astrojs/cloudflare 15 needs; Node.js APIs are on by default from it.
		compatibilityDate: "2026-08-04",
		// src/worker.ts: EmDash's Worker, with the Workers Cache in front of it.
		entrypoint: "./src/worker.ts",
		// The studio's domain, attached to this Worker on every deploy. A deploy from CI does not replace another
		// DNS record for it, so the domain must have none but the Worker's. www is not the Worker's: a Redirect
		// Rule in the zone sends it to the bare domain before any Worker runs.
		domains: ["vidalatinajapan.com"],
		// The site answers at its domain only. workers.dev served it while editors moved their sign-in to the
		// domain (a passkey works only where it was made). Preview URLs stay off: a preview would share the live
		// database and bucket.
		workersDev: false,
		previewUrls: false,
		// The database runs in Japan (D1 "APAC"). Without this, Cloudflare sometimes ran the Worker in Seattle
		// for visitors in Japan, and every query then crossed the Pacific: an admin read took 590 ms instead
		// of 90 ms. Tokyo measured slightly faster than Osaka.
		placement: { region: "aws:ap-northeast-1" },
		// Workers Paid allows up to 30 s of CPU per request. The heaviest request seen uses about 0.3 s, so this
		// stops a runaway one well before it costs anything.
		limits: { cpuMs: 2000 },
		// Logs and traces (with D1 queries) are kept for a few days; Issues groups the errors.
		observability: {
			enabled: true,
			headSamplingRate: 1,
			logs: { enabled: true, invocationLogs: true },
			traces: { enabled: true },
			issues: { enabled: true },
		},
		// Workers Cache stores the pages the Worker renders (`cacheCloudflare()` in astro.config.mjs) and answers
		// them before the Worker runs, in the data centre the visitor reached, so a stored page never pays for
		// `placement`. Tracking parameters are taken out of the key in src/worker.ts.
		cache: { enabled: true },
		// General maintenance cron trigger
		triggers: [triggers.scheduled({ schedule: "* * * * *" })],
		env: {
			DB: bindings.d1({ name: "vidalatina", id: "a953c6b1-b173-4f03-bf5c-0d90ae1eae21" }),
			SESSION: bindings.kv({ id: "49b158e2f9fa4f51a7ff45e90324a673" }),
			MEDIA: bindings.r2({ name: "vidalatina-media" }),
			// Co-editing rooms, one Durable Object per entry being edited. EmDash finds them by this name.
			EMDASH_ROOMS: bindings.durableObject({ worker: "vidalatina", exportName: "EmDashRoom" }),
			// The pages' pictures are resized by the zone's Image Transformations (`imageService: "cloudflare"` in
			// astro.config.mjs), and the adapter then adds no Images binding of its own. EmDash's `/_image` route
			// still uses it for the dashboard's media thumbnails; without it, they would load the full-size originals.
			IMAGES: bindings.images({}),
			// The id of the version that runs, answered at /_version (src/worker.ts) so the store fill after a deploy
			// can wait for it. Not named CF_VERSION_METADATA, which Astro's cache provider would read to tag pages by
			// version.
			WORKER_VERSION: bindings.versionMetadata(),
		},
		exports: {
			EmDashRoom: exports.durableObject({ storage: "sqlite" }),
			default: exports.worker({ cache: { enabled: true } }),
		},
	},
});
