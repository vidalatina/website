import { afterEach, beforeEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { texts } from "@/test/texts";
import { SiteHeader } from "./SiteHeader";
import { menuIn } from "./strings";

const shots = "../../../../.screenshots/shell";

beforeEach(() => {
	document.body.style.padding = "0";
});

afterEach(async () => {
	await page.viewport(1280, 800);
});

function Page({ lang, path, alt }: { lang: "ja" | "en"; path: string; alt: string }) {
	return (
		<div lang={lang}>
			<SiteHeader tagline={{ text: texts.headerTagline[lang] }} menu={menuIn(lang)} lang={lang} currentPath={path} altHref={alt} />
			<div className="shell py-16">
				<p className="font-display text-5xl">11.27 Fri</p>
				<p className="text-muted-foreground mt-4 max-w-prose">
					Zouk at 19:00, bachata at 20:00, then the floor is yours until 23:00.
				</p>
			</div>
		</div>
	);
}

test("English header: the mockup's eight pills under /en, the current one marked", async () => {
	await page.viewport(1440, 900);
	const screen = await render(<Page lang="en" path="/events" alt="/events" />);
	const nav = screen.getByRole("navigation", { name: "Main" });

	const expected: [string, string][] = [
		["Home", "/en"],
		["Lessons & Prices", "/en/lessons"],
		["Events", "/en/events"],
		["Venue Hire", "/en/venue-hire"],
		["Corporate", "/en/corporate"],
		["About", "/en/about"],
		["Blog", "/en/news"],
		["Contact & Access", "/en/access"],
	];
	const links = nav.getByRole("link").elements();
	expect(links).toHaveLength(expected.length);
	for (const [i, [name, path]] of expected.entries()) {
		// Each pill shows the Japanese name small under the English one.
		expect(links[i]?.textContent.startsWith(name)).toBe(true);
		expect(links[i]?.getAttribute("href")).toBe(path);
	}
	expect(links[2]?.getAttribute("aria-current")).toBe("page");
	expect(links[0]?.hasAttribute("aria-current")).toBe(false);
	expect(getComputedStyle(links[2] as HTMLElement).backgroundColor).not.toBe(getComputedStyle(links[1] as HTMLElement).backgroundColor);

	await expect.element(screen.getByRole("link", { name: "VIDA LATINA Latin Bar & Dance School, home" })).toHaveAttribute("href", "/en");
	const language = screen.getByRole("link", { name: "日本語 (Japanese)" });
	await expect.element(language).toHaveAttribute("href", "/events");
	await expect.element(language).toHaveAttribute("lang", "ja");
	await expect.element(screen.getByText("EST. 2002")).toBeVisible();
	await page.screenshot({ path: `${shots}/header-en-desktop.png` });
});

test("Japanese header links live at the root; a page inside a section marks its pill", async () => {
	await page.viewport(1024, 768);
	const screen = await render(<Page lang="ja" path="/events/open-stage-4" alt="/en/events/open-stage-4" />);
	const nav = screen.getByRole("navigation", { name: "メインメニュー" });

	await expect.element(nav.getByRole("link", { name: "ホーム" })).toHaveAttribute("href", "/");
	await expect.element(nav.getByRole("link", { name: "レッスンと料金" })).toHaveAttribute("href", "/lessons");
	await expect.element(nav.getByRole("link", { name: "会場貸出" })).toHaveAttribute("href", "/venue-hire");
	await expect.element(nav.getByRole("link", { name: "ブログ" })).toHaveAttribute("href", "/news");
	await expect.element(nav.getByRole("link", { name: "アクセス・お問い合わせ" })).toHaveAttribute("href", "/access");
	await expect.element(nav.getByRole("link", { name: "イベント" })).toHaveAttribute("aria-current", "true");
	// Home is not "inside" every page.
	await expect.element(nav.getByRole("link", { name: "ホーム" })).not.toHaveAttribute("aria-current");
	await expect.element(screen.getByRole("link", { name: "Eng (English)" })).toHaveAttribute("href", "/en/events/open-stage-4");
	await page.screenshot({ path: `${shots}/header-ja-1024.png` });
});

test("on a phone the pills wrap onto rows, as in the mockup, without a horizontal scroll", async () => {
	await page.viewport(390, 844);
	const screen = await render(<Page lang="ja" path="/" alt="/en" />);
	const header = screen.container.querySelector("header") as HTMLElement;
	const height = header.getBoundingClientRect().height;
	// The mockup's header measures 297px at this width.
	expect(height).toBeGreaterThan(250);
	expect(height).toBeLessThan(340);
	expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
	const pills = screen.getByRole("navigation").getByRole("link").elements();
	for (const pill of pills) expect(pill.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
	await page.screenshot({ path: `${shots}/header-ja-phone.png` });
});

test.each(["ja", "en"] as const)("at 375px wide each pill fits on one line (%s)", async (lang) => {
	await page.viewport(375, 812);
	const screen = await render(<Page lang={lang} path="/lessons" alt="/" />);
	expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375);
	const pills = screen.getByRole("navigation").getByRole("link").elements();
	// A label broken inside its pill would make the pill taller than one line of text.
	for (const pill of pills) expect(pill.getBoundingClientRect().height).toBeLessThan(48);
	await page.screenshot({ path: `${shots}/header-${lang}-375.png` });
});

test("a pill shows a gold outline when focused from the keyboard", async () => {
	const screen = await render(<Page lang="en" path="/" alt="/" />);
	const pill = screen.getByRole("link", { name: /^Lessons/ }).element() as HTMLElement;
	for (let i = 0; i < 6 && document.activeElement !== pill; i++) await userEvent.keyboard("{Tab}");
	expect(document.activeElement).toBe(pill);
	await expect.poll(() => getComputedStyle(pill).outlineStyle).toBe("solid");
	expect(getComputedStyle(pill).outlineWidth).toBe("3px");
});

test("a menu from the dashboard: its own words and order, an outside link in a new tab", async () => {
	await page.viewport(1024, 768);
	const menu = [
		{ href: "/en/lessons", label: "Classes" },
		{ href: "/en/events/", label: "What's on" },
		{ href: "https://www.instagram.com/vidalatinajapan/", label: "Instagram", newTab: true },
	];
	const screen = await render(
		<div lang="en">
			<SiteHeader tagline={{ text: texts.headerTagline.en }} menu={menu} lang="en" currentPath="/events/open-stage-4" altHref="/events/open-stage-4" />
		</div>,
	);
	const nav = screen.getByRole("navigation", { name: "Main" });
	expect(nav.getByRole("link").elements().map((link) => link.textContent)).toEqual(["Classes", "What's on", "Instagram"]);
	// An address typed with a closing slash still marks its section.
	await expect.element(nav.getByRole("link", { name: "What's on" })).toHaveAttribute("aria-current", "true");
	await expect.element(nav.getByRole("link", { name: "Classes" })).not.toHaveAttribute("aria-current");
	const outside = nav.getByRole("link", { name: "Instagram" });
	await expect.element(outside).toHaveAttribute("target", "_blank");
	await expect.element(outside).toHaveAttribute("rel", "noreferrer");
	await expect.element(outside).not.toHaveAttribute("aria-current");
});
