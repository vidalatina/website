/**
 * Replaces wording that changed in the code on a site that is already set up, where push-content.ts leaves
 * saved values alone. A saved value is replaced only while it is still exactly the old wording, so anything
 * an editor rewrote stays. A list gets a new row only when it does not have it yet.
 *
 *   bun scripts/update-wording.ts http://localhost:4321
 *
 * Edit `replaced`, `fields` and `added` below for each change, then run it once per site. They are empty
 * while every site was set up from the wording now in the code.
 */
import { registry } from "../src/content/registry";
import { patiently, siteClient } from "./site-client";

/**
 * Old wording to new wording, in either language, wherever it is saved: a field of a list
 * (`note`), a page text or a row of a page's list.
 *
 *   "1日(12時間)": "1日(9時間)",
 *   "Full day (12 hours)": "Full day (9 hours)",
 */
// The answer about lesson packs, which gave the discounts the studio has since changed on the Lessons page.
const replaced: Record<string, string> = {
	"プライベートレッスンには5回パック(5%オフ、有効期限6か月)と10回パック(10%オフ、有効期限12か月)があります。":
		"プライベートレッスンには5回パックと10回パックがあります。割引と有効期限は、このページのプライベートレッスンの料金をご覧ください。",
	"For private lessons, yes: 5 lessons at 5% off (valid for 6 months) or 10 lessons at 10% off (valid for 12 months).":
		"For private lessons, yes: packs of 5 and of 10 lessons. Their discounts and how long each lasts are with the private lesson prices on this page.",
};

/**
 * Wording that is too short to replace wherever it appears ("News" could be anyone's text): one text of
 * one page's form, replaced while it still holds the old wording.
 *
 *   { collection: "page_site", field: "home_title", from: { ja: "お知らせ", en: "News" }, to: { ja: "ブログ", en: "Blog" } },
 */
const fields: { collection: string; field: string; from: Record<string, string>; to: Record<string, string> }[] = [];

/**
 * Rows to add at the end of a page's list: collection, field, then the row as the form keeps it.
 *
 *   { collection: "page_lessons", field: "private_lesson_terms", row: { text_ja: "…", text_en: "…" } },
 */
const added: { collection: string; field: string; row: Record<string, string> }[] = [];

/** Where wording from the code is saved: every page's form, and the lists that start from the code. */
const collections = [...registry.forms.map((form) => form.collection), "prices", "faq", "regular_nights"];

const address = process.argv[2];
if (!address) throw new Error("Give the site's address, such as http://localhost:4321");
const origin = new URL(address).origin;
const api = siteClient(origin);

type Row = Record<string, unknown>;

/** The value with every old wording in it replaced, or the same value when it holds none. */
function reworded(value: unknown): unknown {
	if (typeof value === "string") return replaced[value] ?? value;
	if (Array.isArray(value)) {
		const next = value.map(reworded);
		return next.some((item, index) => item !== value[index]) ? next : value;
	}
	if (value !== null && typeof value === "object") {
		const next = Object.entries(value).map(([key, item]) => [key, reworded(item)] as const);
		return next.some(([key, item]) => item !== (value as Row)[key]) ? Object.fromEntries(next) : value;
	}
	return value;
}

let changed = 0;
for (const collection of collections) {
	// Every form has an entry per language: each is read and replaced in its own language.
	for (const locale of ["ja", "en"]) {
		let cursor: string | undefined;
		do {
			const page = await patiently(`list ${collection}`, () => api.list(collection, { locale, limit: 100, cursor }));
			for (const listed of page.items) {
				const item = await patiently(`read ${collection}/${listed.slug}`, () => api.get(collection, listed.id));
				const data = item.data as Row;
				const next: Row = {};
				for (const [field, value] of Object.entries(data)) {
					const now = reworded(value);
					if (now !== value) next[field] = now;
				}
				for (const change of fields) {
					if (change.collection !== collection || !(locale in change.from)) continue;
					if (data[change.field] === change.from[locale]) next[change.field] = change.to[locale];
				}
				for (const add of added) {
					if (add.collection !== collection) continue;
					const rows = (next[add.field] ?? data[add.field]) as Row[] | undefined;
					const same = (row: Row) => Object.entries(add.row).every(([key, value]) => row?.[key] === value);
					if (Array.isArray(rows) && !rows.some(same)) next[add.field] = [...rows, add.row];
				}
				if (!Object.keys(next).length) continue;
				// The entry is read again on each try: a save that failed half way has still changed its revision.
				await patiently(`save ${collection}/${listed.slug}`, async () => {
					const fresh = await api.get(collection, listed.id);
					await api.update(collection, listed.id, { data: next, _rev: (fresh as { _rev?: string })._rev });
				});
				await patiently(`publish ${collection}/${listed.slug}`, () => api.publish(collection, listed.id));
				changed++;
				console.log(`updated ${collection}/${listed.slug} (${locale}): ${Object.keys(next).join(", ")}`);
			}
			cursor = page.nextCursor;
		} while (cursor);
	}
}
console.log(changed ? `Updated ${changed} entries.` : "Nothing to update.");
