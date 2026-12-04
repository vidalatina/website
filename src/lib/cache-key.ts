/**
 * Query parameters that ad, social and email platforms add to links: Instagram and Facebook (`fbclid`,
 * `igshid`), Google (`gclid`, `gbraid`, `srsltid`…), newsletters (`utm_*`, `mc_*`) and the rest. No page
 * reads them. Cloudflare stores a page by its path and query string, so each campaign click, with its own
 * value, would miss the store and render the page again. The gateway in src/worker.ts takes them off
 * before the page is asked for, so they are neither in the store's key nor in the rendered page.
 */
const TRACKING_PARAMS = new Set([
	"_gl",
	"dclid",
	"fbclid",
	"gad_campaignid",
	"gad_source",
	"gbraid",
	"gclid",
	"igshid",
	"li_fat_id",
	"mc_cid",
	"mc_eid",
	"msclkid",
	"srsltid",
	"ttclid",
	"twclid",
	"wbraid",
	"yclid",
]);

export function isTrackingParam(name: string) {
	return name.startsWith("utm_") || TRACKING_PARAMS.has(name);
}

/** `url` without its tracking parameters, and the parameters it had, in order. The same `url` when it had none. */
export function withoutTrackingParams(url: URL): { url: URL; tracking: [string, string][] } {
	const params = [...url.searchParams];
	const tracking = params.filter(([name]) => isTrackingParam(name));
	if (tracking.length === 0) return { url, tracking };
	const stripped = new URL(url);
	stripped.search = new URLSearchParams(params.filter(([name]) => !isTrackingParam(name))).toString();
	return { url: stripped, tracking };
}

/**
 * A redirect's `Location` with the tracking parameters put back, so a campaign keeps its attribution through
 * the site's own redirects (a page address with a slash at its end, say). Only a location on the same site
 * gets them: a path, or a whole address at `origin`. Any other location is left as it is, and so is the
 * form it was written in.
 */
export function withTrackingParams(location: string, tracking: [string, string][], origin: string) {
	if (tracking.length === 0 || location.startsWith("//")) return location;
	const isPath = location.startsWith("/");
	let url: URL;
	try {
		url = new URL(location, origin);
	} catch {
		return location;
	}
	if (url.origin !== new URL(origin).origin) return location;
	for (const [name, value] of tracking) url.searchParams.append(name, value);
	return isPath ? url.pathname + url.search + url.hash : url.href;
}
