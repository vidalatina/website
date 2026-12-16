import type { APIContext, MiddlewareNext } from "astro";
import { defineMiddleware } from "astro:middleware";
import { pageLifetime } from "@/lib/page-day";
import { refuseRequest } from "@/plugins/page-guard";

const unavailable = {
	ja: { title: "ただいま表示できません", body: "少し時間をおいて、もう一度お試しください。" },
	en: { title: "This page can't be shown right now", body: "Please try again in a few minutes." },
};

/** Shown instead of a page that stopped half way, so a visitor never gets a blank screen. */
function unavailablePage(lang: "ja" | "en") {
	const text = unavailable[lang];
	return new Response(
		`<!doctype html><html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Vida Latina</title><style>body{margin:0;min-height:100dvh;display:grid;place-content:center;gap:.75rem;padding:1.5rem;background:#160709;color:#f6ecdc;font:1rem/1.6 system-ui,sans-serif;text-align:center}h1{margin:0;font-size:1.5rem;font-weight:500}p{margin:0;opacity:.8}</style></head><body><h1>${text.title}</h1><p>${text.body}</p></body></html>`,
		{ status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "300" } },
	);
}

/**
 * "Duplicate" on a page form's entry, refused before EmDash makes the copy: EmDash asks no plugin first (see
 * page-guard.ts). Answered in EmDash's own error shape, which the dashboard shows, or as a tool error to
 * an agent. It is refused whoever asks: an agent signs in with a token the middleware does not read, and
 * someone not signed in could not duplicate anything anyway.
 */
async function refusedRequest(request: Request, path: string): Promise<Response | undefined> {
	if (request.method !== "POST") return undefined;
	const isMcp = path.replace(/\/$/, "") === "/_emdash/api/mcp";
	const body = isMcp ? await request.clone().json().catch(() => undefined) : undefined;
	const reason = refuseRequest(request.method, path, body);
	if (!reason) return undefined;
	const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
	if (isMcp) {
		const id = (body as { id?: unknown }).id ?? null;
		const result = { content: [{ type: "text", text: reason }], isError: true };
		return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), { headers });
	}
	return new Response(JSON.stringify({ error: { code: "PAGE_FORM_DUPLICATE", message: reason } }), { status: 409, headers });
}

export const onRequest = defineMiddleware(pages);

/** Pages are read to the end before they are kept or shown; the admin and files are not pages. */
async function pages(context: APIContext, next: MiddlewareNext): Promise<Response> {
	const path = context.url.pathname;
	if (path.startsWith("/_emdash/api/")) {
		const refused = await refusedRequest(context.request, path);
		if (refused) return refused;
	}
	const isPage =
		context.request.method === "GET" && ((!path.startsWith("/_") && !/\.[a-z0-9]+$/i.test(path)) || path === "/sitemap.xml");
	if (!isPage) return next();
	// A page has one address, without a slash at its end: "/lessons/" moves to "/lessons" for good, so search
	// engines and the page store keep one copy. The dashboard and files are not pages and are left alone.
	// An address that starts with two slashes is left to be "not found": without its last slash it would read as
	// another site's.
	if (path.length > 1 && path.endsWith("/") && !path.startsWith("//")) {
		return new Response(null, { status: 301, headers: { Location: `${path.replace(/\/+$/, "")}${context.url.search}` } });
	}

	return wholePage(context, await next());
}

/** A rendered page read to the end: one that arrives cut off is neither kept nor shown. */
async function wholePage(context: APIContext, response: Response): Promise<Response> {
	if (response.status !== 200 || !response.headers.get("content-type")?.includes("text/html")) return response;
	// Cloudflare keeps a rendered page for visitors (see `routeRules` in astro.config.mjs). A page whose
	// rendering failed part way, say because the database refused a read, arrives cut off with status 200.
	// It is read to the end here, so that such a page is neither kept nor shown.
	let html = "";
	try {
		html = await response.text();
	} catch (error) {
		console.error("The page could not be rendered to the end.", error);
	}
	if (!html.trimEnd().endsWith("</html>")) {
		context.cache.set(false);
		const path = context.url.pathname;
		return unavailablePage(path === "/en" || path.startsWith("/en/") ? "en" : "ja");
	}
	const page = new Response(html, response);
	// Set the deadline once, after rendering. Never re-enable a page that opted out.
	const day = context.locals.scheduleDay;
	const left = day ? pageLifetime(day) : undefined;
	if (left === 0) {
		context.cache.set(false);
		page.headers.set("Cache-Control", "no-store");
		return page;
	}
	const maxAge = context.cache.options.maxAge;
	if (left !== undefined && context.cache.enabled && maxAge !== undefined) {
		context.cache.set({ maxAge: Math.min(maxAge, left), swr: 0 });
	}
	// The browser may keep a visitor's page for five minutes. Links fetch the next page ahead
	// (`prefetch` in astro.config.mjs), and without this the browser fetched it again on the tap.
	// Browsers count Cloudflare's `Age` against the five minutes, so a page stored for longer is
	// still fetched again on the tap (from the store, which is fast). `stale-while-revalidate`
	// would cover it in Chrome only: WebKit ignores it.
	// Cloudflare's own store follows its own header, set by `routeRules`. A visitor can see a
	// page published in the last five minutes late; a reload asks for it afresh.
	// An editor's page (EmDash keeps it out of the store) is never kept by the browser either.
	if (!context.locals.user) page.headers.set("Cache-Control", `public, max-age=${Math.min(300, left ?? 300)}`);
	return page;
}
