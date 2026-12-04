/**
 * What search engines read about a page: one graph whose nodes point at each other, the studio's hours from
 * the weekly schedule, and descriptions that end on a whole sentence.
 */
import { generateBaseSeoContributions } from "emdash/page";
import { describe, expect, test } from "vitest";
import { registry } from "@/content/registry";
import { type RegularNight, startingRegularNights } from "@/data/schedule";
import type { Slot, VLEvent } from "@/data/types";
import { viewTexts } from "@/data/view-texts";
import { snippet } from "@/lib/format";
import { siteOrigin } from "@/lib/site-origin";
import { eventData, openingHours, pageGraph, postData, priceRange, questionData } from "@/lib/structured-data";

const label = { ja: "パーティー", en: "Party" };
const slot = (start: string, end?: string): Slot => ({ start, ...(end ? { end } : {}), label, kind: "party" });
const night = (weekday: number, slots: Slot[], extra: Partial<RegularNight> = {}): RegularNight => ({
	weekday,
	weeks: [],
	title: label,
	venue: "studio",
	styles: [],
	slots,
	booking: "walk-in",
	...extra,
});
const event = (venue: VLEvent["venue"]): VLEvent => ({
	slug: "night",
	title: { ja: "夜", en: "Night" },
	date: "2026-12-11",
	venue,
	styles: [],
	kind: "party",
	summary: { ja: "夜です。", en: "A night." },
	body: { ja: "", en: "" },
	slots: [slot("20:00", "23:00")],
	prices: [],
	booking: "walk-in",
});

/** Every `@id` a node points at, and every `@id` a node has. */
const idsOf = (graph: object[]) => {
	const own = new Set(graph.map((node) => (node as { "@id"?: string })["@id"]).filter(Boolean));
	const pointed = new Set<string>();
	const walk = (value: unknown, top: boolean) => {
		if (Array.isArray(value)) return value.forEach((item) => walk(item, false));
		if (value === null || typeof value !== "object") return;
		const keys = Object.keys(value);
		if (!top && keys.length === 1 && keys[0] === "@id") pointed.add((value as { "@id": string })["@id"]);
		for (const child of Object.values(value)) walk(child, false);
	};
	for (const node of graph) walk(node, true);
	return { own, pointed };
};

describe("opening hours", () => {
	test("a weekday runs from its first time to its last, and days with the same hours share a line", () => {
		const hours = openingHours([
			night(2, [slot("19:00", "23:00")]),
			night(3, [slot("19:00", "20:00"), slot("21:00", "23:00")]),
			night(6, [slot("20:00", "01:00")]),
		]);
		expect(hours).toEqual([
			{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday"], opens: "19:00", closes: "23:00" },
			{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "20:00", closes: "01:00" },
		]);
	});

	test("a night at a hotel, and a night without an end, give the studio no hours", () => {
		expect(openingHours([night(5, [slot("20:00", "23:00")], { venue: "w-osaka" }), night(4, [slot("19:00")])])).toEqual([]);
	});

	test("the weekly schedule in the code opens Tuesday to Saturday", () => {
		const days = openingHours(startingRegularNights()).flatMap((line) => line.dayOfWeek);
		expect([...days].sort()).toEqual(["Friday", "Saturday", "Thursday", "Tuesday", "Wednesday"]);
	});

	test("the price range runs from the cheapest way into a studio night to the dearest", () => {
		expect(priceRange([night(2, [], { prices: "barTime" }), night(3, [], { prices: "twoClasses" })])).toBe("¥1500-¥3500");
		expect(priceRange([night(2, [])])).toBeUndefined();
	});
});

describe("the page's graph", () => {
	const page = { lang: "en" as const, origin: siteOrigin, url: `${siteOrigin}/en/events/night`, name: "Night" };
	const trail = [
		{ name: "Vida Latina", path: "/" },
		{ name: "Night", path: "/events/night" },
	];

	test("every node a node points at is in the graph, on each kind of page", () => {
		const post = postData({ url: page.url, title: "Post", published: "2026-11-27T12:00:00.000Z" }, "en", siteOrigin);
		const graphs = [
			pageGraph({ ...page, url: `${siteOrigin}/en`, trail: [] }),
			pageGraph({ ...page, trail, nodes: [eventData(event("studio"), "en", siteOrigin)] }),
			pageGraph({ ...page, trail, nodes: [eventData(event("w-osaka"), "en", siteOrigin)] }),
			pageGraph({ ...page, trail, nodes: [post] }),
			pageGraph({ ...page, trail, nodes: [questionData([{ question: "Q", answer: "A" }])] }),
			pageGraph({ ...page, url: undefined }),
		];
		for (const { "@graph": graph } of graphs) {
			const { own, pointed } = idsOf(graph);
			expect([...pointed].filter((id) => !own.has(id))).toEqual([]);
		}
	});

	test("a night at the studio is at the studio itself; a hotel is named with its address", () => {
		expect(eventData(event("studio"), "en", siteOrigin).location).toEqual({ "@id": `${siteOrigin}/#studio` });
		expect(eventData(event("w-osaka"), "en", siteOrigin).location).toMatchObject({ "@type": "Place", name: "W Osaka" });
	});

	test("an event has what Google's event results ask for: an end, a performer, the organiser's site, when tickets went on sale", () => {
		const tier = { id: "t", label: { ja: "前売", en: "Advance" }, amount: 3000 };
		const data = eventData({ ...event("studio"), prices: [tier], publishedAt: "2026-11-01T03:00:00.000Z" }, "en", siteOrigin);
		expect(data.endDate).toBe("2026-12-11T23:00:00+09:00");
		expect(data.organizer).toMatchObject({ "@id": `${siteOrigin}/#studio`, name: "Vida Latina", url: `${siteOrigin}/en` });
		expect(data.performer).toEqual({ "@type": "PerformingGroup", name: "Vida Latina", url: `${siteOrigin}/en` });
		expect(data.offers?.[0]).toMatchObject({ validFrom: "2026-11-01T03:00:00.000Z" });
	});

	test("an outside organiser has its own site, and a named performer is named", () => {
		const data = eventData(
			{ ...event("studio"), organizer: { ja: "劇団", en: "Theatre" }, organizerUrl: "https://example.com", performer: { ja: "トリオ", en: "Trio" } },
			"en",
			siteOrigin,
		);
		expect(data.organizer).toEqual({ "@type": "Organization", name: "Theatre", url: "https://example.com" });
		expect(data.performer).toEqual({ "@type": "PerformingGroup", name: "Trio" });
	});

	test("a concert with no end time ends on its day, and names no performer it was not given", () => {
		const data = eventData({ ...event("studio"), kind: "concert", slots: [slot("19:00")] }, "en", siteOrigin);
		expect(data.startDate).toBe("2026-12-11T19:00:00+09:00");
		expect(data.endDate).toBe("2026-12-11");
		expect(data.performer).toBeUndefined();
	});

	test("without end times, a timetable that runs past midnight ends the next day", () => {
		const late = eventData({ ...event("studio"), date: "2026-12-31", slots: [slot("20:00"), slot("25:00")] }, "en", siteOrigin);
		expect(late.endDate).toBe("2027-01-01");
		const small = eventData({ ...event("studio"), date: "2026-12-31", slots: [slot("20:00"), slot("01:00")] }, "en", siteOrigin);
		expect(small.endDate).toBe("2027-01-01");
	});

	test("a post is written and published by the studio", () => {
		const post = postData({ url: page.url, title: "Post", published: "2026-11-27T12:00:00.000Z" }, "ja", siteOrigin);
		expect(post.author).toEqual({ "@id": `${siteOrigin}/#studio` });
		expect(post.publisher).toEqual(post.author);
		expect(post.dateModified).toBe(post.datePublished);
	});

	test("the questions are the page itself, and the missing page has no page node", () => {
		const types = (graph: object[]) => graph.map((node) => (node as { "@type": string })["@type"]);
		const questions = pageGraph({ ...page, trail, nodes: [questionData([{ question: "Q", answer: "A" }])] })["@graph"];
		expect(types(questions)).toEqual(["WebSite", "EntertainmentBusiness", "FAQPage", "BreadcrumbList"]);
		expect(questions[2]).toMatchObject({ "@id": `${page.url}#webpage`, mainEntity: [{ name: "Q" }] });
		expect(types(pageGraph({ ...page, url: undefined })["@graph"])).toEqual(["WebSite", "EntertainmentBusiness"]);
	});

	test("EmDash writes no JSON-LD of its own for the layout's page, which names no site and no canonical", () => {
		for (const pageType of ["website", "article"] as const) {
			const made = generateBaseSeoContributions({ kind: "custom", pageType, url: page.url, path: "/", locale: null, title: "T", description: "D" } as never);
			expect(made.filter((item) => item.kind === "jsonld")).toEqual([]);
			expect(made.some((item) => item.kind === "link")).toBe(false);
		}
	});
});

describe("a description in a search result", () => {
	test("a short text is kept whole", () => {
		expect(snippet("Open Tuesday to Saturday.  Come along.", "en")).toBe("Open Tuesday to Saturday. Come along.");
	});

	test("a long text keeps the whole sentences that fit", () => {
		const first = "Weekly salsa, bachata and zouk classes with a party after each one, in a room that is also a bar, a small theatre and a live music venue.";
		expect(snippet(`${first} Beginners and people coming alone are welcome.`, "en")).toBe(first);
		const ja = `${"あ".repeat(70)}。${"い".repeat(70)}。`;
		expect(snippet(ja, "ja")).toBe(`${"あ".repeat(70)}。`);
	});

	test("one sentence that is too long is cut at a word", () => {
		const cut = snippet(`${"word ".repeat(40)}end.`, "en");
		expect(cut.length).toBeLessThanOrEqual(155);
		expect(cut).toMatch(/word…$/);
	});

	test("every page's starting description fits, in both languages", () => {
		for (const leaf of registry.texts.filter((text) => text.required)) {
			expect(snippet(leaf.initial.en, "en").length, leaf.key).toBeLessThanOrEqual(155);
			expect(snippet(leaf.initial.ja, "ja").length, leaf.key).toBeLessThanOrEqual(120);
		}
	});
});

describe("titles in search results", () => {
	test("each starting title fits a search result and names the studio", () => {
		for (const [view, table] of Object.entries(viewTexts) as [string, Record<"ja" | "en", { seoTitle?: string }>][]) {
			if (!table.en.seoTitle) continue;
			expect(table.en.seoTitle.length, view).toBeLessThanOrEqual(60);
			expect(table.ja.seoTitle?.length, view).toBeLessThanOrEqual(40);
			for (const title of [table.ja.seoTitle, table.en.seoTitle]) expect(title, view).toContain("Vida Latina");
		}
	});

	test("the field follows the page's title and intro in its form, and may be emptied", () => {
		const lessons = registry.forms.find((form) => form.page === "lessons");
		expect(lessons?.fields.slice(0, 3).map((leaf) => leaf.field)).toEqual(["title", "intro", "seo_title"]);
		const field = lessons?.fields[2];
		expect(field?.label).toEqual({ ja: "検索結果のタイトル", en: "Title in search results" });
		expect(field && "required" in field && field.required).toBeFalsy();
	});
});
