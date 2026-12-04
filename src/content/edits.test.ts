/**
 * Edit mode: each text on the page finds the entry and field it is saved in (content/edits.ts). A wrong
 * answer lets an editor type over one text and save it into another, or into the other language's entry.
 *
 * The properties at the end state what `withEdits()` keeps over random content: a component is handed a
 * copy, never the shared content itself, and the copy differs only by the attributes.
 */
import fc from "fast-check";
import { afterEach, describe, expect, test } from "vitest";
import { addEvents, createEdits, ownEntryIds, targetIn, withEdits } from "@/content/edits";
import { applyContent, applySocial, registry, type SavedContent, type TextLeaf } from "@/content/registry";
import type { TranslatedRow } from "@/content/translated";
import { copy } from "@/data/copy";
import { tiers } from "@/data/prices";
import { site } from "@/data/site";
import type { EditAttrs, L10n, VLEvent } from "@/data/types";
import { viewTexts } from "@/data/view-texts";

const nothing = (): SavedContent => ({ texts: {}, prices: {}, details: {} });
afterEach(() => {
	applyContent(nothing());
	applySocial();
});

const row = (id: string, locale: string, group: string, extra: Record<string, unknown> = {}): TranslatedRow => ({
	id,
	slug: id,
	locale,
	translationGroup: group,
	...extra,
});

/** The form a page text is a field of, and that field. */
function formOf(key: string) {
	const form = registry.forms.find((f) => f.fields.some((leaf) => leaf.key === key));
	const leaf = form?.fields.find((l) => l.key === key) as TextLeaf | undefined;
	if (!form || !leaf) throw new Error(`No form has ${key}.`);
	return { collection: form.collection, field: leaf.field };
}

describe("a page's text", () => {
	const headline = formOf("copy.home.hero.headline");

	test("is the same field of its page's entry in each language", () => {
		const edits = createEdits({ [headline.collection]: [row("home-ja", "ja", "g"), row("home-en", "en", "g")] });
		expect(targetIn(edits, "ja", copy.home.hero.headline)).toEqual({ ...headline, id: "home-ja" });
		expect(targetIn(edits, "en", copy.home.hero.headline)).toEqual({ ...headline, id: "home-en" });
	});

	test("has nothing to type over in a language whose entry does not exist yet", () => {
		const edits = createEdits({ [headline.collection]: [row("home-ja", "ja", "g")] });
		expect(targetIn(edits, "en", copy.home.hero.headline)).toBeUndefined();
	});

	test("is still found once the dashboard's wording is written in, and written again", () => {
		const edits = createEdits({ [headline.collection]: [row("home-ja", "ja", "g")] });
		const text = copy.home.hero.headline;
		applyContent({ ...nothing(), texts: { "copy.home.hero.headline": { ja: "踊ろう" } } });
		applyContent({ ...nothing(), texts: { "copy.home.hero.headline": { ja: "踊りましょう" } } });
		expect(copy.home.hero.headline).toBe(text);
		expect(targetIn(edits, "ja", text)?.id).toBe("home-ja");
	});

	test("of a view is found by its table, in either language, and its name", () => {
		const [name] = Object.keys(viewTexts.home.ja);
		if (!name) throw new Error("The home page has no view texts.");
		const form = formOf(`views.home.${name}`);
		const edits = createEdits({ [form.collection]: [row("home-ja", "ja", "g"), row("home-en", "en", "g")] });
		expect(targetIn(edits, "ja", viewTexts.home.ja, name)).toEqual({ ...form, id: "home-ja" });
		expect(targetIn(edits, "en", viewTexts.home.en, name)).toEqual({ ...form, id: "home-en" });
	});

	test("a text the dashboard does not hold has no target", () => {
		const edits = createEdits({});
		expect(targetIn(edits, "ja", { ja: "どこにもない", en: "Nowhere" })).toBeUndefined();
		expect(targetIn(edits, "ja", site, "phoneHref")).toBeUndefined();
	});
});

describe("a contact detail", () => {
	test("is its one entry in both languages: the Japanese row, a translation being only a copy", () => {
		const edits = createEdits({
			details: [row("phone-en", "en", "phone", { key: "site.phone" }), row("phone-ja", "ja", "phone", { key: "site.phone" })],
		});
		const target = { collection: "details", id: "phone-ja", field: "value" };
		expect(targetIn(edits, "ja", site, "phone")).toEqual(target);
		expect(targetIn(edits, "en", site, "phone")).toEqual(target);
	});
});

describe("texts written with the drafts", () => {
	test("a price's name is its own entry in each language, and a language without one has none", () => {
		const leaf = registry.prices.find((l) => l.tier === tiers.barTime[0]);
		if (!leaf) throw new Error("No price leaf for the first bar-time price.");
		const edits = createEdits({ prices: [row("p-ja", "ja", "p", { key: leaf.key })] });
		applyContent(nothing(), registry, edits.tracker);
		expect(targetIn(edits, "ja", leaf.tier.label)).toEqual({ collection: "prices", id: "p-ja", field: "name" });
		expect(targetIn(edits, "en", leaf.tier.label)).toBeUndefined();
	});

	test("a saved list row's texts are the list's field of the page's entries", () => {
		const list = registry.lists.find((l) => l.columns.some((c) => !c.shared));
		const column = list?.columns.find((c) => !c.shared);
		if (!list || !column) throw new Error("The registry has no list with a text column.");
		const form = registry.forms.find((f) => f.fields.includes(list));
		if (!form) throw new Error(`No form has ${list.key}.`);
		const edits = createEdits({ [form.collection]: [row("f-ja", "ja", "f"), row("f-en", "en", "f")] });
		const written: L10n[] = [];
		applyContent(
			{ ...nothing(), lists: { [list.key]: [{ [`${column.key}_ja`]: "一行", [`${column.key}_en`]: "One row" }] } },
			registry,
			(ref, text) => {
				edits.tracker(ref, text);
				if (ref.kind === "list") written.push(text);
			},
		);
		expect(written.length).toBeGreaterThan(0);
		for (const text of written) expect(targetIn(edits, "en", text)).toEqual({ collection: form.collection, id: "f-en", field: list.field });
	});

	test("an event's texts are the fields of its entry in each language", () => {
		const event = {
			slug: "night",
			title: { ja: "夜", en: "Night" },
			summary: { ja: "要約", en: "Summary" },
			bring: { ja: "靴", en: "Shoes" },
		} as unknown as VLEvent;
		const edits = createEdits({});
		addEvents(edits, [event], { night: "e-ja" }, {});
		expect(targetIn(edits, "ja", event.title)).toEqual({ collection: "events", id: "e-ja", field: "title" });
		expect(targetIn(edits, "ja", event.bring as L10n)).toEqual({ collection: "events", id: "e-ja", field: "bring" });
		expect(targetIn(edits, "en", event.summary)).toBeUndefined();
	});

	test("an event written in Japanese only offers its words to no one on the English page", () => {
		const rows = [row("e-ja", "ja", "e", { slug: "matsuri" })];
		expect(ownEntryIds(rows, "ja")).toEqual({ matsuri: "e-ja" });
		expect(ownEntryIds(rows, "en")).toEqual({});
		const event = { slug: "matsuri", title: { ja: "祭り", en: "祭り" } } as unknown as VLEvent;
		const edits = createEdits({});
		addEvents(edits, [event], ownEntryIds(rows, "ja"), ownEntryIds(rows, "en"));
		expect(targetIn(edits, "en", event.title)).toBeUndefined();
	});

	test("an event whose English entry has its own slug is typed over in that entry", () => {
		const rows = [row("e-ja", "ja", "e", { slug: "matsuri" }), row("e-en", "en", "e", { slug: "festival" })];
		const event = { slug: "matsuri", aliases: ["festival"], title: { ja: "祭り", en: "Festival" } } as unknown as VLEvent;
		const edits = createEdits({});
		addEvents(edits, [event], ownEntryIds(rows, "ja"), ownEntryIds(rows, "en"));
		expect(targetIn(edits, "ja", event.title)?.id).toBe("e-ja");
		expect(targetIn(edits, "en", event.title)?.id).toBe("e-en");
	});
});

describe("withEdits", () => {
	const known = new WeakSet<object>();
	const attrsOf = (text: L10n): EditAttrs => (known.has(text) ? { "data-emdash-ref": `ref:${text.en}` } : {});
	// Plain objects, as the content is: fast-check may otherwise make objects without a prototype.
	const text = fc.record({ ja: fc.string({ maxLength: 4 }), en: fc.string({ maxLength: 4 }) }, { noNullPrototype: true }).map((t) => {
		if (t.en.length % 2 === 0) known.add(t);
		return t;
	});
	const { tree } = fc.letrec((tie) => ({
		tree: fc.oneof(
			{ depthSize: "small" },
			text,
			fc.string({ maxLength: 3 }),
			fc.integer(),
			fc.constant(undefined),
			fc.array(tie("tree"), { maxLength: 3 }),
			fc.dictionary(fc.constantFrom("a", "b", "title", "note"), tie("tree"), { maxKeys: 3, noNullPrototype: true }),
		),
	}));
	/** The copy without the attributes it was given. */
	const bare = (value: unknown): unknown => {
		if (Array.isArray(value)) return value.map(bare);
		if (!value || typeof value !== "object") return value;
		return Object.fromEntries(Object.entries(value).filter(([key]) => key !== "edit").map(([key, inner]) => [key, bare(inner)]));
	};

	test("never changes what it is given, and the copy differs from it by the attributes alone", () => {
		fc.assert(
			fc.property(tree, (value) => {
				const before = JSON.stringify(value);
				const copied = withEdits(value, attrsOf);
				expect(JSON.stringify(value)).toBe(before);
				expect(bare(copied)).toEqual(bare(value));
			}),
		);
	});

	test("each text the dashboard holds carries its own attribute, and no other does", () => {
		fc.assert(
			fc.property(fc.array(text, { maxLength: 5 }), (texts) => {
				const copied = withEdits<{ texts: L10n[] }>({ texts }, attrsOf);
				copied.texts.forEach((copy, i) => {
					const original = texts[i] as L10n;
					expect(copy.edit).toEqual(known.has(original) ? attrsOf(original) : undefined);
				});
			}),
		);
	});

	test("a text is exactly its two languages: an object with more is copied, not given an attribute", () => {
		const copied = withEdits({ ja: "あ", en: "a", extra: 1 }, () => ({ "data-emdash-ref": "x" }));
		expect(copied).toEqual({ ja: "あ", en: "a", extra: 1 });
	});

	test("leaves what is not a plain object as it is", () => {
		const day = new Date(0);
		const map = new Map([["a", { ja: "あ", en: "a" }]]);
		const copied = withEdits({ day, map }, () => ({ "data-emdash-ref": "x" }));
		expect(copied.day).toBe(day);
		expect(copied.map).toBe(map);
	});
});
