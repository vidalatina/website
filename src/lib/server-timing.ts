/**
 * EmDash's middleware writes a `Server-Timing` header on every answer (setup, database time and query count,
 * render time), and EmDash 1.7 has no setting to turn it off. Workers Cache stores it with the page, so a stored
 * page replays the timings of the visit that rendered it: of no use to a visitor, and stale. Workers Observability
 * keeps what debugging needs. `src/worker.ts` takes it off every answer it gives.
 *
 * It stays on an answer for someone signed in to the dashboard, as far as can be told without asking the database:
 * the request carries the session cookie, and the answer is not one Cloudflare stores. Every answer the site
 * renders says which in `Cloudflare-CDN-Cache-Control` (Astro's Cloudflare adapter writes `no-store` on one that
 * names no cache rule; EmDash and the middleware opt a signed-in user's page out), so timings kept for one person
 * never reach the store and other visitors. Someone who makes up the cookie sees the timings of their own visit,
 * which hold no secret. `astro dev` keeps them always (`import.meta.env.DEV` in the Worker).
 */

const HEADER = "Server-Timing";

/** EmDash's default session cookie (`sessionCookieName`, not set in astro.config.mjs). */
const SESSION_COOKIE = "astro-session";

const UNSTORED = /\b(?:no-store|private)\b/i;

export function hasSessionCookie(cookie: string | null): boolean {
	if (!cookie) return false;
	return cookie.split(";").some((pair) => pair.trim().startsWith(`${SESSION_COOKIE}=`));
}

/** Whether Cloudflare's store would keep this answer: anything but an explicit `no-store` or `private`. */
export function isStorable(response: Response): boolean {
	return !UNSTORED.test(response.headers.get("Cloudflare-CDN-Cache-Control") ?? "");
}

/** The answer without `Server-Timing`, unless it is for a signed-in editor and not stored (see above). */
export function withoutServerTiming(response: Response, cookie: string | null): Response {
	if (!response.headers.has(HEADER) || response.status === 101) return response;
	if (hasSessionCookie(cookie) && !isStorable(response)) return response;
	// An answer from fetch or the store has headers that cannot change: copy it first.
	const copy = new Response(response.body, response);
	copy.headers.delete(HEADER);
	return copy;
}
