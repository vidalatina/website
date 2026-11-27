import { afterEach, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import {
	doorTiers,
	groupNote,
	groupRows,
	hireNote,
	hireRates,
	packs,
	privateNote,
	privatePrices,
	privateReasons,
	privateStyles,
	wOsakaTiers,
} from "./fixtures";
import { GroupPrices } from "./GroupPrices";
import { HireRates } from "./HireRates";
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
