/**
 * Lists the page texts and lists an editor has emptied in a site's dashboard: what the studio no longer
 * wants on its pages. The pages already leave them out; this is the list of code that can go with them
 * (the text in `src/data/`, and the element or section that showed it).
 *
 *   bun scripts/emptied.ts http://localhost:4321
 *   bun scripts/emptied.ts https://vidalatinajapan.com     (after `bunx emdash login --url https://vidalatinajapan.com`)
 *
 * A text is emptied when its field holds "" (a field with nothing stored, null, is one push-content has
 * not filled yet, and is not listed), and a list when it holds no rows. It reads each entry as the
 * dashboard has it, unpublished changes included.
 */
import { registry } from "../src/content/registry";
import { siteClient } from "./site-client";

const address = process.argv[2];
if (!address) throw new Error("Give the site's address, such as http://localhost:4321");
const api = siteClient(new URL(address).origin);

/** Where a text's starting wording lives in the code, from its key: copy.home.about.body is in copy.ts. */
const fileOf = (key: string) =>
	key.startsWith("copy.") ? "src/data/copy.ts" : key.startsWith("views.") ? "src/data/view-texts.ts" : key.startsWith("site.") ? "src/data/site.ts" : "src/data/";

type Entry = { data: Record<string, unknown> };

async function entry(collection: string, locale: "ja" | "en"): Promise<Entry | undefined> {
	const page = await api.list(collection, { locale, limit: 10 });
	const listed = page.items[0];
	if (!listed) return undefined;
	const item = await api.get(collection, listed.id);
	return { data: (item.data ?? {}) as Record<string, unknown> };
}

let count = 0;
for (const form of registry.forms) {
	const ja = await entry(form.collection, "ja");
	const en = await entry(form.collection, "en");
	const found: string[] = [];
	for (const leaf of form.fields) {
		const emptied = (got: Entry | undefined) => {
			const value = got?.data[leaf.field];
			if ("columns" in leaf) return Array.isArray(value) && value.length === 0;
			return typeof value === "string" && !value.trim();
		};
		const langs = (["ja", "en"] as const).filter((lang) => emptied(lang === "ja" ? ja : en));
		if (!langs.length) continue;
		// A list is one value for both entries, so it is emptied in both or neither.
		const which = "columns" in leaf || langs.length === 2 ? "both languages" : langs[0] === "ja" ? "Japanese only" : "English only";
		found.push(`  ${leaf.label.ja} / ${leaf.label.en} (${"columns" in leaf ? "list" : "text"}, ${which})\n    ${leaf.key} in ${fileOf(leaf.key)}`);
	}
	if (!found.length) continue;
	count += found.length;
	console.log(`${form.label} (${form.collection})\n${found.join("\n")}\n`);
}
console.log(count ? `${count} emptied in ${address}.` : `Nothing is emptied in ${address}.`);
