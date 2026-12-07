import { getPublicPluginApiRouteHandler, type PublicPluginRuntimeLocals } from "emdash/plugin-utils";
import { formIds } from "@/components/vl/contact/plugin";
import { liveSiteKey, testKeys } from "@/components/vl/contact/turnstile";
import type { Lang } from "@/data/types";

/**
 * The Turnstile site key the access page's form uses: the one in the forms plugin's settings, which
 * scripts/push-contact-forms.ts sets beside the secret it checks tokens with (Cloudflare's test keys on a local site,
 * the "Contact form" widget's on the live one), so the page and the plugin always agree, as the plugin's own form
 * does (its FormEmbed.astro). Read through the plugin's public `definition` route, in process. When that cannot be
 * read (the form does not exist yet), the key in code.
 */
export async function contactSiteKey(locals: PublicPluginRuntimeLocals, url: URL, lang: Lang): Promise<string> {
	const fallback = import.meta.env.DEV ? testKeys.site : liveSiteKey;
	const handle = getPublicPluginApiRouteHandler(locals);
	if (!handle) return fallback;
	try {
		const request = new Request(new URL("/_emdash/api/plugins/emdash-forms/definition", url), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ id: formIds[lang] }),
		});
		const answer = (await handle("emdash-forms", "POST", "/definition", request)) as
			| { success?: boolean; data?: { _turnstileSiteKey?: string | null } }
			| undefined;
		const key = answer?.success === true ? answer.data?._turnstileSiteKey : undefined;
		return typeof key === "string" && key ? key : fallback;
	} catch {
		return fallback;
	}
}
