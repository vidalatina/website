/**
 * Replaces wording that changed in the code on a site that is already set up, where push-content.ts leaves
 * saved values alone. A saved value is replaced only while it is still exactly the old wording, so anything
 * an editor rewrote stays. A list gets a new row only when it does not have it yet.
 *
 *   bun scripts/update-wording.ts http://localhost:4321
 *
 * Edit `replaced` and `added` below for each change, then run it once per site.
 */
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { EmDashClient } from "emdash/client";

/** Old wording to new wording, in either language. */
const replaced: Record<string, string> = {
	"この料金から。内容によって変わります。": "ご利用は2時間からです。",
	"From this price, depending on your event": "The minimum rental is 2 hours.",
	"1日(12時間)": "1日(9時間)",
	"Full day (12 hours)": "Full day (9 hours)",
	"半日(6時間)60,000円、1日(12時間)90,000円で、いずれも税込です。2時間24,000円からのご利用もご相談いただけます。ご来場の方お一人につき1ドリンク(500円)が加算されます。":
		"2時間24,000円、3時間36,000円、半日(6時間)60,000円、1日(9時間)90,000円で、いずれも税込です。ご利用は2時間からです。ご来場の方お一人につき1ドリンク(500円)が加算されます。",
	"A half day (6 hours) is ¥60,000 and a full day (12 hours) is ¥90,000, tax included. Two hours start from ¥24,000. One ¥500 drink per guest is added on top.":
		"Two hours are ¥24,000, three hours ¥36,000, a half day (6 hours) ¥60,000 and a full day (9 hours) ¥90,000, tax included. The minimum is two hours. One ¥500 drink per guest is added on top.",
	"現在は当日、受付で現金でお支払いいただいています。": "お支払いは現金のみです。当日、受付でお支払いください。",
	"In cash at the door, on the night.": "Cash only, at the door on the night.",
	"現在は当日、受付で現金でのお支払いです。料金にはすべて1ドリンクが含まれます。":
		"お支払いは現金のみです。当日、受付でお支払いください。料金にはすべて1ドリンクが含まれます。",
	"For now it is cash at the door, on the night. Every price includes a drink.": "Cash only, at the door on the night. Every price includes a drink.",
	// The name Lenny and Mio use for the place in their mockup.
	"大阪・阿波座のラテンダンススタジオ&バー": "大阪・阿波座のラテンバー＆ダンススクール",
	"Latin dance studio and bar in Awaza, Osaka": "Latin bar and dance school in Awaza, Osaka",
};

/**
 * Wording that is too short to replace wherever it appears ("News" could be anyone's text): one field of
 * one form, replaced while it still holds the old wording.
 */
const fields: { collection: string; field: string; from: Record<string, string>; to: Record<string, string> }[] = [
	// The page is called Blog, as in the mockup and the menu.
	{ collection: "page_site", field: "title_2", from: { ja: "お知らせ", en: "News" }, to: { ja: "ブログ", en: "Blog" } },
	{ collection: "page_site", field: "home_title", from: { ja: "お知らせ", en: "News" }, to: { ja: "ブログ", en: "Blog" } },
	{
		collection: "page_site",
		field: "lead_2",
		from: { ja: "スタジオからのお知らせや、イベントのレポートを載せています。", en: "News from the studio and notes from our events." },
		to: { ja: "イベントのご報告やお知らせ、初めての方へのご案内です。", en: "Event reports, announcements, and a welcome for first-time visitors." },
	},
	{ collection: "page_site", field: "empty", from: { ja: "まだお知らせはありません。" }, to: { ja: "まだ記事はありません。" } },
	{ collection: "page_site", field: "back", from: { ja: "お知らせ一覧へ", en: "All news" }, to: { ja: "ブログ一覧に戻る", en: "Back to blog" } },
	{ collection: "page_site", field: "all", from: { ja: "すべてのお知らせ", en: "All news" }, to: { ja: "すべての記事", en: "All posts" } },
];

/** Rows to add at the end of a list field: collection, field, then the row's text per language. */
const added: { collection: string; field: string; text: Record<string, string> }[] = [
	{
		collection: "page_lessons",
		field: "private_lesson_terms",
		text: {
			ja: "キャンセルはご予約の48時間前までにお願いします。それ以降はデポジットをお返しできません。",
			en: "Cancel at least 48 hours before your lesson; after that the deposit is not refunded.",
		},
	},
];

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
let changed = 0;
for (const collection of collections) {
	for (const locale of ["ja", "en"]) {
		let cursor: string | undefined;
		do {
			const page = await patiently(() => api.list(collection, { locale, limit: 100, cursor }));
			for (const listed of page.items) {
				const item = await patiently(() => api.get(collection, listed.id));
				const data = item.data as Row;
				const next: Row = {};
				for (const [field, value] of Object.entries(data)) {
					if (typeof value === "string" && replaced[value]) next[field] = replaced[value];
					else if (Array.isArray(value) && value.some((row: Row) => typeof row?.text === "string" && replaced[row.text]))
						next[field] = value.map((row: Row) => (typeof row?.text === "string" && replaced[row.text] ? { ...row, text: replaced[row.text] } : row));
				}
				for (const change of fields) {
					if (change.collection !== collection || !(locale in change.from)) continue;
					if (data[change.field] === change.from[locale]) next[change.field] = change.to[locale];
				}
				for (const add of added) {
					if (add.collection !== collection) continue;
					const rows = (next[add.field] ?? data[add.field]) as Row[] | undefined;
					if (Array.isArray(rows) && !rows.some((row) => row.text === add.text[locale])) next[add.field] = [...rows, { text: add.text[locale] }];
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
