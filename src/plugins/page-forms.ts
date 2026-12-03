/**
 * The page forms (`page_home` and the rest) hold one entry per language. EmDash has no form of that kind
 * yet, so this native plugin (it runs in the site's own Worker, registered in `astro.config.mjs`) keeps
 * the rule in two places:
 * - on the server, its hooks refuse a second entry and the trashing of a page's entry, in the dashboard,
 *   through the API and through MCP alike (see page-guard.ts). EmDash runs no plugin hook before
 *   "Duplicate", so the site's middleware refuses that one;
 * - in the dashboard, its script (`page-forms-admin.ts`) opens a form's entry instead of its list and
 *   hides "Add New" and the way back to the list.
 *
 * Keep its id and version in step with `astro.config.mjs`.
 */
import type { PluginContext } from "emdash";
import { ContentSaveRejectedError, definePlugin } from "emdash";
import { isPageForm, type PageEntry, refuseNew } from "./page-guard";

const id = "page-forms";
const version = "0.3.0";

/** A page form's entries, in both languages, drafts included. It holds two. */
async function entriesOf(ctx: PluginContext, collection: string): Promise<PageEntry[]> {
	return ctx.content ? (await ctx.content.list(collection, { limit: 10 })).items : [];
}

export function createPlugin() {
	return definePlugin({
		id,
		version,
		// Reading lists the entries; `content:write` is what a save hook asks for, and the plugin writes nothing.
		capabilities: ["content:read", "content:write", "hooks.content-policy:register"],
		hooks: {
			"content:beforeSave": async (event, ctx) => {
				if (!event.isNew || !isPageForm(event.collection)) return;
				const reason = refuseNew(await entriesOf(ctx, event.collection), event.locale, event.translationOf);
				if (reason) throw new ContentSaveRejectedError(reason);
			},
			// A page's entry stays: the page would show the wording in the code without it. Removing one for
			// good (from the trash) is not asked about, since nothing gets there.
			"content:beforeDelete": async (event) => {
				if (!event.permanent && isPageForm(event.collection)) return false;
			},
		},
	});
}

export default createPlugin;
