import { afterEach, beforeEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { BookingBar, BookingBarSpacer } from "./BookingBar";
import { contactFixture } from "./fixtures";
import { SiteFooter } from "./SiteFooter";
import { SkipLink } from "./SkipLink";

const shots = "../../../../.screenshots/shell";

beforeEach(() => {
	document.body.style.padding = "0";
});

afterEach(async () => {
	await page.viewport(1280, 800);
});

test("footer lists contact channels and page links in English", async () => {
	await page.viewport(1440, 900);
	const screen = await render(<SiteFooter lang="en" site={contactFixture} />);

	await expect.element(screen.getByRole("link", { name: "090-8574-3272" })).toHaveAttribute("href", "tel:+819085743272");
	await expect
		.element(screen.getByRole("link", { name: "vidalatinajapan@hotmail.com" }))
		.toHaveAttribute("href", "mailto:vidalatinajapan@hotmail.com");
	await expect.element(screen.getByRole("link", { name: "@vidalatinajapan" })).toHaveAttribute("href", contactFixture.instagramUrl);
	await expect.element(screen.getByRole("link", { name: "Vida Latina on Facebook" })).toHaveAttribute("href", contactFixture.facebookUrl);
	await expect.element(screen.getByRole("link", { name: "YouTube Vida Latina Live" })).toHaveAttribute("href", contactFixture.youtubeUrl);
	await expect.element(screen.getByText(contactFixture.address.en)).toBeVisible();
	await expect.element(screen.getByRole("link", { name: "Open the map" })).toHaveAttribute("href", contactFixture.mapUrl);
	await expect.element(screen.getByText(contactFixture.hours.en)).toBeVisible();

	const nav = screen.getByRole("navigation", { name: "Footer" });
	await expect.element(nav.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/en");
	await expect.element(nav.getByRole("link", { name: "Lessons & Prices" })).toHaveAttribute("href", "/en/lessons");
	await expect.element(nav.getByRole("link", { name: "Venue Hire" })).toHaveAttribute("href", "/en/venue-hire");
	// The two pages without a header pill are reachable from here.
	await expect.element(nav.getByRole("link", { name: "Schedule" })).toHaveAttribute("href", "/en/schedule");
	await expect.element(nav.getByRole("link", { name: "First time?" })).toHaveAttribute("href", "/en/first-time");
	await expect.element(screen.getByText("© Vida Latina Dance Co. Est. 2002")).toBeVisible();
	await page.screenshot({ path: `${shots}/footer-en-desktop.png` });
});

test("footer in Japanese on a phone", async () => {
	await page.viewport(390, 1400);
	const screen = await render(<SiteFooter lang="ja" site={contactFixture} />);
	const nav = screen.getByRole("navigation", { name: "フッターメニュー" });
	await expect.element(nav.getByRole("link", { name: "ホーム" })).toHaveAttribute("href", "/");
	await expect.element(nav.getByRole("link", { name: "レッスンと料金" })).toHaveAttribute("href", "/lessons");
	await expect.element(nav.getByRole("link", { name: "アクセス・お問い合わせ" })).toHaveAttribute("href", "/access");
	await expect.element(nav.getByRole("link", { name: "はじめての方へ" })).toHaveAttribute("href", "/first-time");
	await expect.element(screen.getByText(contactFixture.address.ja)).toBeVisible();
	expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
	await page.screenshot({ path: `${shots}/footer-ja-phone.png`, element: screen.container.firstElementChild as HTMLElement });
});

test("booking bar shows its actions on phones only", async () => {
	await page.viewport(390, 844);
	const screen = await render(
		<div>
			<div className="shell py-10">
				<p className="font-display text-6xl">Open Stage Vol. 4</p>
				{Array.from({ length: 12 }, (_, i) => (
					<p key={`p${i}`} className="text-muted-foreground mt-4">
						Dancers, singers and musicians of any level. About four minutes each.
					</p>
				))}
			</div>
			<BookingBarSpacer />
			<BookingBar
				lang="en"
				label="Message us"
				href="https://ig.me/m/vidalatinajapan"
				secondaryLabel="Call"
				secondaryHref="tel:+819085743272"
			/>
		</div>,
	);
	const bar = screen.getByRole("complementary", { name: "Book or ask" });
	await expect.element(bar).toBeVisible();
	await expect.element(bar.getByRole("link", { name: "Message us" })).toHaveAttribute("href", "https://ig.me/m/vidalatinajapan");
	await expect.element(bar.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+819085743272");
	const box = (bar.element() as HTMLElement).getBoundingClientRect();
	expect(Math.round(box.bottom)).toBe(844);
	await page.screenshot({ path: `${shots}/booking-bar-phone.png` });

	const barEl = bar.element() as HTMLElement;
	await page.viewport(1024, 768);
	await expect.poll(() => getComputedStyle(barEl).display).toBe("none");
});

test("booking bar with a note in Japanese", async () => {
	await page.viewport(390, 844);
	const screen = await render(
		<BookingBar lang="ja" label="メッセージで予約する" href="https://ig.me/m/vidalatinajapan" note="11月29日(土)は要予約です" />,
	);
	await expect.element(screen.getByText("11月29日(土)は要予約です")).toBeVisible();
	await expect.element(screen.getByRole("link", { name: "メッセージで予約する" })).toBeVisible();
	await page.screenshot({ path: `${shots}/booking-bar-ja-phone.png` });
});

test("skip link appears on focus", async () => {
	const screen = await render(
		<div>
			<SkipLink lang="ja" />
			<main id="main">本文</main>
		</div>,
	);
	const link = screen.getByRole("link", { name: "本文へ移動" });
	await expect.element(link).toHaveAttribute("href", "#main");
	(link.element() as HTMLElement).focus();
	await expect.element(link).toBeInViewport();
});
