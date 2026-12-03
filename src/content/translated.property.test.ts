/**
 * Properties of joining a list's entries by language (translated.ts).
 *
 * Bugs these guard against: when every text moved to one entry per language, a list whose English entry is
 * missing or half written had to show the Japanese, and a shared value edited in one language had to show on
 * both pages before publish, without a text ever crossing from one language to the other.
 */
import fc from "fast-check";
import { describe, test } from "vitest";
import { eachEntry, eachLanguage, sharedOf, type TranslatedRow, translated } from "./translated";

const group = fc.constantFrom("g1", "g2", "g3", "g4");
const locale = fc.constantFrom("ja", "en", "fr", "");
const text = fc.oneof(fc.constant(""), fc.constant("  "), fc.string({ maxLength: 8 }), fc.constant(undefined), fc.constant(3));
const row = fc.record({ id: fc.uuid(), locale, translationGroup: group, title: text });

describe("translated", () => {
	test("every Japanese or English row lands in its own group, in its own language, and nothing else does", () => {
		fc.assert(
			fc.property(fc.uniqueArray(row, { selector: (r) => `${r.translationGroup}/${r.locale}` }), (rows) => {
				const groups = translated(rows);
				const kept = rows.filter((r) => r.locale === "ja" || r.locale === "en");
				const placed = groups.flatMap((g) => Object.entries(g).map(([lang, r]) => ({ lang, r })));
				return (
					groups.length === new Set(kept.map((r) => r.translationGroup)).size &&
					placed.length === kept.length &&
					placed.every(({ lang, r }) => r?.locale === lang) &&
					groups.every((g) => !g.ja || !g.en || g.ja.translationGroup === g.en.translationGroup)
				);
			}),
		);
	});
});

describe("eachLanguage", () => {
	const pair = fc.record({ ja: fc.option(row, { nil: undefined }), en: fc.option(row, { nil: undefined }) });

	test("a text shows in both languages as soon as one of them has it, and never shows blank", () => {
		fc.assert(
			fc.property(pair, (rows) => {
				const result = eachLanguage(rows, "title");
				const has = (r?: TranslatedRow) => typeof r?.title === "string" && r.title.trim() !== "";
				if (!has(rows.ja) && !has(rows.en)) return result === undefined;
				return !!result?.ja && !!result.en && result.ja === result.ja.trim() && result.en === result.en.trim();
			}),
		);
	});

	test("a language that has its own text shows that text, never the other's", () => {
		fc.assert(
			fc.property(pair, (rows) => {
				const result = eachLanguage(rows, "title");
				const own = (r?: TranslatedRow) => (typeof r?.title === "string" ? r.title.trim() : "");
				return (!own(rows.ja) || result?.ja === own(rows.ja)) && (!own(rows.en) || result?.en === own(rows.en));
			}),
		);
	});

	test("an edit-mode mark names only a language that has its own entry", () => {
		fc.assert(
			fc.property(pair, (rows) => {
				const found = eachEntry(rows, "title");
				return (["ja", "en"] as const).every((lang) => (found[lang] ? found[lang].id === rows[lang]?.id : !rows[lang]));
			}),
		);
	});
});

describe("sharedOf", () => {
	const value = fc.oneof(fc.nat({ max: 3 }), fc.constantFrom("a", "b", "[1]", "[2]"));
	/** A row with a text, a shared amount and a shared date, and maybe an unpublished edit. */
	const draftRow = (lang: "ja" | "en") =>
		fc
			.record({ title: fc.string({ maxLength: 4 }), amount: value, date: value, draft: fc.option(fc.record({ amount: value, date: value, draftAt: fc.constantFrom("1", "2", "3") }), { nil: undefined }) })
			.map(({ title, amount, date, draft }): TranslatedRow => ({
				id: lang,
				locale: lang,
				translationGroup: "g",
				title,
				...(draft
					? { amount: draft.amount, date: draft.date, hasDraft: true, draftAt: draft.draftAt, published: { title, amount, date } }
					: { amount, date }),
			}));
	const pair = fc.record({ ja: fc.option(draftRow("ja"), { nil: undefined }), en: fc.option(draftRow("en"), { nil: undefined }) });

	test("a text is never taken from the other language", () => {
		fc.assert(fc.property(pair, (rows) => sharedOf(rows, ["title"])?.title === (rows.ja ?? rows.en)?.title));
	});

	test("the entry's own id, language and group are never taken from the other language", () => {
		fc.assert(
			fc.property(pair, (rows) => {
				const main = rows.ja ?? rows.en;
				const shared = sharedOf(rows, ["title"]);
				return shared?.id === main?.id && shared?.locale === main?.locale && shared?.translationGroup === main?.translationGroup;
			}),
		);
	});

	test("with no unpublished edit in the English entry, the shared values are the main entry's", () => {
		fc.assert(
			fc.property(pair, (rows) => {
				if (rows.en?.hasDraft && rows.ja) return true;
				return sharedOf(rows, ["title"]) === (rows.ja ?? rows.en);
			}),
		);
	});

	test("every shared value comes from one of the two entries", () => {
		fc.assert(
			fc.property(pair, (rows) => {
				const shared = sharedOf(rows, ["title"]);
				return (["amount", "date"] as const).every((field) => shared?.[field] === rows.ja?.[field] || shared?.[field] === rows.en?.[field]);
			}),
		);
	});

	test("a shared value only the English entry changed shows on both pages before publish", () => {
		fc.assert(
			fc.property(pair, (rows) => {
				const { ja, en } = rows;
				if (!ja || !en?.hasDraft || !en.published) return true;
				const changed = (r: TranslatedRow, f: "amount" | "date") =>
					!!r.hasDraft && !!r.published && JSON.stringify(r[f]) !== JSON.stringify((r.published as Record<string, unknown>)[f]);
				const shared = sharedOf(rows, ["title"]);
				return (["amount", "date"] as const).every((f) => !changed(en, f) || changed(ja, f) || shared?.[f] === en[f]);
			}),
		);
	});
});
