import { afterEach, describe, expect, test } from "vitest";
import { isNamed } from "@/content/labels";
import { applyContent, applySocial, isLongText, leafAt, pages, registry, rowsOf, type SavedContent, type TrackRef } from "@/content/registry";
import { copy } from "@/data/copy";
import { faq } from "@/data/faq";
import { groupPrices, hireEquipment, tiers } from "@/data/prices";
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
		for (const leaf of all) {
			expect(pages, leaf.key).toContain(leaf.page);
			expect(leaf.place, leaf.key).not.toBe("");
		}
	});

	test("a class night's note gets a box of several lines, so an editor can break it, and keeps its field name", () => {
		for (const night of ["tuesday", "saturday"]) {
			const leaf = registry.texts.find((text) => text.key === `prices.groupPrices.${night}.note`);
			expect(leaf?.field).toBe(`group_prices_${night}_note`);
			expect(leaf && isLongText(leaf), night).toBe(true);
		}
		// A short text elsewhere stays one line.
		const day = registry.texts.find((text) => text.key === "prices.groupPrices.wednesday.day");
		expect(day && isLongText(day)).toBe(false);
	});

	test("a page text's box is as tall as its wording, from three lines up to eight", () => {
		const note = registry.texts.find((text) => text.key === "prices.groupPrices.saturday.note");
		expect(note && rowsOf(note.initial)).toBe(3);
		const history = registry.texts.find((text) => text.key === "copy.about.history");
		expect(history && rowsOf(history.initial)).toBe(8);
		expect(rowsOf({ ja: "一行目\n二行目\n三行目", en: "One\nTwo\nThree" })).toBe(4);
	});

	test("every field of the page forms is named in Japanese and English from the dictionary, not from its key", () => {
		for (const leaf of [...registry.texts, ...registry.lists]) {
			expect(isNamed(leaf.key, leaf.page), leaf.key).toBe(true);
			expect(leaf.label.ja, leaf.key).toMatch(/[ぁ-んァ-ヶ一-龠]/);
			expect(leaf.label.en, leaf.key).toMatch(/^[A-Z0-9]/);
		}
		const label = (key: string) => registry.texts.find((text) => text.key === key)?.label;
		expect(label("prices.groupPrices.saturday.note")).toEqual({ ja: "土曜日の補足", en: "Saturday: note" });
		expect(label("views.venueHire.title")).toEqual({ ja: "ページタイトル", en: "Page title" });
		expect(label("views.home.lessonsLink")).toEqual({ ja: "レッスンへのリンク", en: "Link to Lessons" });
	});

	test("no two fields of a form share a name", () => {
		for (const form of registry.forms) {
			const names = form.fields.map((leaf) => `${leaf.label.ja} / ${leaf.label.en}`);
			expect(new Set(names).size, `${form.collection}: ${names.filter((name, i) => names.indexOf(name) !== i)}`).toBe(names.length);
		}
	});

	test("each page's entries are titled by the page's title, which comes first in its form, then its intro", () => {
		const titles = Object.fromEntries(registry.forms.map((form) => [form.page, form.titleField]));
		expect(titles).toEqual({
			home: "hero_line",
			lessons: "title",
			events: "title",
			rental: "title",
			about: "title",
			access: "title",
			site: "tagline",
		});
		for (const form of registry.forms) expect(form.fields[0]?.field, form.collection).toBe(form.titleField);
		const lessons = registry.forms.find((form) => form.page === "lessons");
		expect(lessons?.fields.slice(0, 2).map((leaf) => leaf.field)).toEqual(["title", "intro"]);
		// The class nights' and the prices' texts come after the page's own, then the headings of the questions at
		// its foot.
		const firstPrice = lessons?.fields.findIndex((leaf) => leaf.key.startsWith("prices.")) ?? -1;
		expect(firstPrice).toBeGreaterThan(0);
		const rest = lessons?.fields.slice(firstPrice).map((leaf) => leaf.key.split(".")[0]) ?? [];
		const headings = faq.length;
		expect(rest.slice(-headings)).toEqual(faq.map(() => "faq"));
		expect(rest.slice(0, -headings).every((root) => root === "prices")).toBe(true);
		// A hotel night's heading comes from the weekly schedule, so it is no field.
		expect(lessons?.fields.some((leaf) => leaf.key === "prices.groupPrices.w-osaka.day")).toBe(false);
	});

	test("the Venue Hire form is named after the page, and keeps its collection", () => {
		const form = registry.forms.find((entry) => entry.page === "rental");
		expect(form?.label).toBe("Venue hire");
		expect(form?.collection).toBe("page_rental");
		expect(form?.slug).toBe("venue-hire");
	});

	test("every page text and list is a field of its page's form", () => {
		const placed = registry.forms.flatMap((form) => form.fields);
		expect(placed).toHaveLength(registry.texts.length + registry.lists.length);
		for (const form of registry.forms) {
			const names = form.fields.map((leaf) => leaf.field);
			expect(new Set(names).size, form.collection).toBe(names.length);
			// D1 allows 100 columns in a table, and an entry table has about 15 of its own.
			expect(names.length, form.collection).toBeLessThan(80);
			for (const name of names) expect(name, form.collection).toMatch(/^[a-z][a-z0-9_]{0,62}$/);
		}
	});

	test("covers page copy, page-level texts, prices and contact details", () => {
		const keys = new Set(registry.texts.map((leaf) => leaf.key));
		expect(keys).toContain("copy.home.hero.headline");
		expect(keys).toContain("views.home.eventsTitle");
		expect(keys).toContain("site.address");
		expect(keys).toContain("faq.first-visit.title");
		expect(registry.prices.map((leaf) => leaf.key)).toContain("prices.tiers.twoClasses.two-classes");
		expect(registry.details.map((leaf) => leaf.key)).toEqual(expect.arrayContaining(["site.phone", "site.email"]));
	});

	test("the short labels inside components are not offered for editing", () => {
		expect(registry.texts.some((leaf) => leaf.key.startsWith("ui."))).toBe(false);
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

describe("lists", () => {
	const key = "prices.hireEquipment";
	const list = () => registry.lists.find((leaf) => leaf.key === key);

	test("bullets and steps are lists; prices and items picked by id are not", () => {
		const keys = registry.lists.map((leaf) => leaf.key);
		expect(keys).toEqual(expect.arrayContaining([key, "copy.home.firstNight.steps"]));
		expect(keys.some((k) => k.includes("tiers") || k.includes("groupPrices") || k.includes("hireSpecs"))).toBe(false);
		expect(registry.lists.find((leaf) => leaf.key === "copy.home.firstNight.steps")?.columns).toMatchObject([{ key: "title" }, { key: "body" }]);
	});

	test("rows can be added, removed and reordered, and the same array is kept", () => {
		const before = hireEquipment;
		const start = [...hireEquipment];
		save({ lists: { [key]: [{ text_ja: "ミラーボール", text_en: "Mirror ball" }, { text_ja: start[0]?.ja }] } });
		expect(hireEquipment).toBe(before);
		// A row written in one language shows in both.
		expect(hireEquipment).toEqual([{ ja: "ミラーボール", en: "Mirror ball" }, { ja: start[0]?.ja, en: start[0]?.ja }]);
		save({ lists: { [key]: [] } });
		expect(hireEquipment).toEqual([]);
		applyContent(nothing());
		expect(hireEquipment).toEqual(start);
	});

	test("a list of steps keeps its columns, and empty rows are dropped", () => {
		save({
			lists: {
				"copy.home.firstNight.steps": [
					{ title_ja: "受付", title_en: "Reception", body_ja: "料金を払います。", body_en: "" },
					{ title_ja: " ", title_en: "", body_ja: "" },
				],
			},
		});
		expect(copy.home.firstNight.steps).toEqual([{ title: { ja: "受付", en: "Reception" }, body: { ja: "料金を払います。", en: "料金を払います。" } }]);
	});

	test("the starting rows are what the form is seeded with", () => {
		expect(list()?.initial).toEqual(hireEquipment.map((item) => ({ text_ja: item.ja, text_en: item.en })));
		const steps = registry.lists.find((leaf) => leaf.key === "copy.home.firstNight.steps")?.initial[0];
		expect(Object.keys(steps ?? {})).toEqual(expect.arrayContaining(["title_ja", "title_en", "body_ja", "body_en"]));
	});
});

describe("applyContent", () => {
	test("a saved text replaces the starting wording, one language at a time", () => {
		const start = { ...copy.home.hero.headline };
		save({ texts: { "copy.home.hero.headline": { en: "Come and dance." } } });
		expect(copy.home.hero.headline).toEqual({ ja: start.ja, en: "Come and dance." });
		save({ texts: { "copy.home.hero.headline": { en: undefined } } });
		expect(copy.home.hero.headline).toEqual(start);
	});

	test("an emptied text stays empty, so the page leaves it out; only a text with nothing stored shows the starting wording", () => {
		const start = { ...copy.home.about.body };
		save({ texts: { "copy.home.about.body": { ja: " ", en: "" } } });
		expect(copy.home.about.body).toEqual({ ja: "", en: "" });
		save({ texts: { "copy.home.about.body": { ja: "", en: undefined } } });
		expect(copy.home.about.body).toEqual({ ja: "", en: start.en });
		applyContent(nothing());
		expect(copy.home.about.body).toEqual(start);
	});

	test("a page's title and intro are required, and keep the starting wording if the dashboard holds them empty", () => {
		const required = registry.texts.filter((leaf) => leaf.required).map((leaf) => leaf.key);
		expect(required).toEqual(expect.arrayContaining(["copy.lessons.title", "copy.lessons.intro", "site.description", "views.news.title"]));
		expect(required).not.toContain("copy.home.about.body");
		// How to book and pay, and that a night is private, are facts a visitor needs.
		expect(required).toEqual(
			expect.arrayContaining(["copy.events.event.booking.required", "copy.events.event.payAtDoor", "copy.shared.nights.booking.walk-in", "copy.shared.nights.privateNote"]),
		);
		expect(required).not.toContain("copy.events.event.bring");
		const start = { ...copy.lessons.title };
		save({ texts: { "copy.lessons.title": { ja: "", en: "" } } });
		expect(copy.lessons.title).toEqual(start);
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

	test("contact details update their links", () => {
		save({ details: { "site.phone": "06-1234-5678", "site.email": "hello@example.com" } });
		expect(site).toMatchObject({
			phone: "06-1234-5678",
			phoneHref: "tel:+81612345678",
			email: "hello@example.com",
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

	test("a photo's entry shows the file it holds: an upload, another of the site's files, or the original", () => {
		const leaf = registry.photos[0]!;
		const original = { ...leaf.initial };
		save({ photos: { [leaf.key]: { src: "/_emdash/api/media/file/01ABC.jpg", width: 800, height: 600, alt: {} } } });
		expect(leaf.photo).toMatchObject({ src: "/_emdash/api/media/file/01ABC.jpg", width: 800, height: 600 });
		const other = registry.photos[1]!.initial.src;
		save({ photos: { [leaf.key]: { src: other, alt: {} } } });
		expect(leaf.photo.src).toBe(other);
		save({ photos: { [leaf.key]: { src: original.src, width: original.width, height: original.height, alt: {} } } });
		expect(leaf.photo).toMatchObject({ src: original.src, width: original.width, height: original.height });
		save({ photos: { [leaf.key]: { alt: {} } } });
		expect(leaf.photo.src).toBe(original.src);
	});

	test("a photo's entry that holds a site file no longer there shows the photo in the code", () => {
		const leaf = registry.photos[0]!;
		save({ photos: { [leaf.key]: { src: "/photos/renamed-since.jpg", width: 10, height: 10, alt: {} } } });
		expect(leaf.photo).toMatchObject({ src: leaf.initial.src, width: leaf.initial.width, height: leaf.initial.height });
	});

	test("a contact detail that cannot be used keeps the starting one", () => {
		save({ details: { "site.phone": "call me", "site.email": "not an email" } });
		expect(site.phone).toBe("090-8574-3272");
		expect(site.email).toBe("vidalatinajapan@hotmail.com");
	});

	test("question headings can be changed; the questions themselves live in their own list", () => {
		save({ texts: { "faq.first-visit.title": { en: "Before you come" } } });
		expect(faq.find((group) => group.id === "first-visit")?.title.en).toBe("Before you come");
		expect(registry.texts.filter((leaf) => leaf.key.startsWith("faq.")).every((leaf) => leaf.key.endsWith(".title"))).toBe(true);
	});
});

describe("finding a text's field, for edit mode", () => {
	test("a page's text is found by the object the pages read, a view's text and a contact detail by where they live", () => {
		expect(leafAt(copy.home.hero.headline)?.key).toBe("copy.home.hero.headline");
		const [name] = Object.keys(viewTexts.home.ja);
		if (!name) throw new Error("The home page has no view texts.");
		expect(leafAt(viewTexts.home.ja, name)?.key).toBe(`views.home.${name}`);
		expect(leafAt(viewTexts.home.en, name)).toBe(leafAt(viewTexts.home.ja, name));
		expect(leafAt(site, "phone")?.key).toBe("site.phone");
		expect(leafAt(site, "phoneHref")).toBeUndefined();
	});

	test("a saved text keeps its object, so it is still found once the dashboard's wording is in", () => {
		save({ texts: { "copy.home.hero.headline": { en: "Dance with us" } } });
		expect(copy.home.hero.headline.en).toBe("Dance with us");
		expect(leafAt(copy.home.hero.headline)?.key).toBe("copy.home.hero.headline");
	});

	test("the tracker is told of each saved list row's texts and of each price's name and note, and changes nothing", () => {
		const list = registry.lists[0];
		const column = list?.columns.find((c) => !c.shared);
		if (!list || !column) throw new Error("The registry has no list with a text column.");
		const told: { ref: TrackRef; text: object }[] = [];
		applyContent(
			{ ...nothing(), lists: { [list.key]: [{ [`${column.key}_ja`]: "一行", [`${column.key}_en`]: "One row" }] } },
			registry,
			(ref, text) => void told.push({ ref, text }),
		);
		expect(told.some(({ ref }) => ref.kind === "list" && ref.leaf === list)).toBe(true);
		const label = tiers.barTime[0]?.label;
		expect(told.some(({ ref, text }) => ref.kind === "price" && ref.part === "name" && text === label)).toBe(true);
		expect(label?.en).toBe(registry.prices.find((leaf) => leaf.tier === tiers.barTime[0])?.initial.label.en);
	});
});
