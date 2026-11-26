import { afterEach, describe, expect, test } from "vitest";
import { applyContent, applySocial, pages, registry, type SavedContent } from "@/content/registry";
import { copy } from "@/data/copy";
import { faq } from "@/data/faq";
import { groupPrices, partyPackage, tiers } from "@/data/prices";
import { site, venues } from "@/data/site";
import { viewTexts } from "@/data/view-texts";

const nothing = (): SavedContent => ({ texts: {}, prices: {}, details: {} });
const save = (part: Partial<SavedContent>) => applyContent({ ...nothing(), ...part });

// The content is shared by every test in the file: put it back after each one.
afterEach(() => {
	applyContent(nothing());
	applySocial();
});

describe("registry", () => {
	test("every entry has its own key, a known page and a place", () => {
		const all = [...registry.texts, ...registry.prices, ...registry.details];
		expect(new Set(all.map((leaf) => leaf.key)).size).toBe(all.length);
		expect(new Set(registry.texts.map((leaf) => leaf.slug)).size).toBe(registry.texts.length);
		for (const leaf of all) {
			expect(pages, leaf.key).toContain(leaf.page);
			expect(leaf.place, leaf.key).not.toBe("");
		}
	});

	test("covers page copy, page-level texts, prices and contact details", () => {
		const keys = new Set(registry.texts.map((leaf) => leaf.key));
		expect(keys).toContain("copy.home.hero.headline");
		expect(keys).toContain("views.home.eventsTitle");
		expect(keys).toContain("site.address");
		expect(keys).toContain("faq.classes.title");
		expect(registry.prices.map((leaf) => leaf.key)).toContain("prices.tiers.twoClasses.two-classes");
		expect(registry.details.map((leaf) => leaf.key)).toEqual(expect.arrayContaining(["site.phone", "site.email"]));
	});

	test("a price shared by several nights is listed once", () => {
		expect(groupPrices.find((row) => row.id === "tuesday")?.tiers).toBe(tiers.barTime);
		expect(registry.prices.filter((leaf) => leaf.tier === tiers.barTime[0])).toHaveLength(1);
	});

	test("starting texts are not empty in either language", () => {
		for (const leaf of registry.texts) {
			expect(leaf.initial.ja, leaf.key).not.toBe("");
			expect(leaf.initial.en, leaf.key).not.toBe("");
		}
	});
});

describe("applyContent", () => {
	test("a saved text replaces the starting wording, one language at a time", () => {
		const start = { ...copy.home.hero.headline };
		save({ texts: { "copy.home.hero.headline": { en: "Come and dance." } } });
		expect(copy.home.hero.headline).toEqual({ ja: start.ja, en: "Come and dance." });
		save({ texts: { "copy.home.hero.headline": { ja: " ", en: "" } } });
		expect(copy.home.hero.headline).toEqual(start);
	});

	test("page-level texts follow too", () => {
		const start = viewTexts.home.ja.eventsTitle;
		save({ texts: { "views.home.eventsTitle": { ja: "今月のイベント" } } });
		expect(viewTexts.home.ja.eventsTitle).toBe("今月のイベント");
		applyContent(nothing());
		expect(viewTexts.home.ja.eventsTitle).toBe(start);
	});

	test("the studio address is one text, shared with the venue", () => {
		save({ texts: { "site.address": { en: "New address" } } });
		expect(site.address.en).toBe("New address");
		expect(venues.studio.address.en).toBe("New address");
	});

	test("a saved price changes the amount, name and note everywhere it shows", () => {
		const key = "prices.tiers.barTime.entry";
		save({ prices: { [key]: { amount: 1800, label: { en: "Entry" }, note: { ja: "ドリンク別", en: "" } } } });
		const tuesday = groupPrices.find((row) => row.id === "tuesday")?.tiers[0];
		expect(tuesday).toMatchObject({
			amount: 1800,
			label: { ja: "入場(バータイム)", en: "Entry" },
			// English falls back to the Japanese note.
			note: { ja: "ドリンク別", en: "ドリンク別" },
		});
		// Other prices that started with the same note keep theirs.
		expect(tiers.oneClass[0]?.note?.ja).toBe("1ドリンク付き");
	});

	test("clearing a price's note removes it, and removing the entry brings everything back", () => {
		const key = "prices.tiers.barTime.entry";
		save({ prices: { [key]: { amount: 1500, label: {}, note: {} } } });
		expect(tiers.barTime[0]?.note).toBeUndefined();
		applyContent(nothing());
		expect(tiers.barTime[0]).toMatchObject({ amount: 1500, note: { ja: "1ドリンク付き", en: "Includes one drink" } });
	});

	test("an amount that is not a usable number keeps the starting price", () => {
		save({ prices: { "prices.tiers.barTime.entry": { amount: -5 } } });
		expect(tiers.barTime[0]?.amount).toBe(1500);
		save({ prices: { "prices.tiers.barTime.entry": { amount: Number.NaN } } });
		expect(tiers.barTime[0]?.amount).toBe(1500);
	});

	test("the party calculator follows the per-person price", () => {
		save({ prices: { "prices.partyPackage.tiers.per-person": { amount: 3300 } } });
		expect(partyPackage.perPerson).toBe(3300);
	});

	test("contact details update their links", () => {
		save({ details: { "site.phone": "06-1234-5678", "site.email": "hello@example.com" } });
		expect(site).toMatchObject({
			phone: "06-1234-5678",
			phoneHref: "tel:+81612345678",
			email: "hello@example.com",
			emailHref: "mailto:hello@example.com",
		});
	});

	test("social accounts come from the dashboard's settings, as a link or a name", () => {
		const start = { instagram: { ...site.instagram }, facebook: site.facebook.url, youtube: site.youtube.url };
		const expected = { handle: "@newname", url: "https://www.instagram.com/newname/", dmUrl: "https://ig.me/m/newname" };
		applySocial({ instagram: "https://www.instagram.com/newname/", facebook: "newpage", youtube: "@NewChannel" });
		expect(site.instagram).toEqual(expected);
		expect(site.facebook.url).toBe("https://www.facebook.com/newpage");
		expect(site.youtube.url).toBe("https://www.youtube.com/@NewChannel");
		applySocial({ instagram: "@newname" });
		expect(site.instagram).toEqual(expected);
		// Not set, or not something that can be a link: the accounts in the code stay.
		applySocial({ instagram: "not an account!", facebook: "javascript:alert(1)", youtube: "" });
		expect(site.instagram).toEqual(start.instagram);
		expect(site.facebook.url).toBe(start.facebook);
		applySocial();
		expect(site.youtube.url).toBe(start.youtube);
	});

	test("a contact detail that cannot be used keeps the starting one", () => {
		save({ details: { "site.phone": "call me", "site.email": "not an email" } });
		expect(site.phone).toBe("090-8574-3272");
		expect(site.email).toBe("vidalatinajapan@hotmail.com");
	});

	test("question headings can be changed; the questions themselves live in their own list", () => {
		save({ texts: { "faq.classes.title": { en: "About the classes" } } });
		expect(faq.find((group) => group.id === "classes")?.title.en).toBe("About the classes");
		expect(registry.texts.filter((leaf) => leaf.key.startsWith("faq.")).every((leaf) => leaf.key.endsWith(".title"))).toBe(true);
	});
});
