import type { Lang, PriceTier, Slot } from "@/data/types";
import { s } from "./strings";

/** Doors and first start time, as the Japanese "OPEN / START" convention shows them. */
export const doorsAndStart = (slots: Slot[]) => {
	const sorted = [...slots].sort((a, b) => a.start.localeCompare(b.start));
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
