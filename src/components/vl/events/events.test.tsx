import { afterEach, describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { featuredBanners, splitFeatured, startingEvents, upcomingEvents } from "@/data/events";
import { getPhoto } from "@/data/photos";
import { venues as siteVenues } from "@/data/site";
import type { Lang } from "@/data/types";
import { EventCard } from "./EventCard";
import { EventDetail } from "./EventDetail";
import {
	contact,
	flyer,
	hotelNights,
	ikigai,
	palatchi,
	palatchiOnSale,
	studio,
	venues,
	wNight,
} from "./fixtures";
import { FeaturedEvent } from "./FeaturedEvent";
import { HotelNights } from "./HotelNights";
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

describe("FeaturedEvent", () => {
	const nye = "new-years-eve-latin-party-2026";

	test("the first upcoming event with a banner is featured, and left out of the rest", () => {
		const { featured, rest } = splitFeatured(upcomingEvents(startingEvents, "2026-11-30"));
		expect(featured?.event.slug).toBe(nye);
		expect(featured?.bannerId).toBe(featuredBanners[nye]);
		expect(rest.map((event) => event.slug)).not.toContain(nye);
		expect(rest.length).toBe(upcomingEvents(startingEvents, "2026-11-30").length - 1);
	});

	test("it is still featured on the night itself, and gone the day after", () => {
		expect(splitFeatured(upcomingEvents(startingEvents, "2026-12-31")).featured?.event.slug).toBe(nye);
		const after = splitFeatured(upcomingEvents(startingEvents, "2027-01-01"));
		expect(after.featured).toBeUndefined();
		expect(after.rest).toEqual([]);
	});

	test("with no banner among the events, nothing is featured and the list is whole", () => {
		const list = upcomingEvents(startingEvents, "2026-11-30").filter((event) => event.slug !== nye);
		const { featured, rest } = splitFeatured(list);
		expect(featured).toBeUndefined();
		expect(rest).toEqual(list);
	});

	test("every featured banner is a known landscape picture", () => {
		for (const id of Object.values(featuredBanners)) {
			const banner = getPhoto(id);
			expect(banner.width).toBeGreaterThan(banner.height);
		}
	});

	test("shows the event once, with the banner and what its poster card shows", async () => {
		const { featured, rest } = splitFeatured(upcomingEvents(startingEvents, "2026-11-30"));
		if (!featured) throw new Error("no featured event");
		const screen = await render(
			<div>
				<FeaturedEvent
					heading="FEATURED EVENT"
					event={featured.event}
					lang="en"
					href={`/en/events/${nye}`}
					banner={getPhoto(featured.bannerId)}
					venue={siteVenues[featured.event.venue]}
					contact={bookingContact}
				/>
				{rest.map((event) => (
					<PosterCard key={event.slug} event={event} lang="en" href={`/en/events/${event.slug}`} contact={bookingContact} />
				))}
			</div>,
		);
		const title = screen.getByRole("link", { name: "New Year's Eve Latin Party", exact: true });
		await expect.element(title).toHaveAttribute("href", `/en/events/${nye}`);
		expect(title.elements()).toHaveLength(1);
		await expect.element(screen.getByRole("button", { name: /Banner for Moxy Osaka Honmachi's Countdown to 2027/ })).toBeVisible();
		const article = title.element().closest("article");
		expect(article?.querySelector("time[datetime='2026-12-31']")?.textContent).toBe("12/31 (Thu)");
		// The marked texts each stay alone in their element; what is worded from numbers opens the entry.
		expect(article?.querySelector(`[data-vl-edit='events:${nye}:summary']`)?.textContent).toBe(featured.event.summary.en);
		expect(article?.querySelector(`[data-vl-edit='events:${nye}:prices']`)?.textContent).toContain("¥3,500");
		expect(article?.querySelector(`[data-vl-edit='events:${nye}:slots']`)).not.toBeNull();
		expect(article?.textContent).toContain("Venue: Moxy Osaka Honmachi");
		expect(article?.textContent).toContain("Bookings & enquiries:");
	});

	test("the banner sits beside the words on a desktop and above them on a phone, never cropped", async () => {
		const event = startingEvents.find((item) => item.slug === nye);
		if (!event) throw new Error("no event");
		const banner = getPhoto(featuredBanners[nye]);
		await screenshots("featured", (lang) => (
			<div className="shell py-6">
				<FeaturedEvent heading="FEATURED EVENT" event={event} lang={lang} href={`/events/${nye}`} banner={banner} venue={siteVenues[event.venue]} contact={bookingContact} />
			</div>
		));
		for (const [width, beside] of [
			[1280, true],
			[820, false],
			[375, false],
		] as const) {
			await page.viewport(width, 900);
			const screen = await render(
				<div className="shell">
					<FeaturedEvent heading="FEATURED EVENT" event={event} lang="en" href={`/events/${nye}`} banner={banner} venue={siteVenues[event.venue]} contact={bookingContact} />
				</div>,
			);
			const img = screen.getByRole("img").element() as HTMLImageElement;
			const words = screen.getByRole("link", { name: "New Year's Eve Latin Party", exact: true }).element();
			const pic = img.getBoundingClientRect();
			const text = words.getBoundingClientRect();
			expect(text.left >= pic.right, `beside at ${width}px`).toBe(beside);
			expect(Math.abs(pic.width / pic.height - banner.width / banner.height)).toBeLessThan(0.02);
			await screen.unmount();
		}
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
