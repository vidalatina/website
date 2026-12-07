import { describe, expect, it } from "vitest";
import { isTrackingParam, withoutTrackingParams, withTrackingParams } from "./cache-key";

const site = "https://vidalatinajapan.com";

describe("withoutTrackingParams", () => {
	it("drops campaign parameters and keeps the others, in order", () => {
		const { url, tracking } = withoutTrackingParams(new URL(`${site}/events?utm_source=ig&_edit&page=2&fbclid=abc`));
		expect(url.pathname + url.search).toBe("/events?_edit&page=2");
		expect(tracking).toEqual([
			["utm_source", "ig"],
			["fbclid", "abc"],
		]);
	});

	it("drops every utm_ parameter and each named one", () => {
		const names = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "utm_whatever"];
		const named = ["fbclid", "igshid", "gclid", "gbraid", "wbraid", "srsltid", "dclid", "mc_cid", "mc_eid", "msclkid", "ttclid", "twclid", "yclid", "li_fat_id", "_gl", "gad_source", "gad_campaignid", "photo"];
		const query = [...names, ...named].map((name, i) => `${name}=${i}`).join("&");
		const { url, tracking } = withoutTrackingParams(new URL(`${site}/?${query}`));
		expect(url.href).toBe(`${site}/`);
		expect(tracking.map(([name]) => name)).toEqual([...names, ...named]);
	});

	it("leaves the query string empty when it only tracked", () => {
		const { url } = withoutTrackingParams(new URL(`${site}/en?gclid=1&utm_medium=cpc&srsltid=x`));
		expect(url.href).toBe(`${site}/en`);
	});

	it("returns the same address when nothing tracks", () => {
		const original = new URL(`${site}/_emdash/api/content?page=2&utm=x&source=y`);
		const { url, tracking } = withoutTrackingParams(original);
		expect(url).toBe(original);
		expect(tracking).toEqual([]);
	});

	it("keeps parameters whose names only look like tracking ones", () => {
		for (const name of ["utm", "UTM_source", "xutm_source", "fbclid_x", "gclid2", "ref", "_edit", "code", "state", "photos", "Photo", "photo_id"]) {
			expect(isTrackingParam(name), name).toBe(false);
		}
	});
});

describe("withTrackingParams", () => {
	const tracking: [string, string][] = [
		["utm_source", "newsletter"],
		["fbclid", "abc"],
	];

	// The middleware moves "/lessons/" to "/lessons", with the query string it was given (already stripped).
	it("puts the parameters back on a redirect to a path of the site", () => {
		expect(withTrackingParams("/lessons", tracking, site)).toBe("/lessons?utm_source=newsletter&fbclid=abc");
		expect(withTrackingParams("/en/events?page=2#june", tracking, site)).toBe("/en/events?page=2&utm_source=newsletter&fbclid=abc#june");
	});

	it("puts them back on a whole address of the same site", () => {
		expect(withTrackingParams(`${site}/access`, tracking, site)).toBe(`${site}/access?utm_source=newsletter&fbclid=abc`);
	});

	it("leaves redirects to other sites alone", () => {
		expect(withTrackingParams("https://example.com/", tracking, site)).toBe("https://example.com/");
		expect(withTrackingParams("//example.com/", tracking, site)).toBe("//example.com/");
		expect(withTrackingParams("mailto:hello@example.com", tracking, site)).toBe("mailto:hello@example.com");
	});

	it("changes nothing when there was nothing to put back", () => {
		expect(withTrackingParams("/lessons", [], site)).toBe("/lessons");
	});

	it("round-trips: stripped, redirected and put back, the campaign reaches the next page whole", () => {
		const { url, tracking: taken } = withoutTrackingParams(new URL(`${site}/lessons/?utm_campaign=summer%20night&gclid=a%2Bb&page=2`));
		const location = `${url.pathname.replace(/\/+$/, "")}${url.search}`;
		const next = new URL(withTrackingParams(location, taken, site), site);
		expect(next.pathname).toBe("/lessons");
		expect([...next.searchParams]).toEqual([
			["page", "2"],
			["utm_campaign", "summer night"],
			["gclid", "a+b"],
		]);
	});
});
