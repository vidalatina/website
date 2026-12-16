import { expect, test } from "vitest";
import { pageDay, pageLifetime } from "./page-day";

test("the layout keeps the view's Osaka day but a response completed after midnight cannot be stored", () => {
	const locals = {};
	const before = new Date("2026-12-31T23:59:58.100+09:00");
	const after = new Date("2027-01-01T00:00:00+09:00");
	const view = pageDay(locals, before);
	expect(view).toBe("2026-12-31");
	expect(pageLifetime(view, before)).toBe(1);
	expect(pageLifetime(view, new Date("2026-12-31T23:59:59.001+09:00"))).toBe(0);
	const layout = pageDay(locals, after);
	expect(layout).toBe(view);
	expect(pageLifetime(layout, after)).toBe(0);
	const next = pageDay({}, after);
	expect(next).toBe("2027-01-01");
	expect(pageLifetime(next, after)).toBe(86_400);
});
