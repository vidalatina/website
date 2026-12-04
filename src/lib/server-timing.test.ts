import { describe, expect, it } from "vitest";
import { hasSessionCookie, withoutServerTiming } from "./server-timing";

const timings = 'setup;dur=1;desc="Setup probe", db.total;dur=785;desc="DB total", db.count;dur=14;desc="Query count"';
const stored = "public, max-age=86400";

function answer(cdn: string, init: { status?: number; headers?: Record<string, string> } = {}) {
	return new Response("<html></html>", {
		status: init.status ?? 200,
		headers: { "Content-Type": "text/html", "Server-Timing": timings, "Cloudflare-CDN-Cache-Control": cdn, ...init.headers },
	});
}

describe("withoutServerTiming", () => {
	it("takes the timings off a visitor's page, which Cloudflare stores", async () => {
		const response = withoutServerTiming(answer(stored, { headers: { "Cache-Tag": "page_home" } }), null);
		expect(response.headers.has("Server-Timing")).toBe(false);
		expect(response.headers.get("Cloudflare-CDN-Cache-Control")).toBe(stored);
		expect(response.headers.get("Cache-Tag")).toBe("page_home");
		expect(await response.text()).toBe("<html></html>");
	});

	it("takes them off a page asked for with tracking parameters (answered with no-store)", () => {
		// The shape of what worker.ts answers for `/?utm_source=t`: the stored page, marked not to be stored again.
		const response = withoutServerTiming(answer("no-store"), "_ga=GA1.1.1");
		expect(response.headers.has("Server-Timing")).toBe(false);
	});

	it("takes them off a redirect and keeps its Location", () => {
		const response = withoutServerTiming(answer("no-store", { status: 301, headers: { Location: "/events?utm_source=t" } }), null);
		expect(response.status).toBe(301);
		expect(response.headers.get("Location")).toBe("/events?utm_source=t");
		expect(response.headers.has("Server-Timing")).toBe(false);
	});

	it("keeps them for a signed-in editor's answer that is not stored", () => {
		const original = answer("no-store");
		const response = withoutServerTiming(original, "theme=dark; astro-session=abc123");
		expect(response.headers.get("Server-Timing")).toBe(timings);
		expect(withoutServerTiming(answer("private"), "astro-session=abc").headers.has("Server-Timing")).toBe(true);
	});

	it("takes them off a stored answer even with the session cookie, so the store never holds them", () => {
		expect(withoutServerTiming(answer(stored), "astro-session=abc").headers.has("Server-Timing")).toBe(false);
		// No header at all is not a promise that the answer is not stored.
		const bare = new Response("x", { headers: { "Server-Timing": timings } });
		expect(withoutServerTiming(bare, "astro-session=abc").headers.has("Server-Timing")).toBe(false);
	});

	it("leaves an answer without timings as it is", () => {
		const original = new Response("x");
		expect(withoutServerTiming(original, null)).toBe(original);
	});
});

describe("hasSessionCookie", () => {
	it("finds EmDash's session cookie by its exact name", () => {
		expect(hasSessionCookie("astro-session=a")).toBe(true);
		expect(hasSessionCookie("a=1;astro-session=b")).toBe(true);
		expect(hasSessionCookie("not-astro-session=b")).toBe(false);
		expect(hasSessionCookie("astro-session-old=b")).toBe(false);
		expect(hasSessionCookie("")).toBe(false);
		expect(hasSessionCookie(null)).toBe(false);
	});
});
