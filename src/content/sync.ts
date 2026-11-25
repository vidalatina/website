import { getEmDashCollection } from "emdash";
import { applyContent, type SavedContent, type SavedText } from "@/content/registry";
import { faq, type FaqGroup, type FaqItem } from "@/data/faq";
import { type CalendarChange, changeKinds } from "@/data/schedule";
import type { Lang } from "@/data/types";
import { osakaDay } from "@/lib/event-records";
import { refreshContact } from "@/site/shared";

type Row = Record<string, unknown> & { slug: string | null; locale: string; translationGroup: string };

const langs: Lang[] = ["ja", "en"];
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Every published entry of a collection, in both languages. An unknown collection gives none. */
async function rows(collection: string): Promise<Row[]> {
	const lists = await Promise.all(
		langs.map(async (locale) => {
			const all: Row[] = [];
			let cursor: string | undefined;
			// A page of 500 holds everything today; the loop is for the day it does not.
			for (let page = 0; page < 20; page++) {
				const list = await getEmDashCollection(collection as never, { locale, status: "published", limit: 500, cursor });
				all.push(...list.entries.map((entry) => entry.data as unknown as Row));
				cursor = list.nextCursor ?? undefined;
				if (!cursor) break;
			}
			return all;
		}),
	);
	return lists.flat();
}

/** The two language versions of each entry, side by side. */
function pairs(list: Row[]) {
	const groups = new Map<string, Partial<Record<Lang, Row>>>();
	for (const row of list) {
		if (row.locale !== "ja" && row.locale !== "en") continue;
		const group = groups.get(row.translationGroup) ?? {};
		group[row.locale] = row;
		groups.set(row.translationGroup, group);
	}
	return [...groups.values()];
}

const both = (pair: Partial<Record<Lang, Row>>, field: string): SavedText => ({
	ja: text(pair.ja?.[field]),
	en: text(pair.en?.[field]),
});

/** Japanese and English of a field, each falling back to the other. */
const either = (pair: Partial<Record<Lang, Row>>, field: string) => {
	const { ja = "", en = "" } = both(pair, field);
	return ja || en ? { ja: ja || en, en: en || ja } : undefined;
};

const startingFaq = new Map(faq.map((group) => [group.id, group.items]));

function applyFaq(list: Row[]) {
	const items = new Map<FaqGroup["id"], (FaqItem & { order: number })[]>();
	for (const pair of pairs(list)) {
		const main = pair.ja ?? pair.en;
		const question = either(pair, "question");
		const answer = either(pair, "answer");
		const group = faq.find((g) => g.id === main?.section);
		if (!main?.slug || !question || !answer || !group) continue;
		const order = typeof main.order === "number" ? main.order : 1000;
		items.set(group.id, [...(items.get(group.id) ?? []), { id: main.slug, question, answer, order }]);
	}
	// With no questions saved at all, the dashboard has not been filled yet: keep the starting ones.
	for (const group of faq) {
		const saved = items.get(group.id)?.sort((a, b) => a.order - b.order);
		group.items = items.size ? (saved ?? []).map(({ order: _order, ...item }) => item) : (startingFaq.get(group.id) ?? []);
	}
}

let calendarChanges: CalendarChange[] = [];
/** The one-off calendar changes saved in the dashboard, as of the last `syncContent()`. */
export const getCalendarChanges = () => calendarChanges;

function toChanges(list: Row[]): CalendarChange[] {
	return pairs(list).flatMap((pair) => {
		const main = pair.ja ?? pair.en;
		const kind = changeKinds.find((k) => k === main?.change);
		const date = main?.date instanceof Date || typeof main?.date === "string" ? main.date : undefined;
		if (!main || !kind || !date) return [];
		const note = either(pair, "note");
		const volume = typeof main.volume === "number" && main.volume > 0 ? main.volume : undefined;
		return [{ date: osakaDay(date), kind, ...(note ? { note } : {}), ...(volume ? { volume } : {}) }];
	});
}

async function load() {
	const [texts, prices, details, questions, changes] = await Promise.all(
		["texts", "prices", "details", "faq", "calendar_changes"].map(rows),
	);
	const saved: SavedContent = { texts: {}, prices: {}, details: {} };
	for (const pair of pairs(texts ?? [])) {
		const key = text((pair.ja ?? pair.en)?.key);
		if (key) saved.texts[key] = both(pair, "text");
	}
	for (const pair of pairs(prices ?? [])) {
		const main = pair.ja ?? pair.en;
		const key = text(main?.key);
		if (!key) continue;
		saved.prices[key] = {
			...(typeof main?.amount === "number" ? { amount: main.amount } : {}),
			label: both(pair, "name"),
			note: both(pair, "note"),
		};
	}
	for (const pair of pairs(details ?? [])) {
		const main = pair.ja ?? pair.en;
		const key = text(main?.key);
		if (key) saved.details[key] = text(main?.value);
	}
	return { saved, questions: questions ?? [], changes: toChanges(changes ?? []) };
}

/** How long visitors may see the previous content after an edit, in exchange for far fewer database reads. */
const KEEP_MS = 30_000;
let syncedAt = 0;

/**
 * Reads what is saved in the dashboard and puts it into the site's content. The middleware calls it
 * before each page. Reading is async and applying is not, so a page never sees half of an update.
 * The result is kept for half a minute; `fresh` skips that, for a signed-in editor checking a change.
 * If the dashboard cannot be read, the page keeps the content it had.
 */
export async function syncContent({ fresh = false } = {}) {
	if (!fresh && Date.now() - syncedAt < KEEP_MS) return;
	try {
		const { saved, questions, changes } = await load();
		applyContent(saved);
		applyFaq(questions);
		calendarChanges = changes;
		refreshContact();
		syncedAt = Date.now();
	} catch (error) {
		console.warn("Content could not be read from the dashboard; showing what the site already had.", error);
	}
}
