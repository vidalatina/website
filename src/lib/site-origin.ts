/**
 * The address the site's own links name: canonical links, hreflang, the sitemap, shared pictures and the
 * JSON-LD. It is fixed, not read from the request, because Cloudflare stores each page by its path alone:
 * a page rendered for `workers.dev` is the one visitors to the domain get, and the other way round. Only
 * `astro dev` names its own address, so links there stay on the machine.
 */
export const siteOrigin = "https://vidalatinajapan.com";

export function originOf(url: URL): string {
	return import.meta.env.DEV ? url.origin : siteOrigin;
}
