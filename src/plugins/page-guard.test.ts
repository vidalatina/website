import { describe, expect, test } from "vitest";
import { editedForm, entryToOpen, isNewEntryLink, isPageForm, listedForm, mayTrash, refuseNew, refuseRequest } from "./page-guard";

const ja = { id: "ja", locale: "ja", status: "published" };
const en = { id: "en", locale: "en", status: "published" };
const copy = { id: "copy", locale: "ja", status: "draft" };

describe("a page form holds one entry per language", () => {
	test("only the page forms are guarded", () => {
		expect(isPageForm("page_home")).toBe(true);
		expect(isPageForm("page_first_time")).toBe(true);
		expect(isPageForm("events")).toBe(false);
	});

	test("the first entry may be made, then only its translation into a language the page lacks", () => {
		expect(refuseNew([], "ja")).toBeUndefined();
		expect(refuseNew([], "en")).toBeUndefined();
		expect(refuseNew([ja], "en", "ja")).toBeUndefined();
		// A second Japanese entry, or a second English one.
		expect(refuseNew([ja], "ja")).toMatch(/Pages/);
		expect(refuseNew([ja, en], "EN", "ja")).toBeDefined();
		// An English entry that is not a translation would be a second, unrelated page.
		expect(refuseNew([ja], "en")).toBeDefined();
		// An entry without a language is in the default one, and so is a save that names none.
		expect(refuseNew([{ id: "x", locale: null, status: "draft" }], undefined, "x")).toBeDefined();
	});

	test("the page's own entry cannot be trashed, published or not", () => {
		expect(mayTrash([ja, en], "ja")).toBe(false);
		expect(mayTrash([ja, { ...en, status: "draft" }], "en")).toBe(false);
		expect(mayTrash([ja, en, copy], "ja")).toBe(false);
	});

	test("an older copy can be trashed, and one entry always stays", () => {
		expect(mayTrash([ja, en, copy], "copy")).toBe(true);
		const drafts = [{ ...ja, status: "draft" }, copy];
		expect(mayTrash(drafts, "copy")).toBe(true);
		expect(mayTrash([drafts[0]!], "ja")).toBe(false);
		// An entry no longer listed is already in the trash.
		expect(mayTrash([ja], "gone")).toBe(true);
	});
});

describe("Duplicate is refused before EmDash sees it", () => {
	test("from the dashboard, on a page form only", () => {
		expect(refuseRequest("POST", "/_emdash/api/content/page_home/01ABC/duplicate")).toMatch(/duplicated/);
		expect(refuseRequest("POST", "/_emdash/api/content/events/01ABC/duplicate")).toBeUndefined();
		expect(refuseRequest("GET", "/_emdash/api/content/page_home/01ABC/duplicate")).toBeUndefined();
		expect(refuseRequest("POST", "/_emdash/api/content/page_home/01ABC/restore")).toBeUndefined();
		expect(refuseRequest("POST", "/_emdash/api/content/page_home")).toBeUndefined();
	});

	test("from an agent, through MCP", () => {
		const call = (name: string, collection: string) => ({
			jsonrpc: "2.0",
			id: 7,
			method: "tools/call",
			params: { name, arguments: { collection, id: "01ABC" } },
		});
		expect(refuseRequest("POST", "/_emdash/api/mcp", call("content_duplicate", "page_about"))).toBeDefined();
		expect(refuseRequest("POST", "/_emdash/api/mcp", call("content_duplicate", "events"))).toBeUndefined();
		expect(refuseRequest("POST", "/_emdash/api/mcp", call("content_update", "page_about"))).toBeUndefined();
		expect(refuseRequest("POST", "/_emdash/api/mcp", undefined)).toBeUndefined();
	});
});

describe("the dashboard opens a page form's entry, not its list", () => {
	test("a page form's list, editor and Add New are told apart by their address", () => {
		expect(listedForm("/_emdash/admin/content/page_home")).toBe("page_home");
		expect(listedForm("/_emdash/admin/content/page_home/")).toBe("page_home");
		expect(listedForm("/_emdash/admin/content/events")).toBeUndefined();
		expect(listedForm("/_emdash/admin/content/page_home/01ABC")).toBeUndefined();
		expect(editedForm("/_emdash/admin/content/page_home/01ABC", "?locale=en")).toEqual({ collection: "page_home", locale: "en" });
		expect(editedForm("/_emdash/admin/content/page_home/01ABC", "")).toEqual({ collection: "page_home", locale: "ja" });
		expect(editedForm("/_emdash/admin/content/page_home/new", "")).toBeUndefined();
		expect(isNewEntryLink("/_emdash/admin/content/page_home/new")).toBe(true);
		expect(isNewEntryLink("/_emdash/admin/content/events/new")).toBe(false);
	});

	test("the entry opened is in the language asked for, else Japanese", () => {
		expect(entryToOpen([ja, en], "en")).toBe(en);
		expect(entryToOpen([ja, en], undefined)).toBe(ja);
		expect(entryToOpen([ja], "en")).toBe(ja);
		expect(entryToOpen([en], "ja")).toBe(en);
		expect(entryToOpen([], "ja")).toBeUndefined();
	});
});
