import { afterEach, beforeEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { contactFixture } from "./fixtures";
import { SiteHeader } from "./SiteHeader";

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
			<SiteHeader lang={lang} currentPath={path} altHref={alt} contact={contactFixture} />
			<div className="shell py-16">
				<p className="font-display text-7xl">11.27 Fri</p>
				<p className="text-muted-foreground mt-4 max-w-prose">
					Zouk at 19:00, bachata at 20:00, then the floor is yours until 23:00.
				</p>
			</div>
		</div>
	);
}

test("English header links live under /en and mark the current page", async () => {
	await page.viewport(1440, 900);
	const screen = await render(<Page lang="en" path="/events" alt="/events" />);
	const nav = screen.getByRole("navigation", { name: "Main" });

	const expected: [string, string][] = [
		["Take a class", "/en/lessons"],
		["What's on", "/en/events"],
		["Rent the studio", "/en/venue-hire"],
		["Schedule", "/en/schedule"],
		["About", "/en/about"],
		["Access", "/en/access"],
	];
	for (const [name, path] of expected) {
		await expect.element(nav.getByRole("link", { name, exact: true })).toHaveAttribute("href", path);
	}
	await expect.element(nav.getByRole("link", { name: "What's on" })).toHaveAttribute("aria-current", "page");
	await expect.element(nav.getByRole("link", { name: "Schedule" })).not.toHaveAttribute("aria-current");

	await expect.element(screen.getByRole("link", { name: "First time?" })).toHaveAttribute("href", "/en/first-time");
	await expect
		.element(screen.getByRole("link", { name: "Tonight's schedule" }))
		.toHaveAttribute("href", "/en/schedule");
	await expect.element(screen.getByRole("link", { name: "Vida Latina home" })).toHaveAttribute("href", "/en");

	const switcher = screen.getByRole("group", { name: "Language" });
	await expect.element(switcher.getByRole("link", { name: "日本語" })).toHaveAttribute("href", "/events");
	await page.screenshot({ path: `${shots}/header-en-desktop.png` });
});

test("Japanese header links live at the root", async () => {
	await page.viewport(1024, 768);
	const screen = await render(<Page lang="ja" path="/events/open-stage-4" alt="/en/events/open-stage-4" />);
	const nav = screen.getByRole("navigation", { name: "メインメニュー" });

	await expect.element(nav.getByRole("link", { name: "レッスン" })).toHaveAttribute("href", "/lessons");
	await expect.element(nav.getByRole("link", { name: "イベント" })).toHaveAttribute("href", "/events");
	await expect.element(nav.getByRole("link", { name: "貸切・レンタル" })).toHaveAttribute("href", "/venue-hire");
	await expect.element(nav.getByRole("link", { name: "スケジュール" })).toHaveAttribute("href", "/schedule");
	// An event page sits inside "What's on" without being that page.
	await expect.element(nav.getByRole("link", { name: "イベント" })).toHaveAttribute("aria-current", "true");
	await expect.element(screen.getByRole("link", { name: "今夜のスケジュール" })).toHaveTextContent("今夜");
	await expect
		.element(screen.getByRole("group", { name: "言語" }).getByRole("link", { name: "English" }))
		.toHaveAttribute("href", "/en/events/open-stage-4");
	await page.screenshot({ path: `${shots}/header-ja-1024.png` });
});

test("phone menu opens from the keyboard and returns focus to its button", async () => {
	await page.viewport(390, 844);
	const screen = await render(<Page lang="en" path="/schedule" alt="/schedule" />);
	await page.screenshot({ path: `${shots}/header-en-phone.png` });

	const trigger = screen.getByRole("button", { name: "Open menu" });
	await expect.element(trigger).toBeVisible();
	const triggerEl = trigger.element() as HTMLElement;
	triggerEl.focus();
	await userEvent.keyboard("{Enter}");

	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toBeVisible();
	expect(triggerEl.getAttribute("aria-expanded")).toBe("true");
	await expect.element(dialog.getByRole("link", { name: "Take a class" })).toHaveAttribute("href", "/en/lessons");
	await expect.element(dialog.getByRole("link", { name: "Schedule" })).toHaveAttribute("aria-current", "page");
	await expect.element(dialog.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+819085743272");
	await expect
		.element(dialog.getByRole("link", { name: "Message us on Instagram" }))
		.toHaveAttribute("href", "https://ig.me/m/vidalatinajapan");
	await expect.element(dialog.getByRole("link", { name: "日本語" })).toHaveAttribute("href", "/schedule");
	await new Promise((r) => setTimeout(r, 300));
	await page.screenshot({ path: `${shots}/header-en-phone-menu.png` });

	await userEvent.keyboard("{Escape}");
	await expect.element(dialog).not.toBeInTheDocument();
	await expect.poll(() => document.activeElement).toBe(triggerEl);

	await userEvent.keyboard("{Enter}");
	await expect.element(screen.getByRole("dialog")).toBeVisible();
	await screen.getByRole("button", { name: "Close menu" }).click();
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
	await expect.poll(() => document.activeElement).toBe(triggerEl);
});

test("Japanese phone menu", async () => {
	await page.viewport(390, 844);
	const screen = await render(<Page lang="ja" path="/" alt="/en" />);
	await page.screenshot({ path: `${shots}/header-ja-phone.png` });
	await screen.getByRole("button", { name: "メニューを開く" }).click();
	const dialog = screen.getByRole("dialog");
	await expect.element(dialog.getByRole("link", { name: "はじめての方へ" })).toHaveAttribute("href", "/first-time");
	await new Promise((r) => setTimeout(r, 300));
	await page.screenshot({ path: `${shots}/header-ja-phone-menu.png` });
});
