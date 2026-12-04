import { describe, expect, test } from "vitest";
import { changeKinds } from "@/data/schedule";
import { fieldsByKind, hiddenChangeFields, isChangeEditor, kinds } from "./change-fields";

describe("a calendar change's form shows the fields its kind uses", () => {
	test("the kinds are the schedule's", () => {
		expect(kinds).toEqual([...changeKinds]);
		for (const used of Object.values(fieldsByKind)) for (const kind of used) expect(kinds).toContain(kind);
	});

	test("the Vol. number for a hotel night, the hours for a bar-time night", () => {
		expect(hiddenChangeFields("W-osaka")).toEqual(["start", "end"]);
		expect(hiddenChangeFields("Moxy")).toEqual(["start", "end"]);
		expect(hiddenChangeFields("Bar-time")).toEqual(["volume"]);
		for (const kind of ["Closed", "Private", "Usual", "Studio"]) expect(hiddenChangeFields(kind)).toEqual(["volume", "start", "end"]);
	});

	test("a wording that is no kind hides nothing", () => {
		expect(hiddenChangeFields(undefined)).toEqual([]);
		expect(hiddenChangeFields("")).toEqual([]);
		expect(hiddenChangeFields("Select…")).toEqual([]);
	});

	test("only on a calendar change's editor", () => {
		expect(isChangeEditor("/_emdash/admin/content/calendar_changes/new")).toBe(true);
		expect(isChangeEditor("/_emdash/admin/content/calendar_changes/01ABC")).toBe(true);
		expect(isChangeEditor("/_emdash/admin/content/calendar_changes")).toBe(false);
		expect(isChangeEditor("/_emdash/admin/content/events/01ABC")).toBe(false);
	});
});
