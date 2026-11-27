import type { Lang, PriceTier, Slot } from "@/data/types";
import { s } from "./strings";

/** A night runs past midnight: "00:30" comes after "23:00", until six in the morning. */
const nightOrder = (time: string) => (time < "06:00" ? 24 * 60 : 0) + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Slots in the order they happen on the night. */
export const bySlotTime = (slots: Slot[]) => [...slots].sort((a, b) => nightOrder(a.start) - nightOrder(b.start));

/** Doors and first start time, as the Japanese "OPEN / START" convention shows them. */
export const doorsAndStart = (slots: Slot[]) => {
	const sorted = bySlotTime(slots);
	const doors = sorted.find((slot) => slot.kind === "doors")?.start;
	const first = sorted.find((slot) => slot.kind !== "doors");
	const last = sorted.at(-1);
	return { doors, start: first?.start, end: last?.end };
};

export const timesLine = (slots: Slot[], lang: Lang) => {
	const { doors, start, end } = doorsAndStart(slots);
	const str = s(lang);
	if (doors && start) {
		return lang === "ja"
			? `${str.doors} ${doors}　${str.start} ${start}`
			: `${str.doors} ${doors}, ${str.start} ${start}`;
	}
	if (start && end) return `${start}–${end}`;
	if (start) return lang === "ja" ? `${start}〜` : `${str.from} ${start}`;
	return "";
};

export const lowestPrice = (prices: PriceTier[]) => {
	const open = prices.filter((tier) => !tier.soldOut);
	const pool = open.length ? open : prices;
	if (!pool.length) return undefined;
	return Math.min(...pool.map((tier) => tier.amount));
};

export const paragraphs = (text: string) =>
	text
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean);
