import type { GroupPriceGroup } from "@/components/vl/pricing/GroupPrices";
import type { GroupPriceRow } from "@/data/prices";
import { venues } from "@/data/site";
import type { Photo } from "@/data/types";

/**
 * One card per night, from a row of `scheduleRows()`: the day, what the night is called when it is not plain,
 * which weeks have which classes, its hours one per line with their start and end ("19:30–20:30 Salsa On1 or
 * Bachata"), and its prices. A night of one long session (Tuesday) is named, with its hours under the name.
 */
export function nightCard(row: GroupPriceRow, options: { poster?: Photo; tiers?: GroupPriceRow["tiers"] } = {}): GroupPriceGroup {
	const away = row.venue !== "studio";
	const hours = row.hours ?? [];
	const time = (hour: (typeof hours)[number]) => (hour.end ? `${hour.start}–${hour.end}` : hour.start);
	const single = hours.length === 1 ? hours[0] : undefined;
	return {
		id: row.id,
		title: row.day,
		name: away || single ? row.title : undefined,
		venue: away ? venues[row.venue].name : undefined,
		lines: row.lines,
		note: row.note,
		slots: single ? undefined : hours.map((hour) => ({ time: time(hour), label: hour.label })),
		timetables: row.timetables?.map((table) => ({ lines: table.lines, slots: table.hours.map((hour) => ({ time: time(hour), label: hour.label })), edit: table.edit })),
		times: single ? { ja: time(single), en: time(single) } : undefined,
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
