/**
 * Properties of reading events from the dashboard (event-records.ts) and of what search engines are told
 * about them (eventData in structured-data.ts), over random, half-filled entries in either language.
 *
 * Bugs these guard against: an event with no English entry, or a text written in one language only, had to
 * show the other's; and every link a page gives search engines must name the domain.
 */
import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { VLEvent } from "@/data/types";
import { bookings, danceStyles, type EventRecord, toEvents, toSlots, venues } from "@/lib/event-records";
import { addDays } from "@/lib/format";
import { siteOrigin } from "@/lib/site-origin";
import { eventData } from "@/lib/structured-data";

const messy = fc.oneof(fc.string({ maxLength: 6 }), fc.constant(""), fc.constant("  "), fc.constant(null), fc.constant(undefined), fc.integer());
/** What an editor might type in a time box. */
const time = fc.oneof(
	fc.tuple(fc.integer({ min: 0, max: 29 }), fc.integer({ min: 0, max: 59 }), fc.boolean()).map(([h, m, pad]) => `${pad ? String(h).padStart(2, "0") : h}:${String(m).padStart(2, "0")}`),
	fc.stringMatching(/^\d{1,2}[:：]\d{2}$/),
	messy,
);
const slotRow = fc.record({ start: time, end: time, label: messy, label_en: messy, kind: messy, style: messy });
const instant = fc.integer({ min: 1_700_000_000_000, max: 1_900_000_000_000 }).map((ms) => new Date(ms).toISOString());

const record = fc.record({
	slug: fc.option(fc.constantFrom("nye", "open-stage", "w-osaka"), { nil: null }),
	locale: fc.constantFrom("ja", "en", "fr"),
	translationGroup: fc.constantFrom("a", "b", "c"),
	title: messy,
	date: instant,
	venue: messy,
	kind: messy,
	styles: fc.option(fc.array(fc.constantFrom(...danceStyles, "tango")), { nil: null }),
	booking: messy,
	summary: messy,
	slots: fc.oneof(fc.array(slotRow, { maxLength: 4 }), messy),
	prices: fc.array(fc.record({ label: messy, amount: fc.oneof(fc.nat(), messy) }), { maxLength: 3 }),
}) as fc.Arbitrary<EventRecord>;
const records = fc.array(record, { maxLength: 8 });

const validClock = (value: string) => {
	const match = /^(\d{2}):(\d{2})$/.exec(value);
	return !!match && Number(match[1]) < 30 && Number(match[2]) < 60;
};

describe("toSlots", () => {
	test("every time kept is a clock time, hh:mm, whatever was typed", () => {
		fc.assert(
			fc.property(fc.array(slotRow, { maxLength: 6 }), (rows) =>
				toSlots(rows).every((slot) => validClock(slot.start) && (slot.end === undefined || validClock(slot.end))),
			),
		);
	});

	test("every slot kept has a name in both languages", () => {
		fc.assert(fc.property(fc.array(slotRow, { maxLength: 6 }), (rows) => toSlots(rows).every((slot) => !!slot.label.ja && !!slot.label.en)));
	});
});

describe("toEvents", () => {
	test("events come out in date order, each with a slug, a title in both languages and known choices", () => {
		fc.assert(
			fc.property(records, (list) => {
				const { events } = toEvents(list);
				return events.every(
					(event, i) =>
						(i === 0 || (events[i - 1]?.date ?? "") <= event.date) &&
						/^\d{4}-\d{2}-\d{2}$/.test(event.date) &&
						!!event.slug &&
						!!event.title.ja &&
						!!event.title.en &&
						venues.includes(event.venue) &&
						bookings.includes(event.booking) &&
						event.styles.every((s) => danceStyles.includes(s)),
				);
			}),
		);
	});

	test("one event per translation group at most", () => {
		fc.assert(
			fc.property(records, (list) => {
				const groups = new Set(list.filter((r) => r.slug && (r.locale === "ja" || r.locale === "en")).map((r) => r.translationGroup));
				return toEvents(list).events.length <= groups.size;
			}),
		);
	});
});

describe("eventData", () => {
	const event = records.map((list) => toEvents(list).events).filter((events) => events.length > 0);
	const lang = fc.constantFrom("ja" as const, "en" as const);

	test("an event ends after it starts, also when it runs past midnight; without an end time, on the day it starts or the next", () => {
		fc.assert(
			fc.property(event, lang, (events, l) =>
				events.every((ev) => {
					const data = eventData(ev, l, siteOrigin);
					const [start, end] = [String(data.startDate), String(data.endDate)];
					return end.includes("T") ? Date.parse(end) > Date.parse(start) : end >= ev.date && end <= addDays(ev.date, 1);
				}),
			),
		);
	});

	test("an event starts on its own day", () => {
		fc.assert(fc.property(event, lang, (events, l) => events.every((ev) => String(eventData(ev, l, siteOrigin).startDate).startsWith(ev.date))));
	});

	test("every address given to search engines names the domain", () => {
		fc.assert(
			fc.property(event, lang, (events, l) =>
				events.every((ev) => {
					const data = eventData(ev, l, siteOrigin, { id: "p", src: "/photos/x.jpg", width: 1, height: 1, alt: { ja: "", en: "" } });
					return String(data.url).startsWith(`${siteOrigin}/`) && (!data.image || String(data.image).startsWith(`${siteOrigin}/`));
				}),
			),
		);
	});
});

describe("examples the properties found", () => {
	const night = (slots: VLEvent["slots"]): VLEvent => ({
		slug: "nye",
		title: { ja: "年越し", en: "New Year's Eve" },
		date: "2026-12-31",
		venue: "moxy-honmachi",
		styles: [],
		kind: "party",
		summary: { ja: "", en: "" },
		body: { ja: "", en: "" },
		slots,
		prices: [],
		booking: "required",
	});
	const label = { ja: "パーティー", en: "Party" };

	test("a party from 20:00 to 01:00 ends at 1 am the next day", () => {
		const data = eventData(night([{ start: "20:00", end: "01:00", label, kind: "party" }]), "en", siteOrigin);
		expect(data.startDate).toBe("2026-12-31T20:00:00+09:00");
		expect(data.endDate).toBe("2027-01-01T01:00:00+09:00");
	});

	test("a party to 24:00 ends at midnight, and the latest end wins over the last row's", () => {
		const data = eventData(
			night([
				{ start: "20:00", end: "24:00", label, kind: "party" },
				{ start: "22:00", end: "22:30", label, kind: "show" },
				{ start: "23:59", label, kind: "other" },
			]),
			"ja",
			siteOrigin,
		);
		expect(data.endDate).toBe("2027-01-01T00:00:00+09:00");
	});

	test("a time with impossible minutes is dropped", () => {
		expect(toSlots([{ start: "0：70", label: "A" }])).toEqual([]);
		expect(toSlots([{ start: "25:00", label: "A" }])).toMatchObject([{ start: "25:00" }]);
	});
});
