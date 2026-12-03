/**
 * Properties of writing the dashboard's values into the site's content (applyContent in registry.ts), over
 * random saved values: missing, emptied, padded, broken.
 *
 * Bugs these guard against: an emptied text must stay empty (and a text with nothing stored show the
 * wording in code); a page's title and intro were once saved empty; a removed price note must go; an entry
 * that was unpublished must go back to the starting wording; and edit mode must change nothing but marks.
 */
import fc from "fast-check";
import { afterEach, describe, expect, test } from "vitest";
import { markOf, stripMarks } from "@/content/marks";
import { applyContent, applySocial, type MarkRef, type Marker, registry, rowsOf, type SavedContent, slugOf } from "@/content/registry";
import { copy } from "@/data/copy";
import { faq } from "@/data/faq";
import { groupPrices, hireEquipment, tiers } from "@/data/prices";
import { site, venues } from "@/data/site";
import type { L10n } from "@/data/types";
import { viewTexts } from "@/data/view-texts";

const nothing = (): SavedContent => ({ texts: {}, prices: {}, details: {} });
afterEach(() => {
	applyContent(nothing());
	applySocial();
});

/** Everything the pages read. */
const snapshot = () => JSON.stringify({ copy, viewTexts, site, venues, tiers, groupPrices, hireEquipment, faq });

const textKeys = registry.texts.map((leaf) => leaf.key);
const listKeys = registry.lists.map((leaf) => leaf.key);
const priceKeys = registry.prices.map((leaf) => leaf.key);
const detailKeys = registry.details.map((leaf) => leaf.key);

const wording = fc.oneof(fc.constant(undefined), fc.constant(""), fc.constant("   "), fc.constant("Saved"), fc.constant("  padded  "), fc.string({ maxLength: 6 }));
const savedText = fc.record({ ja: wording, en: wording }, { requiredKeys: [] });
const someOf = <T,>(keys: string[], value: fc.Arbitrary<T>) =>
	fc.uniqueArray(fc.constantFrom(...keys), { maxLength: 25 }).chain((chosen) =>
		fc.tuple(...chosen.map(() => value)).map((values) => Object.fromEntries(chosen.map((key, i) => [key, values[i]]))),
	);
const listValue = fc.oneof(
	fc.constant(null),
	fc.constant("not a list"),
	fc.constant("[]"),
	fc.array(fc.dictionary(fc.constantFrom("text_ja", "text_en", "title_ja", "title_en", "year", "body_ja", "body_en"), fc.oneof(fc.string({ maxLength: 5 }), fc.constant(null)), { maxKeys: 4 }), { maxLength: 4 }),
);
const saved: fc.Arbitrary<SavedContent> = fc.record({
	texts: someOf(textKeys, savedText),
	lists: someOf(listKeys, listValue),
	prices: someOf(
		priceKeys,
		fc.record(
			{ amount: fc.oneof(fc.constant(-500), fc.constant(Number.NaN), fc.constant(Number.POSITIVE_INFINITY), fc.nat({ max: 20_000 })), label: savedText, note: savedText },
			{ requiredKeys: [] },
		),
	),
	details: someOf(detailKeys, fc.oneof(fc.constant(""), fc.constant("not a phone"), fc.constant("hello@example.com"), fc.constant("06-1234-5678"))),
});

/** Applies `content`, and returns each text as it was written into the pages. */
function applied(content: SavedContent, mark?: Marker) {
	const texts = new Map<string, L10n>();
	const recorder: Marker = (ref: MarkRef, text: L10n) => {
		if (ref.kind === "text") texts.set(ref.leaf.key, text);
		return mark ? mark(ref, text) : text;
	};
	applyContent(content, registry, recorder);
	return texts;
}

describe("applyContent", () => {
	test("never fails, whatever the dashboard holds", () => {
		fc.assert(fc.property(saved, (content) => void applyContent(content)));
	});

	test("with nothing saved, every value goes back to the wording in code, whatever was saved before", () => {
		const initial = snapshot();
		fc.assert(
			fc.property(saved, (content) => {
				applyContent(content);
				applyContent(nothing());
				expect(snapshot()).toBe(initial);
			}),
		);
	});

	test("applying the same values twice gives what applying them once gives", () => {
		fc.assert(
			fc.property(saved, (content) => {
				applyContent(content);
				const once = snapshot();
				applyContent(content);
				expect(snapshot()).toBe(once);
			}),
		);
	});

	test("a required text, a page's title or intro, is never shown empty", () => {
		fc.assert(
			fc.property(saved, (content) => {
				const texts = applied(content);
				for (const leaf of registry.texts.filter((l) => l.required)) {
					const text = texts.get(leaf.key);
					expect(text?.ja, leaf.key).toBeTruthy();
					expect(text?.en, leaf.key).toBeTruthy();
				}
			}),
		);
	});

	test("any other text shows what was saved, trimmed, even empty, and the wording in code only where nothing is stored", () => {
		fc.assert(
			fc.property(saved, (content) => {
				const texts = applied(content);
				for (const leaf of registry.texts.filter((l) => !l.required)) {
					const stored = content.texts[leaf.key];
					for (const lang of ["ja", "en"] as const) {
						const value = stored?.[lang];
						expect(texts.get(leaf.key)?.[lang], leaf.key).toBe(value === undefined ? leaf.initial[lang] : value.trim());
					}
				}
			}),
		);
	});

	test("an amount is always a number of yen a page can show", () => {
		fc.assert(
			fc.property(saved, (content) => {
				applyContent(content);
				for (const leaf of registry.prices) expect(Number.isFinite(leaf.tier.amount) && leaf.tier.amount >= 0, leaf.key).toBe(true);
			}),
		);
	});

	test("a price's note is never shown blank: it has words in both languages, or it is gone", () => {
		fc.assert(
			fc.property(saved, (content) => {
				applyContent(content);
				for (const leaf of registry.prices) {
					const note = leaf.tier.note;
					if (note) expect(!!note.ja && !!note.en, leaf.key).toBe(true);
				}
			}),
		);
	});

	test("edit mode changes nothing but the marks", () => {
		fc.assert(
			fc.property(saved, (content) => {
				applyContent(content);
				const visitor = snapshot();
				let n = 0;
				applyContent(content, registry, (_ref, text) => {
					n++;
					return { ja: text.ja + markOf(n), en: text.en + markOf(n) };
				});
				expect(stripMarks(snapshot())).toBe(visitor);
			}),
			{ numRuns: 50 },
		);
	});
});

describe("form helpers", () => {
	test("a text box is between three and eight lines, and never shorter for longer wording", () => {
		const text = fc.record({ ja: fc.string({ maxLength: 300 }), en: fc.string({ maxLength: 600 }) });
		fc.assert(
			fc.property(text, fc.string({ maxLength: 60 }), (t, more) => {
				const rows = rowsOf(t);
				return rows >= 3 && rows <= 8 && rowsOf({ ja: t.ja + more, en: t.en + more }) >= rows;
			}),
		);
	});

	test("an entry's slug is lowercase letters, digits and dashes", () => {
		fc.assert(fc.property(fc.string({ maxLength: 30 }), (key) => /^[a-z0-9-]*$/.test(slugOf(key))));
	});
});
