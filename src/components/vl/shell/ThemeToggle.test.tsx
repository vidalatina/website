import { afterEach, beforeAll, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import themeScript from "@/lib/theme.js?raw";
import { texts } from "@/test/texts";
import { SiteHeader } from "./SiteHeader";
import { menuIn } from "./strings";

const shots = "../../../../.screenshots/shell";

// The layout pastes this text into <head>; here it runs the same way, once for the file.
beforeAll(() => {
	try {
		localStorage.removeItem("vl-theme");
	} catch {}
	new Function(themeScript)();
});

afterEach(() => {
	localStorage.removeItem("vl-theme");
	document.documentElement.removeAttribute("data-theme");
});

test("on a light device the button offers the dark look; pressing it switches and remembers, twice", async () => {
	const screen = await render(<SiteHeader tagline={{ text: texts.headerTagline.en }} menu={menuIn("en")} lang="en" currentPath="/" altHref="/" />);
	expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
	const background = getComputedStyle(document.body).backgroundColor;

	await screen.getByRole("button", { name: "Switch to dark theme" }).click();
	expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
	expect(localStorage.getItem("vl-theme")).toBe("dark");
	expect(getComputedStyle(document.body).backgroundColor).not.toBe(background);
	await page.screenshot({ path: `${shots}/theme-toggle-dark.png` });

	await screen.getByRole("button", { name: "Switch to light theme" }).click();
	expect(document.documentElement.getAttribute("data-theme")).toBe("light");
	expect(localStorage.getItem("vl-theme")).toBe("light");
	expect(getComputedStyle(document.body).backgroundColor).toBe(background);
	await expect.element(screen.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
});

test("the name follows the look from CSS alone, in Japanese too", async () => {
	document.documentElement.setAttribute("data-theme", "dark");
	const screen = await render(<SiteHeader tagline={{ text: texts.headerTagline.ja }} menu={menuIn("ja")} lang="ja" currentPath="/" altHref="/en" />);
	const button = screen.getByRole("button", { name: "ライトテーマに切り替える" });
	await expect.element(button).toBeVisible();
	const box = (button.element() as HTMLElement).getBoundingClientRect();
	expect(box.width).toBeGreaterThanOrEqual(44);
	expect(box.height).toBeGreaterThanOrEqual(44);
});
