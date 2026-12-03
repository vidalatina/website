import { expect, test } from "vitest";
import { siteMenu } from "@/components/vl/shell/strings";
import { registry } from "@/content/registry";
import { entryPages, lists, publicPages } from "./routes";

// Only the names of the route files are read; none is loaded.
const files = Object.keys(import.meta.glob("/src/pages/**/*.astro"));
const fileFor = (path: string, prefix = "") => [`/src/pages${prefix}${path}.astro`, `/src/pages${prefix}${path === "/" ? "" : path}/index.astro`];

test("every page has a route file in Japanese and in English", () => {
	for (const path of [...publicPages, ...entryPages]) {
		for (const prefix of ["", "/en"]) {
			expect(fileFor(path, prefix).some((file) => files.includes(file)), `${prefix}${path}`).toBe(true);
		}
	}
});

test("every page in the menu is a page of the site", () => {
	for (const item of siteMenu) expect(publicPages, item.path).toContain(item.path);
});

test("a stored page is cleared when any page's form is published", () => {
	for (const form of registry.forms) expect(lists, form.collection).toContain(form.collection);
});
