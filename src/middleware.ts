import { defineMiddleware } from "astro:middleware";
import { syncContent } from "@/content/sync";

/** Pages read their texts, prices and contact details from the dashboard; the admin and files do not. */
export const onRequest = defineMiddleware(async (context, next) => {
	const path = context.url.pathname;
	const isPage = context.request.method === "GET" && !path.startsWith("/_") && !/\.[a-z0-9]+$/i.test(path);
	if (!isPage) return next();

	// Someone signed in to the dashboard sees their edits at once; visitors within half a minute.
	const signedIn = /(?:^|;\s*)astro-session=/.test(context.request.headers.get("cookie") ?? "");
	const editing = !!context.locals.user && context.cookies.get("emdash-edit-mode")?.value === "true";
	if (!editing) {
		await syncContent({ fresh: signedIn });
		return next();
	}

	// An editor in edit mode also sees edits that are not published yet. The content is shared by all
	// requests, so the page is rendered to the end and the published content is put back straight after.
	await syncContent({ drafts: true });
	try {
		const response = await next();
		const body = await response.arrayBuffer();
		return new Response(body, response);
	} finally {
		await syncContent({ restore: true });
	}
});
