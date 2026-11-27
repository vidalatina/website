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
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { EmDashClient } from "emdash/client";

/**
 * Old wording to new wording, in either language, wherever it is saved: a field of a list
 * (`answer_ja`), a page text or a row of a page's list.
 *
 *   "1日(12時間)": "1日(9時間)",
 *   "Full day (12 hours)": "Full day (9 hours)",
 */
const replaced: Record<string, string> = {};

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

const collections = ["prices", "faq", "page_home", "page_schedule", "page_lessons", "page_events", "page_rental", "page_about", "page_access", "page_first_time", "page_site"];

const origin = new URL(process.argv[2] ?? "").origin;
function client() {
	if (/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(origin)) return new EmDashClient({ baseUrl: origin, devBypass: true });
	const store = JSON.parse(readFileSync(join(homedir(), ".config", "emdash", "auth.json"), "utf8")) as Record<string, { accessToken: string; refreshToken?: string }>;
	const saved = store[origin];
	if (!saved) throw new Error(`Not signed in to ${origin}. Run: bunx emdash login --url ${origin}`);
	return new EmDashClient({ baseUrl: origin, token: saved.accessToken, refreshToken: saved.refreshToken });
}
const api = client();

/** A small site on a free plan fails a request now and then; the same request passes a moment later. */
async function patiently<T>(run: () => Promise<T>): Promise<T> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await run();
		} catch (error) {
			if (attempt >= 10) throw error;
			await new Promise((resolve) => setTimeout(resolve, Math.min(attempt * 2000, 10_000)));
		}
	}
}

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
	// A page has an entry per language. The lists have a Japanese one only, which holds both.
	for (const locale of ["ja", "en"]) {
		let cursor: string | undefined;
		do {
			const page = await patiently(() => api.list(collection, { locale, limit: 100, cursor }));
			for (const listed of page.items) {
				const item = await patiently(() => api.get(collection, listed.id));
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
				await patiently(async () => {
					const fresh = await api.get(collection, listed.id);
					await api.update(collection, listed.id, { data: next, _rev: (fresh as { _rev?: string })._rev });
				});
				await patiently(() => api.publish(collection, listed.id));
				changed++;
				console.log(`updated ${collection}/${listed.slug} (${locale}): ${Object.keys(next).join(", ")}`);
			}
			cursor = page.nextCursor;
		} while (cursor);
	}
}
console.log(changed ? `Updated ${changed} entries.` : "Nothing to update.");
