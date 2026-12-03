/**
 * Moves the lists that held both languages in one entry (`name_ja` and `name_en` side by side) to the way
 * EmDash is built: a Japanese entry and its English translation, each with its own `name`. The values both
 * languages share (an amount, a date, a photo) stay shared fields, which EmDash copies on publish.
 *
 * Run once per site, in this order:
 *
 *   bun scripts/migrate-translations.ts <site>          adds the new fields, fills them, adds the translations
 *   bun scripts/push-content.ts <site>                  form names, labels and order, as for any change
 *   (deploy the code that reads the new fields)
 *   bun scripts/migrate-translations.ts <site> --drop   removes the old fields
 *
 * Name lists after the address to move only those (`… <site> prices photos`). It must run before
 * push-content: that adds the English entries a keyed list is missing, with the wording in the code, and
 * this would then find them there and leave the studio's English out.
 *
 * Until `--drop`, the old fields stay, so the code that reads them keeps working while the new code is on
 * its way. Nothing an editor wrote is changed: their wording is copied into the new fields, and a field
 * already filled is left alone, so it can be run again. An entry with unpublished changes is left out,
 * since publishing it would publish those changes: publish or discard them, then run again. Trashed
 * entries are not moved; `--drop` takes their old wording with it.
 */
import { readFileSync } from "node:fs";
import { siteClient } from "./site-client";

/** Each list and its texts, which were `<text>_ja` and `<text>_en` and become `<text>`, one per entry. */
const lists: Record<string, string[]> = {
	faq: ["question", "answer"],
	prices: ["name", "note"],
	photos: ["alt"],
	regular_nights: ["title", "note"],
	calendar_changes: ["note"],
};

const args = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const [url, ...named] = args;
if (!url) throw new Error("Give the site's address, such as http://localhost:4321");
const unknown = named.filter((name) => !lists[name]);
if (unknown.length) throw new Error(`Not a list this moves: ${unknown.join(", ")}. The lists are ${Object.keys(lists).join(", ")}.`);
const drop = process.argv.includes("--drop");
const api = siteClient(new URL(url).origin);

const seed = JSON.parse(readFileSync(new URL("../seed/seed.json", import.meta.url), "utf8")) as {
	collections: { slug: string; fields: (Record<string, unknown> & { slug: string; required?: boolean })[] }[];
};

type Item = Awaited<ReturnType<typeof api.get>>;
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const pending = (item: Item) => !!item.draftRevisionId && item.draftRevisionId !== item.liveRevisionId;

/** A small site on a free plan refuses a request now and then; the same request passes a moment later. */
async function patiently<T>(what: string, run: () => Promise<T>): Promise<T> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await run();
		} catch (error) {
			const refused = error instanceof Error && /invalid|validation|not found|forbidden|unauthor|conflict|already|required/i.test(error.message);
			if (refused || attempt >= 6) throw new Error(`${what} failed: ${error instanceof Error ? error.message : error}`);
			await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
		}
	}
}

/** Every entry of a list in one language, read whole. */
async function entriesIn(collection: string, locale: string): Promise<Item[]> {
	const found: Item[] = [];
	let cursor: string | undefined;
	do {
		const page = await patiently(`list ${collection}`, () => api.list(collection, { locale, limit: 100, cursor }));
		for (const listed of page.items) found.push(await patiently(`read ${collection}/${listed.slug}`, () => api.get(collection, listed.id)));
		cursor = page.nextCursor;
	} while (cursor);
	return found;
}

let failed = false;
for (const [collection, texts] of Object.entries(lists)) {
	if (named.length && !named.includes(collection)) continue;
	const form = await patiently(`read ${collection}`, () => api.collection(collection));
	const has = (field: string) => form.fields.some((found) => found.slug === field);
	const old = texts.flatMap((field) => [`${field}_ja`, `${field}_en`]).filter(has);
	if (!old.length) {
		console.log(`${collection}: already moved.`);
		continue;
	}
	const ja = await entriesIn(collection, "ja");
	const en = new Map((await entriesIn(collection, "en")).map((item) => [item.translationGroup, item]));

	if (drop) {
		// Only once every entry has been moved: its Japanese filled, and its English entry made.
		const unmoved = ja.filter(
			(item) =>
				texts.some((field) => text(item.data[`${field}_ja`]) && !text(item.data[field])) || !en.has(item.translationGroup),
		);
		if (unmoved.length) {
			console.log(`${collection}: not dropped, ${unmoved.length} entries are not moved yet (${unmoved.map((item) => item.slug).join(", ")}). Run without --drop first.`);
			failed = true;
			continue;
		}
		for (const field of old) {
			await patiently(`remove ${collection}.${field}`, () => api.deleteField(collection, field));
			console.log(`${collection}: removed the field ${field}`);
		}
		continue;
	}

	// The new fields, as the code defines them.
	const defined = seed.collections.find((found) => found.slug === collection)?.fields ?? [];
	for (const field of texts) {
		if (has(field)) continue;
		const definition = defined.find((found) => found.slug === field);
		if (!definition) throw new Error(`${collection}.${field} is not in seed/seed.json: run bun scripts/seed-content.ts first.`);
		await patiently(`add ${collection}.${field}`, () => api.createField(collection, definition as Parameters<typeof api.createField>[1]));
		console.log(`${collection}: added the field ${field}`);
	}
	const required = new Set(defined.filter((found) => found.required).map((found) => found.slug));

	let moved = 0;
	const skipped: string[] = [];
	for (const item of ja) {
		const data = item.data;
		const published = item.status === "published";
		// The Japanese entry: its wording into the fields it now has.
		const fill = Object.fromEntries(texts.flatMap((field) => (text(data[`${field}_ja`]) && !text(data[field]) ? [[field, text(data[`${field}_ja`])]] : [])));
		if (Object.keys(fill).length) {
			if (pending(item)) {
				skipped.push(`${item.slug} (ja)`);
				continue;
			}
			await patiently(`fill ${collection}/${item.slug}`, () => api.update(collection, item.id, { data: fill, _rev: item._rev }));
			if (published) await patiently(`publish ${collection}/${item.slug}`, () => api.publish(collection, item.id));
			moved++;
		}
		// Its English, as a translation. An empty English text stays empty, and the page shows the Japanese,
		// as it did; one the form requires takes the Japanese, so it can be saved.
		const english = Object.fromEntries(
			texts.map((field) => [field, text(data[`${field}_en`]) || (required.has(field) ? text(data[`${field}_ja`]) : "")]),
		);
		const translation = en.get(item.translationGroup);
		if (translation) {
			// A translation made before, from the Translations panel: it gets the English it has none of yet.
			const blank = Object.fromEntries(Object.entries(english).filter(([field, value]) => value && !text(translation.data[field])));
			if (!Object.keys(blank).length) continue;
			if (pending(translation)) {
				skipped.push(`${item.slug} (en)`);
				continue;
			}
			await patiently(`fill ${collection}/${item.slug} (en)`, () => api.update(collection, translation.id, { data: blank, _rev: translation._rev }));
			if (translation.status === "published" || published) await patiently(`publish ${collection}/${item.slug} (en)`, () => api.publish(collection, translation.id));
		} else {
			// Everything the Japanese entry holds, which is what the shared fields need, with the English texts.
			const created = await patiently(`translate ${collection}/${item.slug}`, () =>
				api.create(collection, { data: { ...data, ...fill, ...english }, slug: item.slug ?? undefined, locale: "en", translationOf: item.id }),
			);
			if (published) await patiently(`publish ${collection}/${item.slug} (en)`, () => api.publish(collection, created.id));
		}
		moved++;
	}
	console.log(`${collection}: ${moved ? `moved ${ja.length} entries` : "nothing to move"}.`);
	if (skipped.length) {
		console.log(`${collection}: left out, with unpublished changes: ${skipped.join(", ")}. Publish or discard them, then run again.`);
		failed = true;
	}
}
if (failed) process.exit(1);
