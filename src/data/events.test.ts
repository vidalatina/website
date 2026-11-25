import { describe, expect, test } from "vitest";
import { startingEvents as events, findEvent, recurringFormats, upcomingEvents } from "@/data/events";

const getEvent = (slug: string) => findEvent(events, slug);
import type { L10n } from "@/data/types";

const isL10n = (value: unknown): value is L10n =>
	typeof value === "object" &&
	value !== null &&
	!Array.isArray(value) &&
	Object.keys(value).sort().join() === "en,ja" &&
	typeof (value as L10n).ja === "string";

/** Every L10n object found anywhere inside `value`, with its path. */
const collectL10n = (value: unknown, path = ""): [string, L10n][] => {
	if (isL10n(value)) return [[path, value]];
	if (Array.isArray(value)) return value.flatMap((v, i) => collectL10n(v, `${path}[${i}]`));
	if (typeof value === "object" && value !== null)
		return Object.entries(value).flatMap(([k, v]) => collectL10n(v, `${path}.${k}`));
	return [];
};

describe("events", () => {
	test("slugs are unique and resolve", () => {
		const slugs = events.map((e) => e.slug);
		expect(new Set(slugs).size).toBe(slugs.length);
		for (const slug of slugs) expect(getEvent(slug)?.slug).toBe(slug);
		expect(getEvent("nope")).toBeUndefined();
	});

	test("covers 21 November to 31 December 2026", () => {
		expect(events.map((e) => e.date).sort()).toEqual([
			"2026-11-21",
			"2026-11-23",
			"2026-11-27",
			"2026-12-11",
			"2026-12-18",
			"2026-12-19",
			"2026-12-20",
			"2026-12-26",
			"2026-12-31",
		]);
	});

	test("upcoming from today starts with Gabriel Palatchi", () => {
		const upcoming = upcomingEvents(events, "2026-11-25");
		expect(upcoming[0].slug).toBe("gabriel-palatchi-solo-piano");
		expect(upcoming.every((e) => e.date >= "2026-11-25")).toBe(true);
		expect(upcoming.map((e) => e.date)).toEqual([...upcoming.map((e) => e.date)].sort());
		expect(upcomingEvents(events, "2026-11-25", 2)).toHaveLength(2);
		expect(upcomingEvents(events, "2027-01-01")).toEqual([]);
	});

	test("advance and door prices are separate tiers, with no payment links", () => {
		const palatchi = getEvent("gabriel-palatchi-solo-piano");
		expect(palatchi?.prices.map((p) => [p.id, p.amount])).toEqual([
			["advance", 4000],
			["door", 4500],
		]);
		const jazz = getEvent("jazz-book-lounge-vol-1");
		expect(jazz?.prices.map((p) => p.amount)).toEqual([2000, 2500]);
		for (const event of events) for (const tier of event.prices) expect(tier.payUrl).toBeUndefined();
	});

	test("every L10n string is filled in both languages", () => {
		const strings = collectL10n({ events, recurringFormats });
		expect(strings.length).toBeGreaterThan(80);
		for (const [path, text] of strings) {
			expect(text.ja.trim(), `${path}.ja`).not.toBe("");
			expect(text.en.trim(), `${path}.en`).not.toBe("");
		}
	});
});
