import { defineMiddleware } from "astro:middleware";
import { stripMarks } from "@/content/marks";
import { syncContent } from "@/content/sync";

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

/** Pages read their texts, prices and contact details from the dashboard; the admin and files do not. */
export const onRequest = defineMiddleware(async (context, next) => {
	const path = context.url.pathname;
	const isPage = context.request.method === "GET" && !path.startsWith("/_") && !/\.[a-z0-9]+$/i.test(path);
	if (!isPage) return next();

	const editing = !!context.locals.user && context.cookies.get("emdash-edit-mode")?.value === "true";
	if (!editing) {
		// Without the dashboard the page shows the wording in the code. That is fine to show, not to keep.
		if (!(await syncContent())) context.cache?.set(false);
		const response = await next();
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
			context.cache?.set(false);
			return unavailablePage(path === "/en" || path.startsWith("/en/") ? "en" : "ja");
		}
		// The content is shared by all requests, so a page rendered while an editor's page was being rendered
		// could carry that page's marks (see marks.ts). They draw nothing, but they are not for visitors.
		return new Response(stripMarks(html), response);
	}

	// An editor in edit mode also sees edits that are not published yet. The content is shared by all
	// requests, so the page is rendered to the end and the published content is put back straight after.
	// EmDash keeps a page rendered for a signed-in editor out of the pages Cloudflare keeps.
	await syncContent({ drafts: true });
	try {
		const response = await next();
		const body = await response.arrayBuffer();
		return new Response(body, response);
	} finally {
		await syncContent({ restore: true });
	}
});
