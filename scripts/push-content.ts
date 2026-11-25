/**
 * Adds the dashboard entries that a running site is missing: page texts, prices and contact details
 * that exist in src/data/ but have no entry yet. Existing entries are never changed.
 *
 *   bun scripts/push-content.ts http://localhost:4321
 *   bun scripts/push-content.ts https://example.com     (after `bunx emdash login --url https://example.com`)
 *
 * A seed only fills a new database, so run this after adding a text to the code of a site that is already set up.
 */
import { spawnSync } from "node:child_process";
import { registry } from "../src/content/registry";
import type { Lang } from "../src/data/types";

const url = process.argv[2];
if (!url) throw new Error("Give the site's address, such as http://localhost:4321");

const emdash = (args: string[]) => {
	const run = spawnSync("bunx", ["emdash", ...args, "--url", url, "--json"], { encoding: "utf8" });
	if (run.status !== 0) throw new Error(`emdash ${args.slice(0, 3).join(" ")} failed: ${run.stderr || run.stdout}`);
	return JSON.parse(run.stdout);
};

const slugOf = (key: string) =>
	key
		.replace(/([a-z])([A-Z])/g, "$1-$2")
		.replace(/[^A-Za-z0-9]+/g, "-")
		.toLowerCase();

/** The slugs a collection already holds, read a page at a time. An entry's slug is made from its key. */
function existingSlugs(collection: string) {
	const keys = new Set<string>();
	let cursor: string | undefined;
	do {
		const page = emdash(["content", "list", collection, "--locale", "ja", "--limit", "100", ...(cursor ? ["--cursor", cursor] : [])]);
		for (const item of page.items ?? []) if (item.slug) keys.add(item.slug);
		cursor = page.nextCursor;
	} while (cursor);
	return keys;
}

function create(collection: string, key: string, data: (lang: Lang) => Record<string, unknown>, translated = true) {
	const slug = slugOf(key);
	const ja = emdash(["content", "create", collection, "--locale", "ja", "--slug", slug, "--data", JSON.stringify(data("ja"))]);
	if (translated) {
		emdash(["content", "create", collection, "--locale", "en", "--slug", slug, "--translation-of", ja.id, "--data", JSON.stringify(data("en"))]);
	}
	console.log(`added ${collection}: ${key}`);
}

let added = 0;
const texts = existingSlugs("texts");
for (const leaf of registry.texts) {
	if (texts.has(slugOf(leaf.key))) continue;
	create("texts", leaf.key, (lang) => ({ text: leaf.initial[lang], page: leaf.page, place: leaf.place, key: leaf.key }));
	added++;
}
const prices = existingSlugs("prices");
for (const leaf of registry.prices) {
	if (prices.has(slugOf(leaf.key))) continue;
	create("prices", leaf.key, (lang) => ({
		name: leaf.initial.label[lang],
		amount: leaf.initial.amount,
		...(leaf.initial.note ? { note: leaf.initial.note[lang] } : {}),
		page: leaf.page,
		place: leaf.place,
		key: leaf.key,
	}));
	added++;
}
const details = existingSlugs("details");
for (const leaf of registry.details) {
	if (details.has(slugOf(leaf.key))) continue;
	create("details", leaf.key, () => ({ name: `${leaf.label.ja} / ${leaf.label.en}`, value: leaf.initial, key: leaf.key }), false);
	added++;
}
console.log(added ? `Added ${added} entries.` : "Nothing to add: every text, price and contact detail already has an entry.");
