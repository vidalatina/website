/**
 * One-off, December 2026: the venue-hire page's notes under the rates were a list (`hire_rates_notes`,
 * one row per note, both languages in each row) and are now two texts of the page's form: the tax note
 * (`hire_rates_tax_note`, also shown on the home page) and the other notes in one multi-line text
 * (`hire_rates_note`, one note per line). This moves what the studio saved into them, then removes the list.
 *
 *   bun scripts/push-content.ts <site>      (makes the two fields, filled with the wording in code)
 *   bun scripts/move-hire-notes.ts <site>
 *
 * The list's first row goes to the tax note and the others, one per line, to the notes, each language into
 * its own entry. A new field is written only while it is empty or still holds the wording in code, so a text
 * an editor wrote there stays. An entry with unpublished changes is left alone, since saving it ends with a
 * publish; the list is removed only once both entries are moved. Running it again does nothing more.
 */
import { hireRates } from "../src/data/prices";
import type { Lang } from "../src/data/types";
import { patiently, siteClient } from "./site-client";

const origin = process.argv[2]?.replace(/\/$/, "");
if (!origin) {
	console.error("Usage: bun scripts/move-hire-notes.ts <site address>");
	process.exit(1);
}
const api = siteClient(origin);
const collection = "page_rental";
const list = "hire_rates_notes";
const code = { hire_rates_tax_note: hireRates.taxNote, hire_rates_note: hireRates.note };

const form = await patiently("read the form", () => api.collection(collection));
if (!form.fields.some((field) => field.slug === list)) {
	console.log(`${collection} has no ${list} any more: nothing to move.`);
	process.exit(0);
}
for (const field of Object.keys(code)) {
	if (!form.fields.some((f) => f.slug === field)) {
		console.error(`${collection} has no ${field} yet. Run bun scripts/push-content.ts ${origin} first.`);
		process.exit(1);
	}
}

let moved = 0;
for (const lang of ["ja", "en"] as Lang[]) {
	const page = await patiently(`list ${collection}`, () => api.list(collection, { locale: lang, limit: 10 }));
	const listed = page.items[0];
	if (!listed) {
		console.log(`${collection} has no ${lang} entry.`);
		moved++;
		continue;
	}
	const item = await patiently(`read ${collection} (${lang})`, () => api.get(collection, listed.id));
	const data = item.data as Record<string, unknown>;
	const { draftRevisionId, liveRevisionId } = item as { draftRevisionId?: string | null; liveRevisionId?: string | null };
	if (draftRevisionId && draftRevisionId !== liveRevisionId) {
		console.log(`${collection} (${lang}) has unpublished changes: left as it is. Run again once they are published.`);
		continue;
	}
	const rows = Array.isArray(data[list]) ? (data[list] as Record<string, unknown>[]) : [];
	const texts = rows.map((row) => (typeof row[`text_${lang}`] === "string" ? (row[`text_${lang}`] as string).trim() : "")).filter(Boolean);
	const saved = { hire_rates_tax_note: texts[0] ?? "", hire_rates_note: texts.slice(1).join("\n") };
	const changes = Object.fromEntries(
		Object.entries(saved).filter(([field, value]) => {
			const current = data[field];
			const untouched = current == null || current === "" || current === code[field as keyof typeof code][lang];
			return untouched && value !== current;
		}),
	);
	if (Object.keys(changes).length) {
		await patiently(`save ${collection} (${lang})`, () =>
			api.update(collection, listed.id, { data: changes, _rev: (item as { _rev?: string })._rev }),
		);
		await patiently(`publish ${collection} (${lang})`, () => api.publish(collection, listed.id));
		for (const [field, value] of Object.entries(changes)) console.log(`${lang} ${field}:\n  ${String(value).replaceAll("\n", "\n  ")}`);
	} else console.log(`${collection} (${lang}): nothing to move.`);
	moved++;
}

if (moved === 2) {
	await patiently(`remove ${list}`, () => api.deleteField(collection, list));
	console.log(`removed ${list} from ${collection}.`);
}
