import { describe, expect, test } from "vitest";
import { eachEntry, eachLanguage, sharedOf, type TranslatedRow, translated } from "./translated";

const ja = { id: "q1", locale: "ja", translationGroup: "q1", question: "予約は必要ですか?", order: 10 };
const en = { id: "q1-en", locale: "en", translationGroup: "q1", question: "Do I need to book?", order: 10 };
const texts = ["question", "answer"];
const alone = { id: "q2", locale: "ja", translationGroup: "q2", question: "ひとりで行っても大丈夫ですか?", order: 20 };

describe("a list with one entry per language", () => {
	test("joins each Japanese entry with its English translation", () => {
		expect(translated([en, alone, ja])).toEqual([{ en, ja }, { ja: alone }]);
		expect(translated([{ ...ja, locale: "fr" }])).toEqual([]);
	});

	test("a text falls back to the other language", () => {
		expect(eachLanguage({ ja, en }, "question")).toEqual({ ja: "予約は必要ですか?", en: "Do I need to book?" });
		expect(eachLanguage({ ja: alone }, "question")).toEqual({ ja: alone.question, en: alone.question });
		expect(eachLanguage({ en: { ...en, question: "  " } }, "question")).toBeUndefined();
	});

	test("an edit mark names each language's own entry, and none for a language without one", () => {
		expect(eachEntry({ ja, en }, "answer")).toEqual({ ja: { id: "q1", field: "answer" }, en: { id: "q1-en", field: "answer" } });
		expect(eachEntry({ ja: alone }, "question")).toEqual({ ja: { id: "q2", field: "question" } });
	});

	test("a shared value comes from the Japanese entry once published", () => {
		expect(sharedOf({ ja, en }, texts)).toBe(ja);
		expect(sharedOf({ en }, texts)).toBe(en);
		expect(sharedOf({}, texts)).toBeUndefined();
	});

	test("on an editor's page, a shared value an English edit changed shows before it is published", () => {
		const draft = { ...en, order: 5, question: "Do I have to book?", hasDraft: true, draftAt: "2026-12-03 10:00", published: { ...en } };
		const shared = sharedOf({ ja, en: draft }, texts);
		expect(shared?.order).toBe(5);
		// A text stays each language's own, and the entry stays the Japanese one.
		expect(shared?.question).toBe(ja.question);
		expect(shared?.id).toBe("q1");
		// Both languages changed it: the newer edit wins.
		const jaDraft = { ...ja, order: 30, hasDraft: true, draftAt: "2026-12-03 11:00", published: { ...ja } };
		expect(sharedOf({ ja: jaDraft, en: draft }, texts)?.order).toBe(30);
		expect(sharedOf({ ja: { ...jaDraft, draftAt: "2026-12-03 09:00" }, en: draft }, texts)?.order).toBe(5);
	});

	test("a list stored as text and the same list in a draft are the same value", () => {
		const slots = [{ start: "19:00" }];
		const table: TranslatedRow = { ...en, slots: JSON.stringify(slots) };
		const draft: TranslatedRow = { ...table, slots, hasDraft: true, draftAt: "2026-12-03 10:00", published: table };
		expect(sharedOf({ ja: { ...ja, slots: JSON.stringify([{ start: "20:00" }]) }, en: draft }, texts)?.slots).toBe(JSON.stringify([{ start: "20:00" }]));
	});
});
