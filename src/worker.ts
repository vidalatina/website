/**
 * The Worker's entry (`main` in wrangler.jsonc). Two entrypoints:
 *
 * - `Site` is EmDash's Worker, as its Cloudflare guide sets it up: it renders the pages, and Workers Cache
 *   stores what it renders (`exports` in wrangler.jsonc). A publish in the dashboard runs in it, so its purge
 *   reaches the stored pages: a purge only reaches the store of the entrypoint it runs in.
 * - The default export, a gateway in front of it, with no store of its own. Workers Cache keys a page by its
 *   path and query string and ignores the zone's Cache Rules, so the gateway is the only place to shape the
 *   key: it takes the tracking parameters off (src/lib/cache-key.ts) and asks `Site` for the page without
 *   them. A visitor from an ad, a post or a newsletter then gets the stored page, and a stored page never
 *   carries one visitor's campaign to the next. A redirect gets them back, so the campaign is still counted.
 *   https://developers.cloudflare.com/workers/cache/cache-keys/#custom-cache-keys
 *
 * The Cron Trigger runs in the gateway (it extends `EmDashWorker` for it). After a scheduled publish EmDash
 * clears pages through the default entrypoint's `emdashInvalidateCache`, which the gateway hands to `Site`.
 */
import { EmDashWorker, handleRoomUpgrade } from "@emdash-cms/cloudflare/worker";
import { withoutTrackingParams, withTrackingParams } from "@/lib/cache-key";

export { EmDashRoom, EmDashRoomSite, PluginBridge } from "@emdash-cms/cloudflare/worker";

/** Renders the site. Its responses are stored by Workers Cache. */
export class Site extends EmDashWorker {}

type SiteStub = { fetch(request: Request): Promise<Response>; emdashInvalidateCache(tags: string[]): Promise<void> };

export default class Gateway extends EmDashWorker {
	private get site() {
		return (this.ctx.exports as unknown as { Site: SiteStub }).Site;
	}

	override async fetch(request: Request): Promise<Response> {
		// A co-editing room's socket goes straight to its Durable Object, as EmDash's own fetch does.
		const upgrade = handleRoomUpgrade(request, this.env);
		if (upgrade) return upgrade;
		// Only GET and HEAD are stored; nothing else is touched.
		if (request.method !== "GET" && request.method !== "HEAD") return this.site.fetch(request);

		const requested = new URL(request.url);
		const { url, tracking } = withoutTrackingParams(requested);
		if (tracking.length === 0) return this.site.fetch(request);

		const response = await this.site.fetch(new Request(url, request));
		const location = response.headers.get("Location");
		if (!location) return response;
		const redirect = new Response(response.body, response);
		redirect.headers.set("Location", withTrackingParams(location, tracking, requested.origin));
		return redirect;
	}

	override async emdashInvalidateCache(tags: string[]) {
		await this.site.emdashInvalidateCache(tags);
	}
}
