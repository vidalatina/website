/**
 * One "Page texts" item in the dashboard's sidebar, in place of the nine page forms (`page_home` and the
 * rest, hidden from the sidebar by `hidden` in `scripts/seed-content.ts`). It sits in the "Pages" folder
 * with "Contact details": a plugin's page joins Content only through a folder that holds a visible collection.
 *
 * Each page form holds exactly one entry per language, but EmDash shows any collection as a list with an
 * "Add New" button, which invites a second Home page. This page lists the forms instead, with one link per
 * language that opens the entry's editor straight away. The forms stay reachable by URL, API and MCP, and
 * the breadcrumb above a page's editor still leads to that list screen: EmDash draws "Add New" on every
 * list. So the hooks below keep the rule itself (see page-guard.ts): a second entry in a language is
 * refused with a reason the editor reads, the page's own entry cannot be trashed, and a copy made with
 * "Duplicate" cannot be published.
 *
 * A native plugin (it runs in the site's own Worker), registered in `astro.config.mjs` (keep its id and version in step). Its page is Block Kit,
 * answered by the `admin` route below.
 */
import type { PluginContext, RouteContext } from "emdash";
import { ContentSaveRejectedError, definePlugin } from "emdash";
import { registry } from "../content/registry";
import { isPageForm, mayTrash, type PageEntry, refuseNew, refusePublish } from "./page-guard";

const id = "pages-menu";
const version = "0.1.0";

/** The forms' Japanese names, as the site's menu has them; the registry's labels are English. */
const japanese: Record<string, string> = {
	home: "ホーム",
	schedule: "スケジュール",
	lessons: "レッスンと料金",
	events: "イベント",
	rental: "会場貸出",
	about: "私たちについて",
	access: "アクセス・お問い合わせ",
	"first-time": "はじめての方へ",
	site: "共通の文章",
};

type Listed = { id: string; locale?: string | null };

async function page(ctx: RouteContext) {
	const blocks: unknown[] = [
		{ type: "header", text: "ページの文章 / Page texts" },
		{
			type: "context",
			text: "各ページの文章です。日本語と英語は別々に保存・公開します。サイトのページ上で文章をクリックして書きかえることもできます。 / The texts of each page. Japanese and English are saved and published separately. You can also click a text on the site's page and type over it.",
		},
	];
	for (const form of registry.forms) {
		const listed = ctx.content ? ((await ctx.content.list(form.collection, { limit: 10 })).items as Listed[]) : [];
		const links = (["ja", "en"] as const).flatMap((locale) => {
			const entry = listed.find((item) => (item.locale ?? "ja") === locale);
			return entry
				? [
						{
							type: "link",
							label: locale === "ja" ? "日本語" : "English",
							target: { kind: "content", collection: form.collection, id: entry.id, locale },
							appearance: locale === "ja" ? "primary" : "secondary",
						},
					]
				: [];
		});
		blocks.push({ type: "divider" }, { type: "section", text: `${japanese[form.page] ?? form.label} / ${form.label}` });
		blocks.push(links.length ? { type: "actions", elements: links } : { type: "context", text: "入力欄がまだありません / No entry yet" });
	}
	return { blocks };
}

/** A page form's entries, in both languages, drafts included. It holds two; ten leaves room for copies. */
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
				const reason = refuseNew(await entriesOf(ctx, event.collection), event.locale);
				if (reason) throw new ContentSaveRejectedError(reason);
			},
			"content:beforeDelete": async (event, ctx) => {
				if (event.permanent || !isPageForm(event.collection)) return;
				return mayTrash(await entriesOf(ctx, event.collection), event.id);
			},
			"content:beforePublish": async (event, ctx) => {
				const id = event.content.id;
				if (!isPageForm(event.collection) || typeof id !== "string") return;
				const reason = refusePublish(await entriesOf(ctx, event.collection), id);
				if (reason) return { cancel: true, reason };
			},
		},
		admin: { pages: [{ path: "/", label: "Page texts", icon: "file-text", group: "Pages" }] },
		routes: {
			admin: { permission: "content:edit_any", handler: page },
		},
	});
}

export default createPlugin;
