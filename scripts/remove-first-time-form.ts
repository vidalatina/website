/**
 * One-off, December 2026: the first-time page is gone (`/first-time` answers 301 to the home page's first-night
 * box), and its form, `page_first_time`, with it. Its questions moved to the foot of the Lessons page, so the
 * texts that head them (the section's title and the two headings of the FAQ list) moved to the Lessons form,
 * under the same field names. This copies what was saved there into them, then removes `page_first_time`, and
 * the Lessons form's link to the page (`first_time`).
 *
 *   bun scripts/push-content.ts <site>      (makes the new fields, filled with the wording in code)
 *   bun scripts/remove-first-time-form.ts <site>
 *
 * A field is written only while it is empty or still holds the wording in code, so a text an editor already
 * wrote there stays. The page's own texts are not copied: they are printed, so nothing is lost without a
 * trace. An entry with unpublished changes is left alone, since saving it ends with a publish; the form is
 * removed only once both languages are moved. Running it again does nothing more.
 */
import { registry } from "../src/content/registry";
import type { L10n, Lang } from "../src/data/types";
import { patiently, siteClient } from "./site-client";

const origin = process.argv[2]?.replace(/\/$/, "");
if (!origin) {
	console.error("Usage: bun scripts/remove-first-time-form.ts <site address>");
	process.exit(1);
}
const api = siteClient(origin);
const source = "page_first_time";
const target = "page_lessons";
const moved = ["faq_title", "faq_first_visit_title", "faq_classes_title"];

const lessons = registry.forms.find((form) => form.collection === target);
const code: Record<string, L10n> = {};
for (const leaf of lessons?.fields ?? [])
	if (moved.includes(leaf.field) && !Array.isArray(leaf.initial)) code[leaf.field] = leaf.initial as L10n;
if (Object.keys(code).length !== moved.length) throw new Error(`The code's ${target} lacks one of ${moved.join(", ")}`);

const collections = await patiently("list the forms", () => api.collections());
if (!collections.some((c: { slug: string }) => c.slug === source)) {
	console.log(`${source} is gone already: nothing to do.`);
	process.exit(0);
}
const form = await patiently(`read ${target}`, () => api.collection(target));
const missing = moved.filter((field) => !form.fields.some((f) => f.slug === field));
if (missing.length) {
	console.error(`${target} has no ${missing.join(", ")} yet. Run bun scripts/push-content.ts ${origin} first.`);
	process.exit(1);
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
	const changes = Object.fromEntries(
		moved.flatMap((field) => {
			const value = saved(field);
			return value === undefined || value === code[field]![lang] ? [] : [[field, value]];
		}),
	);
	if (Object.keys(changes).length) {
		const current = await entry(target, lang);
		if (!current || current.pending) {
			console.log(`${target} (${lang}) ${current ? "has unpublished changes" : "has no entry"}: run again once it is published.`);
			continue;
		}
		const writable = Object.fromEntries(
			Object.entries(changes).filter(([field, value]) => {
				const now = current.data[field];
				return (now == null || now === "" || now === code[field]![lang]) && now !== value;
			}),
		);
		if (Object.keys(writable).length) {
			await patiently(`save ${target} (${lang})`, () => api.update(target, current.id, { data: writable, _rev: current._rev }));
			await patiently(`publish ${target} (${lang})`, () => api.publish(target, current.id));
			for (const [field, value] of Object.entries(writable)) console.log(`${lang} ${target}.${field} ← ${JSON.stringify(value)}`);
		}
	}
	const pageOnly = Object.keys(old.data).filter((field) => !moved.includes(field) && saved(field));
	console.log(`${lang}: the first-time page's own texts, gone with it: ${pageOnly.join(", ")}`);
	done++;
}

if (done === 2) {
	await patiently(`remove ${source}`, () => api.deleteCollection(source, { force: true }));
	console.log(`removed ${source}.`);
	if (form.fields.some((f) => f.slug === "first_time")) {
		await patiently(`remove ${target}.first_time`, () => api.deleteField(target, "first_time"));
		console.log(`removed ${target}.first_time (the link to the page).`);
	}
} else console.log(`${source} kept until both languages are moved.`);
