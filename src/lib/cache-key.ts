/**
 * Query parameters that ad, social and email platforms add to links: Instagram and Facebook (`fbclid`,
 * `igshid`), Google (`gclid`, `gbraid`, `srsltid`…), newsletters (`utm_*`, `mc_*`) and the rest. No page
 * reads them. Cloudflare stores a page by its path and query string, so each campaign click, with its own
 * value, would miss the store and render the page again. src/worker.ts asks itself for the page without
 * them, so they are neither in the store's key nor in the rendered page.
 *
 * `photo` goes with them, though no campaign adds it: a gallery keeps its open photo in the address
 * (`?photo=<id>`, src/lib/photo-in-url.ts) so it is still open after EmDash's toolbar loads the page again,
 * and only the browser reads it. The page is the same with any photo open, so it is stored once.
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
	"photo",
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
	// The store keys the query as it is written, so the other pieces keep their bytes (`_edit`, `%20`, `~`): only the
	// tracking ones are cut out. Each non-empty piece between `&`s is one of `params`, in order.
	const names = params.map(([name]) => name).values();
	const query = url.search
		.slice(1)
		.split("&")
		.filter((piece) => piece === "" || !isTrackingParam(names.next().value ?? ""))
		.join("&");
	const stripped = new URL(url);
	stripped.search = query && `?${query}`;
	return { url: stripped, tracking };
}

/**
 * A redirect's `Location` with the tracking parameters put back, so a campaign keeps its attribution through
 * the site's own redirects (a page address with a slash at its end, say). Only a location on the same site
 * gets them: a path, or a whole address at `origin`. Any other location is left as it is, and so is the
 * form it was written in.
 */
export function withTrackingParams(location: string, tracking: [string, string][], origin: string) {
	const isPath = /^\/(?![/\\])/.test(location);
	if (tracking.length === 0 || !(isPath || /^[a-z][a-z\d+.-]*:\/\//i.test(location))) return location;
	let url: URL;
	try {
		url = new URL(location, origin);
	} catch {
		return location;
	}
	if (url.origin !== new URL(origin).origin) return location;
	// Added after the query as it is written, so the page keeps its store key.
	const added = new URLSearchParams(tracking).toString();
	url.search = url.search ? `${url.search}&${added}` : added;
	return isPath ? url.pathname + url.search + url.hash : url.href;
}
