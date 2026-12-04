import { describe, expect, test } from "vitest";
import { type EventRecord, toEvents } from "@/lib/event-records";
import { osakaDay } from "@/lib/format";

const ja: EventRecord = {
	slug: "winter-party",
	locale: "ja",
	translationGroup: "g1",
	title: "ウィンターパーティー",
	date: "2026-12-05T03:00:00.000Z",
	venue: "studio",
	kind: "party",
	styles: ["bachata", "salsa"],
	booking: "recommended",
	summary: "冬のパーティー。",
	body: "一段落目。\n\n二段落目。",
	slots: [
		{ start: "9:30", label: "開場", label_en: "Doors", kind: "doors" },
		{ start: "20:00", end: "23:00", label: "パーティー", kind: "party", style: "social" },
		{ start: "soon", label: "時刻のない行" },
		{ start: "21:00" },
	],
	prices: [
		{ label: "前売り", label_en: "Advance", amount: 2500, note: "1ドリンク付き", pay_url: "https://tickets.example/a" },
		{ label: "当日", amount: "3000", sold_out: true },
		{ label: "金額なし" },
		{ amount: 1000 },
	],
	capacity: 40,
};

const en: EventRecord = {
	...ja,
	locale: "en",
	slug: "winter-party-en",
	title: "Winter party",
	summary: "A party for winter.",
	body: "",
	// A stale copy of the shared fields: the Japanese entry decides.
	venue: "w-osaka",
	prices: [],
};

describe("toEvents", () => {
	test("joins the two languages of an event", () => {
		const { events } = toEvents([en, ja]);
		expect(events).toHaveLength(1);
		const event = events[0];
		expect(event).toMatchObject({
			slug: "winter-party",
			aliases: ["winter-party-en"],
			title: { ja: "ウィンターパーティー", en: "Winter party" },
			summary: { ja: "冬のパーティー。", en: "A party for winter." },
			date: "2026-12-05",
			venue: "studio",
			kind: "party",
			booking: "recommended",
			capacity: 40,
		});
		// An empty English text shows the Japanese.
		expect(event?.body.en).toBe(ja.body);
		// Styles keep the site's order, whatever order they were ticked in.
		expect(event?.styles).toEqual(["salsa", "bachata"]);
	});

	test("an event written in one language shows in both", () => {
		const { events } = toEvents([ja]);
		expect(events[0]?.title).toEqual({ ja: "ウィンターパーティー", en: "ウィンターパーティー" });
		expect(events[0]?.aliases).toBeUndefined();
		const onlyEnglish = toEvents([{ ...en, translationGroup: "g2" }]).events[0];
		expect(onlyEnglish?.slug).toBe("winter-party-en");
		expect(onlyEnglish?.title.ja).toBe("Winter party");
	});

	test("an event names its own entry in each language, even when another event's slug is the same", () => {
		// A's English entry has its own slug, which is B's Japanese slug; C, in English only, has A's Japanese slug.
		const a = toEvents([
			{ ...ja, id: "a-ja", slug: "matsuri", translationGroup: "a" },
			{ ...en, id: "a-en", slug: "festival", translationGroup: "a" },
			{ ...ja, id: "b-ja", slug: "festival", translationGroup: "b" },
			{ ...en, id: "c-en", slug: "matsuri", translationGroup: "c" },
		]).events;
		expect(a.map((event) => event.entries)).toEqual([{ ja: "a-ja", en: "a-en" }, { ja: "b-ja" }, { en: "c-en" }]);
		expect(toEvents([{ ...ja, id: undefined }]).events[0]?.entries).toBeUndefined();
	});

	test("reads time rows and drops the ones it cannot use", () => {
		const { slots } = toEvents([ja]).events[0] ?? { slots: [] };
		expect(slots).toEqual([
			{ start: "09:30", label: { ja: "開場", en: "Doors" }, kind: "doors" },
			{ start: "20:00", end: "23:00", label: { ja: "パーティー", en: "パーティー" }, kind: "party", style: "social" },
		]);
	});

	test("reads price rows and drops the ones it cannot use", () => {
		const { prices } = toEvents([ja]).events[0] ?? { prices: [] };
		expect(prices).toEqual([
			{
				id: "tier-1",
				label: { ja: "前売り", en: "Advance" },
				amount: 2500,
				note: { ja: "1ドリンク付き", en: "1ドリンク付き" },
				payUrl: "https://tickets.example/a",
			},
			{ id: "tier-2", label: { ja: "当日", en: "当日" }, amount: 3000, soldOut: true },
		]);
	});

	test("unknown choices fall back instead of breaking the page", () => {
		const event = toEvents([{ ...ja, venue: "elsewhere", kind: "rave", booking: "", styles: null, slots: "x", prices: null }])
			.events[0];
		expect(event).toMatchObject({ venue: "studio", kind: "party", booking: "recommended", styles: [], slots: [], prices: [] });
	});

	test("skips entries without a slug or a title, and other languages", () => {
		const { events } = toEvents([
			{ ...ja, slug: null },
			{ ...ja, translationGroup: "g3", title: "  " },
			{ ...ja, translationGroup: "g4", locale: "fr" },
		]);
		expect(events).toEqual([]);
	});

	test("an uploaded flyer becomes the event's photo; otherwise the fallback is used", () => {
		const uploaded = toEvents([{ ...ja, flyer: { src: "/media/flyer.jpg", width: 800, height: 1000, alt: "" } }]);
		expect(uploaded.events[0]?.photoId).toBe("flyer:winter-party");
		expect(uploaded.photos).toEqual([
			{
				id: "flyer:winter-party",
				src: "/media/flyer.jpg",
				width: 800,
				height: 1000,
				alt: { ja: "ウィンターパーティー", en: "ウィンターパーティー" },
			},
		]);
		// A file stored by the dashboard has a storage key instead of an address.
		const stored = toEvents([{ ...ja, flyer: { width: 850, height: 1200, meta: { storageKey: "01ABC.01DEF.jpg" } } }]);
		expect(stored.photos[0]?.src).toBe("/_emdash/api/media/file/01ABC.01DEF.jpg");
		expect(toEvents([{ ...ja, flyer: { meta: { storageKey: "../secret" } } }]).photos).toEqual([]);
		const fallback = toEvents([ja], { "winter-party": "holiday-night" });
		expect(fallback.events[0]?.photoId).toBe("holiday-night");
		expect(fallback.photos).toEqual([]);
		expect(toEvents([ja]).events[0]?.photoId).toBeUndefined();
	});

	test("sorts events soonest first", () => {
		const later = { ...ja, translationGroup: "g5", slug: "later", date: "2026-12-20T03:00:00.000Z" };
		expect(toEvents([later, ja]).events.map((e) => e.slug)).toEqual(["winter-party", "later"]);
	});
});

describe("osakaDay", () => {
	test("gives the day in Japan, not in UTC", () => {
		expect(osakaDay("2026-12-04T15:00:00.000Z")).toBe("2026-12-05");
		expect(osakaDay("2026-12-05T14:59:00.000Z")).toBe("2026-12-05");
		expect(osakaDay(new Date("2026-12-05T03:00:00.000Z"))).toBe("2026-12-05");
	});
});
