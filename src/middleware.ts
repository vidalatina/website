import { defineMiddleware } from "astro:middleware";
import { syncContent } from "@/content/sync";

/** Pages read their texts, prices and contact details from the dashboard; the admin and files do not. */
export const onRequest = defineMiddleware(async (context, next) => {
	const path = context.url.pathname;
	const isPage = context.request.method === "GET" && !path.startsWith("/_") && !/\.[a-z0-9]+$/i.test(path);
	// Someone signed in to the dashboard sees their edits at once; visitors within half a minute.
	const signedIn = /(?:^|;\s*)astro-session=/.test(context.request.headers.get("cookie") ?? "");
	if (isPage) await syncContent({ fresh: signedIn });
	return next();
});
