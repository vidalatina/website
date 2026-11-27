import { afterEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import {
	doorTiers,
	groupNote,
	groupRows,
	hireNote,
	hireRates,
	packs,
	party,
	privateNote,
	privatePrices,
	privateReasons,
	privateStyles,
	wOsakaTiers,
} from "./fixtures";
import { GroupPrices } from "./GroupPrices";
import { HireRates } from "./HireRates";
import { estimateParty, PartyPackage } from "./PartyPackage";
import { PriceList } from "./PriceList";
import { PrivateLessons } from "./PrivateLessons";

const langs: Lang[] = ["en", "ja"];
const widths = [
	["desktop", 1280, 900],
	["phone", 390, 844],
] as const;

afterEach(async () => {
	await page.viewport(1280, 800);
});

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
				path: `../../../../.screenshots/pricing/${name}-${lang}-${label}.png`,
				element: screen.getByTestId("frame"),
			});
			await screen.unmount();
		}
	}
}

describe("PriceList", () => {
	test("is a captioned table with a pay link only where one exists", async () => {
		const screen = await render(<PriceList rows={wOsakaTiers} lang="en" caption="W Osaka night" />);
		const table = screen.getByRole("table", { name: "W Osaka night" });
		await expect.element(table).toBeVisible();
		await expect.element(screen.getByRole("rowheader", { name: /General/ })).toBeVisible();
		await expect.element(screen.getByRole("columnheader", { name: "Payment" })).toBeInTheDocument();
		const links = screen.getByRole("link").elements();
		expect(links).toHaveLength(1);
		await expect
			.element(screen.getByRole("link", { name: "Buy (General)" }))
			.toHaveAttribute("href", "https://pay.example.com/w-general");
		await expect.element(screen.getByText("¥4,000")).toBeVisible();
	});

	test("without any pay link there is no action column", async () => {
		const screen = await render(<PriceList rows={doorTiers} lang="ja" caption="料金" />);
		expect(screen.getByRole("columnheader").elements()).toHaveLength(2);
		expect(screen.getByRole("link").elements()).toHaveLength(0);
		await expect.element(screen.getByRole("rowheader", { name: /当日/ })).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("price-list", (lang) => (
			<div className="shell grid gap-10 md:grid-cols-2">
				<PriceList rows={wOsakaTiers} lang={lang} caption={lang === "ja" ? "W大阪ナイト" : "W Osaka night"} />
				<PriceList rows={doorTiers} lang={lang} caption={lang === "ja" ? "コンサート" : "Concert"} />
			</div>
		));
	});
});

describe("GroupPrices", () => {
	test("groups prices by night under the one-drink note", async () => {
		const screen = await render(<GroupPrices lang="en" rows={groupRows} note={groupNote} />);
		// One card, with its own price table, per night.
		const tables = screen.getByRole("table");
		expect(tables.elements()).toHaveLength(groupRows.length);
		await expect.element(tables.first()).toHaveAccessibleDescription("Every price includes one drink.");
		await expect.element(screen.getByRole("heading", { name: "Wednesday and Friday" })).toBeVisible();
		await expect.element(screen.getByText("Wednesday and Friday")).toBeVisible();
		await expect.element(screen.getByRole("rowheader", { name: "Two classes and the party" })).toBeVisible();
		await expect.element(screen.getByText("¥3,500")).toBeVisible();
		await expect.element(screen.getByText("¥1,500")).toBeVisible();
		expect(screen.getByText("¥2,000").elements()).toHaveLength(2);
	});

	test("screenshots", async () => {
		await screenshots("group-prices", (lang) => (
			<div className="shell">
				<GroupPrices lang={lang} rows={groupRows} note={groupNote} />
			</div>
		));
	});
});

describe("PrivateLessons", () => {
	const props = {
		prices: privatePrices,
		packs,
		styles: privateStyles,
		reasons: privateReasons,
		note: privateNote,
		requestHref: "https://ig.me/m/vidalatinajapan",
	};

	test("shows the hourly price by group size, packs, styles and the request action", async () => {
		const screen = await render(<PrivateLessons lang="en" {...props} />);
		await expect.element(screen.getByRole("table", { name: "Per person, per hour" })).toBeVisible();
		await expect.element(screen.getByRole("rowheader", { name: "1 person" })).toBeVisible();
		await expect.element(screen.getByText("¥15,000")).toBeVisible();
		await expect.element(screen.getByRole("rowheader", { name: "5 or more" })).toBeVisible();
		await expect.element(screen.getByText("Ask us")).toBeVisible();
		await expect.element(screen.getByText("10% off")).toBeVisible();
		await expect
			.element(screen.getByRole("link", { name: "Buy (10 lessons)" }))
			.toHaveAttribute("href", "https://pay.example.com/pack-10");
		await expect
			.element(screen.getByRole("link", { name: "Ask about a date" }))
			.toHaveAttribute("href", "https://ig.me/m/vidalatinajapan");
		expect(screen.getByRole("heading", { name: "Styles we teach" }).query()).not.toBeNull();
	});

	test("Japanese labels", async () => {
		const screen = await render(<PrivateLessons lang="ja" {...props} />);
		await expect.element(screen.getByRole("rowheader", { name: "2名" })).toBeVisible();
		await expect.element(screen.getByRole("rowheader", { name: "5名以上" })).toBeVisible();
		await expect.element(screen.getByRole("link", { name: "日程を相談する" })).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("private-lessons", (lang) => (
			<div className="shell">
				<PrivateLessons lang={lang} {...props} />
			</div>
		));
	});
});

describe("HireRates", () => {
	test("shows each rate with its hours and the drinks note", async () => {
		const screen = await render(<HireRates lang="en" rates={hireRates} note={hireNote} />);
		await expect.element(screen.getByText("Half day")).toBeVisible();
		await expect.element(screen.getByText("6 hours")).toBeVisible();
		await expect.element(screen.getByText("¥60,000")).toBeVisible();
		await expect.element(screen.getByText("¥90,000")).toBeVisible();
		await expect.element(screen.getByText(/one ¥500 drink/)).toBeVisible();
	});

	test("screenshots", async () => {
		await screenshots("hire-rates", (lang) => (
			<div className="shell">
				<HireRates lang={lang} rates={hireRates} note={hireNote} />
			</div>
		));
	});
});

describe("PartyPackage", () => {
	test("estimate maths", () => {
		expect(estimateParty(party, 10, 0).total).toBe(30000);
		expect(estimateParty(party, 25, 1).total).toBe(80000);
		expect(estimateParty(party, 80, 2).total).toBe(250000);
		expect(estimateParty(party, 4, 0)).toEqual({ guests: 10, shows: 0, total: 30000 });
		expect(estimateParty(party, 200, 5)).toEqual({ guests: 80, shows: 2, total: 250000 });
	});

	test("the guest count is a named number field that works from the keyboard", async () => {
		const onEstimateChange = vi.fn();
		const screen = await render(
			<PartyPackage lang="en" pkg={party} requestHref="/en/contact" onEstimateChange={onEstimateChange} />,
		);
		const guests = screen.getByRole("textbox", { name: "Guests" });
		const total = screen.getByRole("status", { name: "Estimated total" });
		await expect.element(guests).toHaveValue("10");
		await expect.element(guests).toHaveAccessibleDescription("10 to 80 people");
		await expect.element(total).toHaveTextContent("¥30,000");
		await expect.element(screen.getByRole("button", { name: "One guest fewer" })).toBeDisabled();

		await userEvent.click(guests);
		await userEvent.keyboard("{ArrowUp}");
		await expect.element(total).toHaveTextContent("¥33,000");
		expect(onEstimateChange).toHaveBeenLastCalledWith({ guests: 11, shows: 0, total: 33000 });

		await userEvent.keyboard("{PageUp}");
		await expect.element(guests).toHaveValue("21");
		await expect.element(total).toHaveTextContent("¥63,000");

		await userEvent.keyboard("{End}");
		await expect.element(guests).toHaveValue("80");
		await expect.element(total).toHaveTextContent("¥240,000");
		await expect.element(screen.getByRole("button", { name: "One more guest" })).toBeDisabled();

		await userEvent.keyboard("{Home}");
		await expect.element(total).toHaveTextContent("¥30,000");

		await userEvent.clear(guests);
		await userEvent.type(guests, "4{Enter}");
		await expect.element(guests).toHaveValue("10");
		await expect.element(total).toHaveTextContent("¥30,000");

		await userEvent.clear(guests);
		await userEvent.type(guests, "36{Enter}");
		await expect.element(total).toHaveTextContent("¥108,000");
	});

	test("the step buttons and show dances change the total", async () => {
		const screen = await render(<PartyPackage lang="en" pkg={party} requestHref="/en/contact" />);
		const total = screen.getByRole("status", { name: "Estimated total" });
		await userEvent.click(screen.getByRole("button", { name: "One more guest" }));
		await expect.element(total).toHaveTextContent("¥33,000");

		const shows = screen.getByRole("radiogroup", { name: "Dance show" });
		await expect.element(shows).toBeVisible();
		await expect.element(screen.getByRole("radio", { name: "None" })).toBeChecked();

		await userEvent.click(screen.getByRole("radio", { name: "None" }));
		await userEvent.keyboard("{ArrowRight}");
		await expect.element(screen.getByRole("radio", { name: "1 dance" })).toBeChecked();
		await expect.element(screen.getByRole("radio", { name: "1 dance" })).toHaveFocus();
		await expect.element(total).toHaveTextContent("¥38,000");

		await userEvent.keyboard("{ArrowRight}");
		await expect.element(total).toHaveTextContent("¥43,000");
		await expect.element(screen.getByText("11 × ¥3,000, plus 2 dances × ¥5,000")).toBeVisible();

		await expect.element(screen.getByRole("link", { name: "Ask about a date" })).toHaveAttribute("href", "/en/contact");
	});

	test("Japanese names", async () => {
		const screen = await render(<PartyPackage lang="ja" pkg={party} requestHref="/contact" />);
		await expect.element(screen.getByRole("textbox", { name: "人数" })).toHaveValue("10");
		await expect.element(screen.getByRole("radiogroup", { name: "ダンスショー" })).toBeVisible();
		await expect.element(screen.getByRole("button", { name: "1名増やす" })).toBeVisible();
		await expect.element(screen.getByRole("status", { name: "合計の目安" })).toHaveTextContent("¥30,000");
	});

	test("screenshots", async () => {
		await screenshots("party-package", (lang) => (
			<div className="shell">
				<PartyPackage lang={lang} pkg={party} requestHref="#" defaultGuests={24} />
			</div>
		));
	});
});
