/**
 * One-off, December 2026: the schedule page is gone (`/schedule` answers 301 to the home page's calendar), and
 * its form, `page_schedule`, with it. The texts it held that other pages still show have moved to their forms:
 * the class nights' days, names and notes to the Lessons form (same field names), the colour key to the home
 * form and the hotel night's note to the shared form. This copies what the studio saved into them, then
 * removes `page_schedule`.
 *
 *   bun scripts/push-content.ts <site>      (makes the new fields, filled with the wording in code)
 *   bun scripts/remove-schedule-form.ts <site>
 *
 * A field is written only while it is empty or still holds the wording in code, so a text an editor already
 * wrote there stays, and a saved text equal to the wording the code had is not copied. The texts that are now
 * made from the weekly schedule (Wednesday's to Friday's notes, the hotel nights' days) and the page's own
 * texts are not copied: they are printed, so nothing is lost without a trace. An entry with unpublished
 * changes is left alone, since saving it ends with a publish; the form is removed only once both languages
 * are moved. Running it again does nothing more.
 */
import { type ListLeaf, registry, type TextLeaf } from "../src/content/registry";
import type { L10n, Lang } from "../src/data/types";
import { patiently, siteClient } from "./site-client";

const origin = process.argv[2]?.replace(/\/$/, "");
if (!origin) {
	console.error("Usage: bun scripts/remove-schedule-form.ts <site address>");
	process.exit(1);
}
const api = siteClient(origin);
const source = "page_schedule";

/** Where a field of the schedule form went: a field of another form, and the wording it has in code. */
interface Target {
	collection: string;
	field: string;
	code: L10n;
}
const isText = (leaf: TextLeaf | ListLeaf): leaf is TextLeaf => !Array.isArray(leaf.initial);
const byKey = (key: string): Target => {
	for (const form of registry.forms)
		for (const leaf of form.fields)
			if (leaf.key === key && isText(leaf)) return { collection: form.collection, field: leaf.field, code: leaf.initial };
	throw new Error(`No field for ${key}`);
};
const lessons = registry.forms.find((form) => form.page === "lessons");
const targets: Record<string, Target> = { legend: byKey("views.home.legend"), hotel_note: byKey("copy.shared.nights.hotelNote") };
for (const leaf of lessons?.fields ?? [])
	if (leaf.key.startsWith("prices.groupPrices.") && isText(leaf))
		targets[leaf.field] = { collection: lessons!.collection, field: leaf.field, code: leaf.initial };

/** Wording the code had before, which a saved text may still hold without the studio having changed it. */
const before: Record<string, L10n> = {
	group_prices_saturday_note: {
		ja: "バチャータとサルサが週替わりです。特別イベントになる土曜日もあります。",
		en: "Bachata and salsa alternate each week. Some Saturdays are special events instead.",
	},
};
/** Texts now made from the weekly schedule. */
const derived = new Set([
	"group_prices_wednesday_note",
	"group_prices_thursday_note",
	"group_prices_friday_note",
	"group_prices_w_osaka_day",
	"group_prices_moxy_day",
]);

const collections = await patiently("list the forms", () => api.collections());
if (!collections.some((c: { slug: string }) => c.slug === source)) {
	console.log(`${source} is gone already: nothing to do.`);
	process.exit(0);
}
for (const target of new Set(Object.values(targets).map((t) => t.collection))) {
	const form = await patiently(`read ${target}`, () => api.collection(target));
	const missing = Object.values(targets).filter((t) => t.collection === target && !form.fields.some((f) => f.slug === t.field));
	if (missing.length) {
		console.error(`${target} has no ${missing.map((t) => t.field).join(", ")} yet. Run bun scripts/push-content.ts ${origin} first.`);
		process.exit(1);
	}
}

type Entry = { id: string; data: Record<string, unknown>; _rev?: string; pending: boolean };
async function entry(collection: string, lang: Lang): Promise<Entry | undefined> {
	const page = await patiently(`list ${collection} (${lang})`, () => api.list(collection, { locale: lang, limit: 10 }));
	const listed = page.items[0];
	if (!listed) return undefined;
	const item = (await patiently(`read ${collection} (${lang})`, () => api.get(collection, listed.id))) as {
		data: Record<string, unknown>;
		_rev?: string;
		draftRevisionId?: string | null;
		liveRevisionId?: string | null;
	};
	const pending = Boolean(item.draftRevisionId && item.draftRevisionId !== item.liveRevisionId);
	return { id: listed.id, data: item.data, _rev: item._rev, pending };
}

let done = 0;
for (const lang of ["ja", "en"] as Lang[]) {
	const old = await entry(source, lang);
	if (!old) {
		console.log(`${source} has no ${lang} entry.`);
		done++;
		continue;
	}
	if (old.pending) {
		console.log(`${source} (${lang}) has unpublished changes: left as it is. Publish them or discard them, then run again.`);
		continue;
	}
	const saved = (field: string) => (typeof old.data[field] === "string" ? (old.data[field] as string) : undefined);

	// What to copy, form by form.
	const changes = new Map<string, Record<string, string>>();
	for (const [field, target] of Object.entries(targets)) {
		const value = saved(field);
		if (value === undefined || value === target.code[lang] || value === before[field]?.[lang]) continue;
		changes.set(target.collection, { ...changes.get(target.collection), [target.field]: value });
	}
	let blocked = false;
	for (const [collection, fields] of changes) {
		const current = await entry(collection, lang);
		if (!current) {
			console.log(`${collection} has no ${lang} entry: ${Object.keys(fields).join(", ")} not copied.`);
			blocked = true;
			continue;
		}
		if (current.pending) {
			console.log(`${collection} (${lang}) has unpublished changes: left as it is. Run again once they are published.`);
			blocked = true;
			continue;
		}
		const writable = Object.fromEntries(
			Object.entries(fields).filter(([field, value]) => {
				const now = current.data[field];
				const code = Object.values(targets).find((t) => t.collection === collection && t.field === field)?.code[lang];
				return (now == null || now === "" || now === code) && now !== value;
			}),
		);
		if (!Object.keys(writable).length) continue;
		await patiently(`save ${collection} (${lang})`, () => api.update(collection, current.id, { data: writable, _rev: current._rev }));
		await patiently(`publish ${collection} (${lang})`, () => api.publish(collection, current.id));
		for (const [field, value] of Object.entries(writable)) console.log(`${lang} ${collection}.${field} ← ${JSON.stringify(value)}`);
	}
	if (blocked) continue;

	for (const field of derived) if (saved(field)) console.log(`${lang} ${field} (now made from the weekly schedule) was ${JSON.stringify(saved(field))}`);
	const pageOnly = Object.keys(old.data).filter((field) => !targets[field] && !derived.has(field) && saved(field));
	console.log(`${lang}: the schedule page's own texts, gone with it: ${pageOnly.join(", ")}`);
	done++;
}

if (done === 2) {
	await patiently(`remove ${source}`, () => api.deleteCollection(source, { force: true }));
	console.log(`removed ${source}.`);
} else console.log(`${source} kept until both languages are moved.`);
