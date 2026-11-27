import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { palatchi } from "@/components/vl/events/fixtures";
import { EventNoticeCard } from "./EventNoticeCard";
import { SectionHead } from "./SectionHead";

const contact = {
	instagramHandle: "@vidalatinajapan",
	instagramUrl: "https://www.instagram.com/vidalatinajapan/",
	phone: "090-8574-3272",
	phoneHref: "tel:+819085743272",
	email: "vidalatinajapan@hotmail.com",
};

test("an event card shows the date badge, times, prices and how to book", async () => {
	await page.viewport(420, 800);
	const screen = await render(
		<div className="max-w-80">
			<EventNoticeCard event={palatchi} lang="ja" href="/events/2026-11-27-gabriel-palatchi" contact={contact} />
		</div>,
	);
	const date = screen.container.querySelector("time");
	expect(date?.getAttribute("datetime")).toBe("2026-11-27");
	expect(date?.textContent?.replace(/\s+/g, " ")).toBe("11/27 (金)");
	await expect
		.element(screen.getByRole("heading", { level: 3 }).getByRole("link"))
		.toHaveAttribute("href", "/events/2026-11-27-gabriel-palatchi");
	await expect.element(screen.getByText(/開場 19:00/)).toBeVisible();
	await expect.element(screen.getByText("予約 ¥4,000")).toBeVisible();
	await expect.element(screen.getByText(/当日 ¥4,500/)).toBeVisible();
	await expect.element(screen.getByText("ご予約:")).toBeVisible();
	await expect.element(screen.getByRole("link", { name: "090-8574-3272" })).toHaveAttribute("href", "tel:+819085743272");
	// The email stays whole on a narrow card.
	const email = screen.getByRole("link", { name: contact.email }).element() as HTMLElement;
	expect(email.getClientRects()).toHaveLength(1);
	await page.screenshot({ path: "../../../../.screenshots/home/event-card-ja.png", element: screen.container.firstElementChild as HTMLElement });
});

test("a walk-in night has no booking line", async () => {
	const screen = await render(
		<EventNoticeCard event={{ ...palatchi, booking: "walk-in" }} lang="en" href="/en/events/x" contact={contact} />,
	);
	await expect.element(screen.getByText("Booked in advance ¥4,000")).toBeVisible();
	expect(screen.container.textContent).not.toContain("Bookings:");
});

test("on English pages a section heading carries the Japanese title under it", async () => {
	const en = await render(<SectionHead lang="en" title="Hotel Nights" japanese="ホテルイベント" id="h" />);
	await expect.element(en.getByRole("heading", { level: 2, name: "Hotel Nights" })).toBeVisible();
	await expect.element(en.getByText("ホテルイベント")).toHaveAttribute("lang", "ja");
	en.unmount();
	const ja = await render(<SectionHead lang="ja" title="ホテルイベント" japanese="ホテルイベント" />);
	expect(ja.container.querySelectorAll("p")).toHaveLength(0);
});
