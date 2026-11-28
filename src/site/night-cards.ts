import type { GroupPriceGroup, GroupPriceSlot } from "@/components/vl/pricing/GroupPrices";
import type { GroupPriceRow } from "@/data/prices";
import { venues } from "@/data/site";
import type { Photo } from "@/data/types";

/**
 * "19:00 zouk, 20:00 salsa or bachata, 21:00 to 23:00 party" as one line per class, the way the mockup's
 * schedule cards list a night. Both languages must split into the same number of parts; otherwise the
 * card keeps the sentence.
 */
const timePattern = /^(\d{1,2}:\d{2}(?:\s*(?:〜|~|–|to)\s*\d{1,2}:\d{2})?)\s*(.*)$/;

export function splitTimes(row: Pick<GroupPriceRow, "times">): GroupPriceSlot[] | undefined {
	const ja = row.times.ja.split(/[/／]/).map((part) => part.trim());
	const en = row.times.en.split(/,\s*/).map((part) => part.trim());
	if (ja.length < 2 || ja.length !== en.length) return undefined;
	const slots: GroupPriceSlot[] = [];
	for (const [i, jaPart] of ja.entries()) {
		const a = timePattern.exec(jaPart);
		const b = timePattern.exec(en[i] ?? "");
		if (!a?.[1] || !b) return undefined;
		slots.push({ time: a[1].replace(/\s*(?:〜|~|to)\s*/, "–"), label: { ja: a[2] ?? "", en: b[2] ?? "" } });
	}
	return slots;
}

/** One card per night: the day, what the night is called when it is not plain, its hours and prices. */
export function nightCard(row: GroupPriceRow, options: { poster?: Photo; tiers?: GroupPriceRow["tiers"] } = {}): GroupPriceGroup {
	const away = row.venue !== "studio";
	const slots = splitTimes(row);
	return {
		id: row.id,
		title: row.day,
		// A night with one long session (Tuesday) or away from the studio says what it is.
		name: away || !slots ? row.title : undefined,
		venue: away ? venues[row.venue].name : undefined,
		note: row.note,
		slots,
		times: row.times,
		edit: row.edit,
		poster: options.poster,
		tiers: options.tiers ?? row.tiers,
	};
}

/** The mockup's order: the studio's Friday, then the two hotel Fridays, then Saturday. */
export function mockupOrder<T extends { id: string }>(rows: T[]): T[] {
	const order = ["tuesday", "wednesday", "thursday", "friday", "w-osaka", "moxy", "saturday"];
	const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
	return [...rows].sort((a, b) => rank(a.id) - rank(b.id));
}
