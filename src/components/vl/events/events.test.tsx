import { afterEach, describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import { EventCard } from "./EventCard";
import { EventCarousel } from "./EventCarousel";
import { EventDetail } from "./EventDetail";
import { EventList } from "./EventList";
import {
	contact,
	flyer,
	formats,
	gozalo,
	hotelNights,
	ikigai,
	jazzLounge,
	palatchi,
	palatchiOnSale,
	studio,
	venues,
	wNight,
} from "./fixtures";
import { HotelNights } from "./HotelNights";
import { RecurringFormats } from "./RecurringFormats";
import { PageHead } from "./PageHead";
import { PosterCard } from "./PosterCard";
import { TicketPanel } from "./TicketPanel";
import { bySlotTime, timesLine } from "./utils";

const bookingContact = {
	instagramHandle: "@vidalatinajapan",
	instagramUrl: "https://www.instagram.com/vidalatinajapan/",
	phone: "090-8574-3272",
	phoneHref: "tel:+819085743272",
	email: "vidalatinajapan@hotmail.com",
};

const shot = (name: string) => `../../../../.screenshots/events/${name}.png`;
const langs: Lang[] = ["en", "ja"];
const widths = [
	["desktop", 1280, 900],
	["phone", 390, 844],
] as const;

afterEach(async () => {
	await page.viewport(1280, 800);
});

/** Renders the same thing at both widths and in both languages, saving a screenshot each time. */
async function screenshots(name: string, ui: (lang: Lang) => React.ReactNode) {
	for (const lang of langs) {
		for (const [label, w, h] of widths) {
			await page.viewport(w, h);
			const screen = await render(
				<div lang={lang} data-testid="frame" className="bg-background">
					{ui(lang)}
				</div>,
			);
			const frame = screen.getByTestId("frame").element();
			await page.viewport(w, Math.max(h, Math.ceil(frame.getBoundingClientRect().height) + 48));
			await page.screenshot({
				path: shot(`${name}-${lang}-${label}`),
				element: screen.getByTestId("frame"),
			});
			await screen.unmount();
		}
	}
}

describe("EventCard", () => {
	test("the whole card is one link, named by its date and title", async () => {
		const screen = await render(
			<ul>
				<li>
					<EventCard event={palatchi} lang="en" venue={studio} photo={flyer} href="/en/events/palatchi" />
				</li>
			</ul>,
		);
		const links = screen.getByRole("link").elements();
		expect(links).toHaveLength(1);
		const link = screen.getByRole("link", { name: "11.27 Fri Gabriel Palatchi, solo piano" });
		await expect.element(link).toHaveAttribute("href", "/en/events/palatchi");
		await expect.element(link).toHaveAccessibleDescription(/Doors 19:00, start 20:00/);
		await expect.element(screen.getByText("from ¥4,000")).toBeVisible();

		await userEvent.tab();
		await expect.element(link).toHaveFocus();
		expect(getComputedStyle(link.element()).outlineStyle).toBe("solid");
	});

	test("flags booking and capacity, in Japanese too", async () => {
		const screen = await render(<EventCard event={ikigai} lang="ja" venue={studio} href="/events/ikigai" />);
		await expect.element(screen.getByText("要予約")).toBeVisible();
		await expect.element(screen.getByText("20名様まで")).toBeVisible();
		await expect.element(screen.getByText("開場 17:00　開演 18:00")).toBeVisible();
		await expect.element(screen.getByText("¥3,500")).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("event-card", (lang) => (
			<ul className="divide-border max-w-5xl divide-y">
				<li>
					<EventCard event={palatchi} lang={lang} venue={studio} photo={flyer} href="#" />
				</li>
				<li>
					<EventCard event={ikigai} lang={lang} venue={studio} href="#" />
				</li>
				<li>
					<EventCard event={wNight} lang={lang} venue={venues["w-osaka"]} href="#" />
				</li>
			</ul>
		));
	});
});

describe("EventList", () => {
	const all = [gozalo, palatchi, jazzLounge, wNight];

	test("groups events by month, in date order, under month headings", async () => {
		const screen = await render(
			<EventList
				events={all}
				lang="en"
				venues={venues}
				photos={[flyer]}
				hrefFor={(e) => `/en/events/${e.slug}`}
			/>,
		);
		const headings = screen.getByRole("heading", { level: 2 }).elements();
		expect(headings.map((h) => h.textContent)).toEqual(["November 2026", "December 2026"]);

		const december = screen.getByRole("region", { name: "December 2026" });
		const names = december
			.getByRole("link")
			.elements()
			.map((a) => a.getAttribute("href"));
		expect(names).toEqual([
			"/en/events/2026-12-11-w-osaka",
			"/en/events/2026-12-19-jazz-book-lounge",
			"/en/events/2026-12-26-gozalo",
		]);
		expect(screen.getByRole("region", { name: "November 2026" }).getByRole("link").elements()).toHaveLength(1);
	});

	test("Japanese month headings read year then month", async () => {
		const screen = await render(
			<EventList events={all} lang="ja" venues={venues} hrefFor={(e) => `/events/${e.slug}`} />,
		);
		const headings = screen.getByRole("heading", { level: 2 }).elements();
		expect(headings.map((h) => h.textContent)).toEqual(["2026年11月", "2026年12月"]);
	});

	test("an empty list says what to do instead", async () => {
		const screen = await render(<EventList events={[]} lang="en" venues={venues} hrefFor={() => "#"} />);
		await expect.element(screen.getByText(/Nothing is announced yet/)).toBeVisible();
		expect(screen.container.querySelectorAll("a")).toHaveLength(0);

		const custom = await render(
			<EventList events={[]} lang="ja" venues={venues} hrefFor={() => "#"} emptyText="準備中です。" />,
		);
		await expect.element(custom.getByText("準備中です。")).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("event-list", (lang) => (
			<div className="shell">
				<EventList events={all} lang={lang} venues={venues} photos={[flyer]} hrefFor={() => "#"} />
			</div>
		));
		await screenshots("event-list-empty", (lang) => (
			<div className="shell">
				<EventList events={[]} lang={lang} venues={venues} hrefFor={() => "#"} />
			</div>
		));
	});
});

describe("TicketPanel", () => {
	test("with no payment link, offers one reserve-by-message action plus email and phone", async () => {
		const screen = await render(<TicketPanel event={palatchi} lang="en" contact={contact} />);
		const reserve = screen.getByRole("link", { name: "Reserve by Instagram message" });
		await expect.element(reserve).toHaveAttribute("href", "https://ig.me/m/vidalatinajapan");
		await expect
			.element(screen.getByRole("link", { name: "vidalatinajapan@hotmail.com" }))
			.toHaveAttribute("href", "mailto:vidalatinajapan@hotmail.com");
		await expect
			.element(screen.getByRole("link", { name: "090-8574-3272" }))
			.toHaveAttribute("href", "tel:+819085743272");
		await expect.element(screen.getByText("You pay at the door on the night, in cash.")).toBeVisible();
		expect(screen.getByRole("link", { name: /Buy ticket/ }).elements()).toHaveLength(0);
		await expect.element(screen.getByText("¥4,000")).toBeVisible();
		await expect.element(screen.getByText("¥4,500")).toBeVisible();
		await expect.element(screen.getByText("Booking is recommended.", { exact: false })).toBeVisible();
	});

	test("a tier with a payment link gets its own Buy ticket link", async () => {
		const screen = await render(<TicketPanel event={palatchiOnSale} lang="en" contact={contact} />);
		const buy = screen.getByRole("link", { name: "Buy ticket (Booked in advance)" });
		await expect.element(buy).toHaveAttribute("href", "https://pay.example.com/palatchi");
		expect(screen.getByRole("link", { name: /Buy ticket/ }).elements()).toHaveLength(1);
		expect(screen.getByRole("link", { name: "Reserve by Instagram message" }).elements()).toHaveLength(0);
		await expect.element(screen.getByText(/Questions\?/)).toBeVisible();
	});

	test("a sold-out tier shows Sold out as a disabled button", async () => {
		const screen = await render(<TicketPanel event={wNight} lang="ja" contact={contact} />);
		const soldOut = screen.getByRole("button", { name: "完売 (ソファ席)" });
		await expect.element(soldOut).toBeDisabled();
		await expect.element(screen.getByRole("link", { name: "チケットを購入 (一般)" })).toBeVisible();
	});

	test("shows capacity and the booking rule in words", async () => {
		const screen = await render(<TicketPanel event={ikigai} lang="ja" contact={contact} />);
		await expect.element(screen.getByText("定員20名")).toBeVisible();
		await expect.element(screen.getByText(/ご予約が必要です/)).toBeVisible();
		await expect.element(screen.getByRole("link", { name: "Instagramのメッセージで予約" })).toBeVisible();
		await expect.element(screen.getByText("お支払いは当日、受付で現金でお願いします。")).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("ticket-panel", (lang) => (
			<div className="grid max-w-5xl items-start gap-6 md:grid-cols-3">
				<TicketPanel event={ikigai} lang={lang} contact={contact} />
				<TicketPanel event={palatchiOnSale} lang={lang} contact={contact} />
				<TicketPanel event={wNight} lang={lang} contact={contact} />
			</div>
		));
	});
});

describe("EventDetail", () => {
	test("renders the date, the story, the running order and the venue", async () => {
		const screen = await render(
			<EventDetail
				event={palatchi}
				lang="en"
				venue={studio}
				photo={flyer}
				backHref="/en/events"
				contact={contact}
			/>,
		);
		// The title is the page banner's h1 (PageHead); the details card is named by it.
		await expect.element(screen.getByRole("region", { name: "Gabriel Palatchi, solo piano" })).toBeVisible();
		await expect.element(screen.getByRole("link", { name: "All events" })).toHaveAttribute("href", "/en/events");
		expect(screen.container.querySelector("time[datetime='2026-11-27']")).not.toBeNull();
		await expect.element(screen.getByText(/^He plays from Piano Sin Fronteras/)).toBeVisible();
		await expect.element(screen.getByText(/^He has won several Gold Medals/)).toBeVisible();
		await expect.element(screen.getByRole("heading", { name: "Running order" })).toBeVisible();
		await expect.element(screen.getByRole("link", { name: /Open in Maps$/ })).toHaveAttribute("target", "_blank");
		await expect.element(screen.getByRole("img", { name: /Flyer for Gabriel Palatchi/ })).toBeVisible();
		await expect.element(screen.getByRole("heading", { name: "Tickets" })).toBeVisible();
	});

	test("on phones the ticket panel follows the summary", async () => {
		await page.viewport(390, 844);
		const screen = await render(
			<EventDetail event={ikigai} lang="ja" venue={studio} backHref="/events" contact={contact} />,
		);
		const summary = screen.getByText(/^VIDA LATINA Dancersによる、客席20名様まで/).element();
		const panel = screen.getByRole("heading", { name: "チケット" }).element();
		const body = screen.getByText(/^振付、衣装、空間デザイン/).element();
		const top = (el: Element) => el.getBoundingClientRect().top;
		expect(top(summary)).toBeLessThan(top(panel));
		expect(top(panel)).toBeLessThan(top(body));
		await expect.element(screen.getByRole("heading", { name: "持ち物" })).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("event-detail", (lang) => (
			<div className="shell py-6">
				<EventDetail
					event={palatchi}
					lang={lang}
					venue={studio}
					photo={flyer}
					backHref="#"
					contact={contact}
				/>
			</div>
		));
		await screenshots("event-detail-ikigai", (lang) => (
			<div className="shell py-6">
				<EventDetail event={ikigai} lang={lang} venue={studio} backHref="#" contact={contact} />
			</div>
		));
	});
});

describe("HotelNights", () => {
	test("shows both nights with when, times, prices, address and next date", async () => {
		const screen = await render(<HotelNights items={hotelNights} lang="en" />);
		await expect.element(screen.getByRole("heading", { name: "W Osaka Salsa & Latin Dance Night" })).toBeVisible();
		await expect.element(screen.getByRole("heading", { name: "Moxy Latin Dance Party" })).toBeVisible();
		await expect.element(screen.getByText("1st Friday of the month")).toBeVisible();
		await expect.element(screen.getByText("3rd Friday of the month")).toBeVisible();
		await expect.element(screen.getByText("4-1-3 Minami Semba, Chuo-ku, Osaka")).toBeVisible();
		expect(screen.container.querySelector("time[datetime='2026-12-11']")).not.toBeNull();
		expect(screen.container.querySelector("time[datetime='2026-12-18']")).not.toBeNull();
		await expect
			.element(screen.getByRole("link", { name: "Open in Maps (Moxy Osaka Honmachi)" }))
			.toHaveAttribute("href", "https://maps.google.com/?q=Moxy+Osaka+Honmachi");
		await expect.element(screen.getByText("¥2,500")).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("hotel-nights", (lang) => (
			<div className="shell">
				<HotelNights items={hotelNights} lang={lang} />
			</div>
		));
	});
});

describe("RecurringFormats", () => {
	test("lists each format with its title and practical line", async () => {
		const screen = await render(<RecurringFormats items={formats} lang="ja" />);
		const titles = screen.getByRole("heading", { level: 3 }).elements();
		expect(titles.map((h) => h.textContent)).toEqual([
			"オープンステージ",
			"ラテン・ポットラック・パーティー",
			"IKIGAI",
		]);
		await expect.element(screen.getByText("20名様まで、要予約")).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("recurring-formats", (lang) => (
			<div className="shell">
				<RecurringFormats items={formats} lang={lang} />
			</div>
		));
	});
});

test("event carousel pages with its dots on a phone", async () => {
	await page.viewport(390, 844);
	const screen = await render(
		<div className="shell">
			<EventCarousel
				events={[wNight, palatchi, gozalo]}
				lang="en"
				venues={venues}
				hrefFor={(event) => `/en/events/${event.slug}`}
				label="Coming up"
			/>
		</div>,
	);
	const carousel = screen.getByRole("region", { name: "Coming up" });
	await expect.element(carousel).toBeVisible();
	const dots = screen.getByRole("list", { name: "Choose an event" }).getByRole("button");
	expect(dots.elements()).toHaveLength(3);
	await expect.element(dots.nth(0)).toHaveAttribute("aria-current", "true");
	await dots.nth(1).click();
	await expect.element(dots.nth(1)).toHaveAttribute("aria-current", "true");
	await expect.element(dots.nth(0)).not.toHaveAttribute("aria-current");
	const links = [...carousel.element().querySelectorAll("a")].map((a) => a.getAttribute("href"));
	expect(links).toHaveLength(3);
	expect(links.every((href) => href?.startsWith("/en/events/"))).toBe(true);
});

describe("PosterCard", () => {
	test("links the title to the event page and shows date, times, prices and how to book", async () => {
		const screen = await render(
			<PosterCard event={palatchi} lang="en" href="/en/events/palatchi" photo={flyer} venue={studio} contact={bookingContact} />,
		);
		await expect.element(screen.getByRole("link", { name: "Gabriel Palatchi, solo piano" })).toHaveAttribute("href", "/en/events/palatchi");
		expect(screen.container.querySelector("time[datetime='2026-11-27']")?.textContent).toBe("11/27 (Fri)");
		await expect.element(screen.getByText("Doors 19:00, start 20:00")).toBeVisible();
		await expect.element(screen.getByText(/Booked in advance ¥4,000/)).toBeVisible();
		await expect.element(screen.getByText("Bookings & enquiries:")).toBeVisible();
		await expect.element(screen.getByRole("button", { name: /Flyer for Gabriel Palatchi/ })).toBeVisible();
		// A studio event does not name its venue; an event away from the studio does.
		expect(screen.container.textContent).not.toContain("Venue:");
	});

	test("an event at a hotel names the venue", async () => {
		const screen = await render(
			<PosterCard event={wNight} lang="ja" href="/events/w" venue={venues["w-osaka"]} contact={bookingContact} />,
		);
		expect(screen.container.textContent).toContain(`会場: ${venues["w-osaka"].name.ja}`);
	});
});

describe("PageHead", () => {
	test("gives the title the h1 and leads the breadcrumb with HOME", async () => {
		const screen = await render(
			<PageHead
				lang="en"
				title="Gabriel Palatchi, solo piano"
				crumbs={[{ label: "Events", href: "/en/events" }, { label: "Gabriel Palatchi, solo piano" }]}
				accounts={{ instagramHandle: "@vidalatinajapan", instagramUrl: "#", facebookUrl: "#", youtubeUrl: "#" }}
			/>,
		);
		await expect.element(screen.getByRole("heading", { level: 1, name: "Gabriel Palatchi, solo piano" })).toBeVisible();
		const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
		await expect.element(crumbs.getByRole("link", { name: "HOME" })).toHaveAttribute("href", "/en");
		await expect.element(crumbs.getByRole("link", { name: "Events" })).toHaveAttribute("href", "/en/events");
		expect(crumbs.element().querySelector("[aria-current='page']")?.textContent).toBe("Gabriel Palatchi, solo piano");
	});

	test("a blog post keeps the banner title out of the headings", async () => {
		const screen = await render(
			<PageHead
				lang="ja"
				title="ブログ"
				titleAs="p"
				crumbs={[{ label: "ブログ", href: "/news" }, { label: "記事" }]}
				accounts={{ instagramHandle: "@vidalatinajapan", instagramUrl: "#", facebookUrl: "#", youtubeUrl: "#" }}
			/>,
		);
		expect(screen.container.querySelectorAll("h1")).toHaveLength(0);
	});
});

test("slots after midnight come last in the times line", () => {
	const slots = [
		{ start: "20:00", end: "01:00", label: { ja: "", en: "" }, kind: "party" as const },
		{ start: "00:00", label: { ja: "", en: "" }, kind: "other" as const },
		{ start: "22:00", label: { ja: "", en: "" }, kind: "show" as const },
	];
	expect(bySlotTime(slots).map((slot) => slot.start)).toEqual(["20:00", "22:00", "00:00"]);
	expect(timesLine(slots, "en")).toBe("from 20:00");
});
