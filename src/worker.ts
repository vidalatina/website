/**
 * The Worker's entry (`entrypoint` in cloudflare.config.ts): EmDash's Worker, as its Cloudflare guide sets it up,
 * with the cache on (`exports` in cloudflare.config.ts). Workers Cache answers a stored page before the Worker runs,
 * in the data centre the visitor reached. That matters: `placement` runs the Worker near Tokyo, so anything that ran
 * code before the store (the gateway entrypoint this file had in December 2026) sent every visitor from Osaka
 * to Tokyo and back first, about 25 ms on every stored page.
 *
 * Workers Cache keys a page by its path and query string and ignores the zone's Cache Rules. A page asked for
 * with tracking parameters (src/lib/cache-key.ts) is not in the store under that key, so the Worker asks itself
 * for the page without them, through `ctx.exports`, which goes through the same store: a stored page comes back
 * without rendering. That answer is not stored under the visitor's key (`Cloudflare-CDN-Cache-Control: no-store`),
 * since the inner one may not carry its tags for the purge, and each click's `fbclid` would be a copy of its own.
 * A redirect gets the parameters back, so the campaign is still counted.
 *
 * The Cron Trigger, the purge after a scheduled publish (`emdashInvalidateCache`) and co-editing sockets are
 * EmDash's own: publishing and the cron both run in this entrypoint, so their purges reach its store.
 *
 * `/_version` answers the id of the Worker version that runs, never stored. Workers Cache keeps a store per
 * version, so the store fill after a deploy (aws/fill-store.yaml) waits until Japan answers with the new one;
 * filled earlier, the pages would go into the old version's store.
 *
 * Every answer leaves without EmDash's `Server-Timing` header (src/lib/server-timing.ts), so the pages stored
 * after a deploy carry none; it stays for a signed-in editor's unstored answers, and in `astro dev`.
 */
import { EmDashWorker } from "@emdash-cms/cloudflare/worker";
import { withoutTrackingParams, withTrackingParams } from "@/lib/cache-key";
import { withoutServerTiming } from "@/lib/server-timing";

export { EmDashRoom, EmDashRoomSite, PluginBridge } from "@emdash-cms/cloudflare/worker";

type Self = { fetch(request: Request): Promise<Response> };

const VERSION_PATH = "/_version";

export default class Site extends EmDashWorker {
	override async fetch(request: Request): Promise<Response> {
		const response = await this.serve(request);
		return import.meta.env.DEV ? response : withoutServerTiming(response, request.headers.get("Cookie"));
	}

	private async serve(request: Request): Promise<Response> {
		// Only GET and HEAD are stored; a socket is never stored.
		if ((request.method !== "GET" && request.method !== "HEAD") || request.headers.has("Upgrade")) {
			return super.fetch(request);
		}
		const requested = new URL(request.url);
		if (requested.pathname === VERSION_PATH) {
			return new Response(`${this.env.WORKER_VERSION.id}\n`, {
				headers: { "Content-Type": "text/plain", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
			});
		}
		const { url, tracking } = withoutTrackingParams(requested);
		if (tracking.length === 0) return super.fetch(request);

		const self = (this.ctx.exports as unknown as { default: Self }).default;
		const page = await self.fetch(new Request(url, request));
		const response = new Response(page.body, page);
		response.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
		response.headers.delete("Cache-Tag");
		const location = response.headers.get("Location");
		if (location) response.headers.set("Location", withTrackingParams(location, tracking, requested.origin));
		return response;
	}
}
