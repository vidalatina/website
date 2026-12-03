import { describe, expect, test } from "vitest";
import { isPageForm, mayTrash, refuseNew, refusePublish } from "./page-guard";

const ja = { id: "ja", locale: "ja", status: "published" };
const en = { id: "en", locale: "en", status: "published" };
const copy = { id: "copy", locale: "ja", status: "draft" };

describe("a page form holds one entry per language", () => {
	test("only the page forms are guarded", () => {
		expect(isPageForm("page_home")).toBe(true);
		expect(isPageForm("events")).toBe(false);
	});

	test("a new entry is refused in a language the page already has, and allowed in one it lacks", () => {
		expect(refuseNew([ja], "ja")).toMatch(/Page texts/);
		expect(refuseNew([ja], "en")).toBeUndefined();
		expect(refuseNew([], "ja")).toBeUndefined();
		expect(refuseNew([ja, en], "EN")).toBeDefined();
		// An entry without a language is in the default one, and so is a save that names none.
		expect(refuseNew([{ id: "x", locale: null, status: "draft" }], undefined)).toBeDefined();
	});

	test("the page's own entry cannot be trashed, published or not", () => {
		expect(mayTrash([ja, en], "ja")).toBe(false);
		expect(mayTrash([ja, { ...en, status: "draft" }], "en")).toBe(false);
		expect(mayTrash([ja, en, copy], "ja")).toBe(false);
	});

	test("a copy can be trashed, and one entry always stays", () => {
		expect(mayTrash([ja, en, copy], "copy")).toBe(true);
		const drafts = [{ ...ja, status: "draft" }, copy];
		expect(mayTrash(drafts, "copy")).toBe(true);
		expect(mayTrash([drafts[0]!], "ja")).toBe(false);
		// An entry no longer listed is already in the trash.
		expect(mayTrash([ja], "gone")).toBe(true);
	});

	test("a copy cannot be published beside the page's entry; the page's entry can", () => {
		expect(refusePublish([ja, en, copy], "copy")).toMatch(/trash/);
		expect(refusePublish([ja, en, copy], "ja")).toBeUndefined();
		expect(refusePublish([{ ...ja, status: "draft" }, en], "ja")).toBeUndefined();
	});
});
