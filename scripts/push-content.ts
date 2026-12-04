/**
 * Brings a running site's dashboard up to date with seed/seed.json, without touching what editors changed:
 *
 * - a form (collection) the site does not have yet is created, and an empty list gets its starting entries;
 * - page texts, prices and contact details that have no entry yet get one;
 * - a page text added to the code later, and a photo's file, are filled in where the entry holds nothing.
 *
 * - the names and help texts of our forms and fields follow the code, since editors do not change those; so do
 *   the height of a text box (`options.rows`), whether it has one line or several (`string` or `text`), a field's
 *   widget, whether it is searched and indexed, the order of a form's fields, and the field each entry is titled by.
 * - a field the code makes one text per language is made so. One the code makes shared by both languages
 *   (`translatable: false`) but the site still has per language is only reported: EmDash refuses that change
 *   in place, since the two entries may already hold different values.
 *
 * Existing entries are never changed, and nothing is deleted. A seed only fills a new database,
 * so run this after adding a form or a text to a site that is already set up:
 *
 *   bun scripts/seed-content.ts
 *   bun scripts/push-content.ts http://localhost:4321
 *   bun scripts/push-content.ts https://example.com     (after `bunx emdash login --url https://example.com`)
 *
 * A run that was cut off can be run again: it picks up the forms, fields and fixed entries it missed.
 * A list editors add to (events, FAQ, news, the weekly schedule) is only filled while it is empty, so
 * a run cut off half way through one leaves it short: add the missing entries in the dashboard.
 */
import { readFileSync } from "node:fs";
import { patiently, siteClient } from "./site-client";

const url = process.argv[2];
if (!url) throw new Error("Give the site's address, such as http://localhost:4321");
const origin = new URL(url).origin;

/** Lists with a fixed set of entries, one per key in the code. Missing ones are always added. */
const keyed = ["prices", "details", "photos"];

interface SeedEntry {
	id: string;
	slug: string;
	locale: string;
	translationOf?: string;
	status?: string;
	data: Record<string, unknown>;
}
interface SeedCollection {
	slug: string;
	label: string;
	titleField?: string;
	dateField?: string;
	fields: Record<string, unknown>[];
	[key: string]: unknown;
}
const seed = JSON.parse(readFileSync(new URL("../seed/seed.json", import.meta.url), "utf8")) as {
	collections: SeedCollection[];
	content: Record<string, SeedEntry[]>;
};


/** A value as JSON with its keys in order, to compare settings the site may hand back in another order. */
const stable = (value: unknown): string =>
	JSON.stringify(value ?? null, (_key, inner) =>
		inner && typeof inner === "object" && !Array.isArray(inner) ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => a.localeCompare(b))) : inner,
	);

const api = siteClient(origin);
// The typed methods cover creating; setting a form's title and date fields needs the plain request.
const request = (method: string, path: string, body?: unknown) =>
	(api as unknown as { request: (method: string, path: string, body?: unknown) => Promise<unknown> }).request(method, path, body);

const unpublished = new Set<string>();

/** The entries a list already holds in one language: slug to id. */
async function existing(collection: string, locale: string) {
	const found = new Map<string, string>();
	let cursor: string | undefined;
	do {
		const page = await patiently(`list ${collection}`, () => api.list(collection, { locale, limit: 100, cursor }));
		for (const item of page.items) {
			if (!item.slug) continue;
			found.set(item.slug, item.id);
			if (item.status === "draft") unpublished.add(item.id);
		}
		cursor = page.nextCursor;
	} while (cursor);
	return found;
}

/** The forms this project owns: every one in the seed. */
const ours = seed.collections.map((collection) => collection.slug);

const have = new Set((await patiently("list forms", () => api.collections())).map((collection) => collection.slug));
let added = 0;
const failed: string[] = [];
/** Fields the code shares between the languages that the site still keeps one value per language for. */
const unshared: string[] = [];

for (const slug of ours) {
	const form = seed.collections.find((collection) => collection.slug === slug);
	if (!form) continue;
	const isNew = !have.has(slug);
	if (isNew) {
		const { fields, titleField, dateField, ...settings } = form;
		await patiently(`create ${slug}`, () => api.createCollection(settings as Parameters<typeof api.createCollection>[0]));
		for (const [index, field] of fields.entries()) {
			await patiently(`add ${slug}.${field.slug}`, () =>
				api.createField(slug, { sortOrder: index, ...field } as Parameters<typeof api.createField>[1]),
			);
		}
		if (titleField || dateField) {
			await patiently(`set ${slug} title`, () =>
				request("PUT", `/schema/collections/${slug}`, { ...(titleField ? { titleField } : {}), ...(dateField ? { dateField } : {}) }),
			);
		}
		console.log(`created the form: ${form.label}`);
	} else {
		// Wording and list layout of a form we own.
		const { fields, titleField: _title, dateField: _date, slug: _slug, urlPattern: _url, ...wording } = form;
		const current = await patiently(`read ${slug}`, () => api.collection(slug));
		const differs = Object.entries(wording).some(
			([key, value]) => JSON.stringify((current as unknown as Record<string, unknown>)[key] ?? null) !== JSON.stringify(value ?? null),
		);
		if (differs) {
			await patiently(`update ${slug}`, () => request("PUT", `/schema/collections/${slug}`, wording));
			console.log(`updated the form: ${form.label}`);
		}
		let grew = false;
		for (const field of fields) {
			const existing = current.fields.find((f) => f.slug === field.slug) as (Record<string, unknown> & { label: string; type: string }) | undefined;
			if (!existing) {
				await patiently(`add ${slug}.${field.slug}`, () => api.createField(slug, field as Parameters<typeof api.createField>[1]));
				console.log(`added the field: ${slug}.${field.slug}`);
				grew = true;
				continue;
			}
			// A field's name, whether it may be saved empty, its widget's settings (a box's height, a list's columns)
			// and whether its box has one line or several follow the code. The type only ever moves between `string` and `text`, which EmDash
			// changes in place because both keep plain text: the values stay as they are.
			const change: Record<string, unknown> = {};
			if (existing.label !== field.label) change.label = field.label;
			// Whether a text may be saved empty is its validation (at least one character): EmDash changes that in
			// place, while `required` would need a content migration, so `required` is left as the field has it.
			if (stable(existing.validation ?? null) !== stable(field.validation ?? null)) change.validation = field.validation ?? null;
			if (stable(existing.options) !== stable(field.options)) change.options = field.options ?? {};
			if ((existing.widget ?? null) !== (field.widget ?? null)) change.widget = field.widget ?? null;
			if (!!existing.searchable !== !!field.searchable) change.searchable = !!field.searchable;
			if (!!existing.indexed !== !!field.indexed) change.indexed = !!field.indexed;
			// Shared by both languages, or one value per language. EmDash makes a field per language in place, but
			// not the other way: that needs the two entries' values made the same first, by hand.
			const perLanguage = field.translatable !== false;
			if (existing.translatable !== perLanguage) {
				if (perLanguage) change.translatable = true;
				else unshared.push(`${slug}.${field.slug}`);
			}
			const texts = ["string", "text"];
			if (existing.type !== field.type && texts.includes(existing.type) && texts.includes(String(field.type))) change.type = field.type;
			if (!Object.keys(change).length) continue;
			await patiently(`update ${slug}.${field.slug}`, () => request("PUT", `/schema/collections/${slug}/fields/${field.slug}`, change));
			console.log(`updated the field: ${slug}.${field.slug} (${Object.keys(change).join(", ")})`);
		}
		// The order of the fields in the form follows the code. A field the code no longer has stays, at the end.
		const order = fields.map((field) => String(field.slug));
		const now = grew ? (await patiently(`read ${slug}`, () => api.collection(slug))).fields : current.fields;
		const shown = [...now].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)).map((field) => field.slug);
		const wanted = [...order, ...shown.filter((field) => !order.includes(field))];
		if (shown.join() !== wanted.join()) {
			await patiently(`reorder ${slug}`, () => request("POST", `/schema/collections/${slug}/fields/reorder`, { fieldSlugs: wanted }));
			console.log(`put the fields in order: ${form.label}`);
		}
		// The field an entry is titled by, and the one its date comes from, follow the code too.
		const set = current as unknown as { titleField?: string; dateField?: string };
		const moved = { ...(_title && set.titleField !== _title ? { titleField: _title } : {}), ...(_date && set.dateField !== _date ? { dateField: _date } : {}) };
		if (Object.keys(moved).length) {
			await patiently(`set ${slug} title`, () => request("PUT", `/schema/collections/${slug}`, moved));
			console.log(`set the title field of the form: ${form.label}`);
		}
	}
	const present: Record<string, Map<string, string>> = {
		ja: isNew ? new Map() : await existing(slug, "ja"),
		en: isNew ? new Map() : await existing(slug, "en"),
	};
	// A page's form is one entry per language. A text added to the code later is a new field in it, with
	// nothing stored (null): fill those in, so the form shows what the page shows. A photo's entry gets the
	// file the site shows the same way, so its form shows the picture. A field an editor
	// emptied holds "" and is left alone, except in a required field, which no editor can save empty: EmDash
	// writes "" into a required field it adds to entries that exist. So is an entry with unpublished changes: filling it ends with a
	// publish, which would publish the editor's unfinished work too (on 29 Nov it did). The next run, once
	// the editor has published, fills it.
	if (slug.startsWith("page_") || slug === "photos") {
		const required = new Set(form.fields.filter((field) => field.required).map((field) => String(field.slug)));
		for (const entry of seed.content[slug] ?? []) {
			const id = present[entry.locale]?.get(entry.slug);
			if (!id) continue;
			try {
				const item = await patiently(`read ${slug}/${entry.slug}`, () => api.get(slug, id));
				const current = item.data as Record<string, unknown>;
				const blank = Object.entries(entry.data).filter(
					([field]) => (current[field] == null || (current[field] === "" && required.has(field))) && (slug !== "photos" || field === "image"),
				);
				if (!blank.length) continue;
				const { draftRevisionId, liveRevisionId } = item as { draftRevisionId?: string | null; liveRevisionId?: string | null };
				if (draftRevisionId && draftRevisionId !== liveRevisionId) {
					console.log(`left ${blank.length} new fields of ${slug} (${entry.locale}) empty: it has unpublished changes. Run again once they are published.`);
					continue;
				}
				await patiently(`fill ${slug}/${entry.slug}`, () =>
					api.update(slug, id, { data: Object.fromEntries(blank), _rev: (item as { _rev?: string })._rev }),
				);
				await patiently(`publish ${slug}/${entry.slug}`, () => api.publish(slug, id));
				console.log(`filled ${blank.length} new fields: ${slug} (${entry.locale})`);
			} catch (error) {
				failed.push(String(error instanceof Error ? error.message : error));
			}
		}
	}
	// A list that editors add to and remove from only gets its starting entries while it is still empty.
	// The code decides which entries a keyed list or a page's form has; editors decide for the others.
	const fixed = keyed.includes(slug) || slug.startsWith("page_");
	if (!fixed && (present.ja?.size || present.en?.size)) continue;
	// Seed id to the entry's id on the site, to hang each translation (events and news have them) on its Japanese entry.
	const ids = new Map<string, string>();
	for (const entry of seed.content[slug] ?? []) {
		const already = present[entry.locale]?.get(entry.slug);
		if (already) {
			ids.set(entry.id, already);
			// An entry of ours that was never published is one an earlier run was cut off on.
			if (fixed && unpublished.has(already)) {
				try {
					await patiently(`publish ${slug}/${entry.slug}`, () => api.publish(slug, already));
					console.log(`published ${slug}: ${entry.slug} (${entry.locale})`);
				} catch (error) {
					failed.push(String(error instanceof Error ? error.message : error));
				}
			}
			continue;
		}
		const translationOf = entry.translationOf ? ids.get(entry.translationOf) : undefined;
		if (entry.translationOf && !translationOf) continue;
		try {
			const item = await patiently(`add ${slug}/${entry.slug}`, () =>
					api.create(slug, {
					data: entry.data,
					slug: entry.slug,
					locale: entry.locale,
					...(entry.status === "draft" ? { status: "draft" } : {}),
					...(translationOf ? { translationOf } : {}),
				}),
			);
			// A request the site answered with an error can still have created the entry: find it by its slug.
			const id = item?.id ?? (await existing(slug, entry.locale)).get(entry.slug);
			if (!id) throw new Error(`add ${slug}/${entry.slug} went through, but the entry cannot be found`);
			ids.set(entry.id, id);
			// The API creates an entry as a draft; the site only reads published ones.
			if (entry.status !== "draft") await patiently(`publish ${slug}/${entry.slug}`, () => api.publish(slug, id));
		} catch (error) {
			// One entry the site keeps refusing should not stop the rest; the next run picks it up.
			failed.push(String(error instanceof Error ? error.message : error));
			continue;
		}
		added++;
		console.log(`added ${slug}: ${entry.slug} (${entry.locale})`);
	}
}

if (unshared.length) {
	console.log(
		`These fields are shared by both languages in the code, but the site keeps a value per language, so EmDash does not copy them on publish:\n  ${unshared.join("\n  ")}\n` +
			"EmDash will not change that in place. Make the Japanese and English values the same, then delete the field in the dashboard and run this again to add it back shared (its values are lost, so note them first).",
	);
}
if (failed.length) {
	console.log(`Added ${added} entries. ${failed.length} did not go through; run the script again:\n  ${failed.slice(0, 5).join("\n  ")}`);
	process.exit(1);
}
console.log(added ? `Added ${added} entries.` : "Nothing to add: the dashboard already has every form and entry.");
