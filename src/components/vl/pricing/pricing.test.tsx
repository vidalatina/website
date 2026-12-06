import { afterEach, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { flyer } from "@/components/vl/events/fixtures";
import { copy } from "@/data/copy";
import type { Lang } from "@/data/types";
import {
	groupNote,
	groupRows,
	hireNotes,
	hireRates,
	packs,
	privateNote,
	privatePrices,
	privateReasons,
	privateStyles,
} from "./fixtures";
import { type GroupPriceGroup, GroupPrices } from "./GroupPrices";
import { HireRates } from "./HireRates";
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

	const withPoster: GroupPriceGroup = {
		id: "tue-poster",
		title: { ja: "火曜日", en: "Tuesday" },
		name: { ja: "バータイム＆ソーシャルダンス", en: "Bar Time and Social Dance" },
		venue: { ja: "Vida Latina スタジオ", en: "Vida Latina studio" },
		note: { ja: "レッスンなし、予約不要", en: "No class, no booking" },
		slots: [{ time: "19:00–23:00", label: { ja: "バータイム", en: "Bar time" } }],
		poster: flyer,
		tiers: [{ id: "tue-bar", label: { ja: "バータイム", en: "Bar and social dancing" }, amount: 1500 }],
	};

	test("a night with a flyer says its day, name, venue and note first, then the flyer, then its hours and prices", async () => {
		const screen = await render(<GroupPrices lang="en" rows={[withPoster, ...groupRows]} note={groupNote} />);
		const card = screen.getByRole("article").first().element();
		const order = [
			screen.getByRole("heading", { name: "Tuesday" }).element(),
			screen.getByText("Bar Time and Social Dance").element(),
			screen.getByText("Vida Latina studio").element(),
			screen.getByText("No class, no booking").element(),
			card.querySelector("img") as Element,
			screen.getByText("19:00–23:00").element(),
			screen.getByRole("table").first().element(),
		];
		for (const [i, el] of order.entries()) {
			expect(card.contains(el)).toBe(true);
			if (i > 0) expect(order[i - 1]?.compareDocumentPosition(el) ?? 0).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		}
		// The heading still opens a card without a flyer.
		const plainCard = screen.getByRole("article").nth(1).element();
		expect(plainCard.querySelector("img")).toBeNull();
		expect(plainCard.firstElementChild?.tagName).toBe("H3");
	});

	test("a line break typed into a night's note shows as a second line", async () => {
		await page.viewport(390, 844);
		const twoLines: GroupPriceGroup = {
			...(groupRows[1] as GroupPriceGroup),
			note: { ja: "19:00 ズーク、20:00 サルサ\n19:00 ズーク、20:00 バチャータ", en: "Zouk and salsa\nZouk and bachata" },
		};
		const oneLine: GroupPriceGroup = { ...twoLines, id: "one-line", note: { ja: "ズークとサルサ", en: "Zouk and salsa" } };
		const screen = await render(<GroupPrices lang="en" rows={[twoLines, oneLine]} note={groupNote} />);
		const [broken, single] = screen.getByText(/^Zouk and salsa/).elements() as HTMLElement[];
		expect(broken?.textContent).toBe("Zouk and salsa\nZouk and bachata");
		const lineHeight = Number.parseFloat(getComputedStyle(broken as HTMLElement).lineHeight);
		expect(Math.round((broken?.getBoundingClientRect().height ?? 0) / lineHeight)).toBe(2);
		expect(Math.round((single?.getBoundingClientRect().height ?? 0) / lineHeight)).toBe(1);
	});

	// Two Thursday nights that alternate by week at different hours (a shape scheduleRows can make, not a real night).
	const alternating: GroupPriceGroup = {
		...(groupRows[2] as GroupPriceGroup),
		id: "thu-alternating",
		times: undefined,
		edit: "regular_nights:thu-salsa",
		timetables: [
			{
				// Two nights at the same hours share a timetable; each line names its own night.
				lines: [
					{ ja: "サルサ（第1・第3週）", en: "Salsa (1st and 3rd weeks)", entry: "regular_nights:thu-salsa" },
					{ ja: "ズーク（第5週）", en: "Zouk (5th week)", entry: "regular_nights:thu-zouk" },
				],
				slots: [
					{ time: "19:30–20:30", label: { ja: "サルサまたはズーク", en: "Salsa or Zouk" } },
					{ time: "20:30–23:00", label: { ja: "パーティー", en: "Party" } },
				],
				edit: "regular_nights:thu-salsa",
			},
			{
				lines: [{ ja: "バチャータ（第2・第4週）", en: "Bachata (2nd and 4th weeks)", entry: "regular_nights:thu-bachata" }],
				slots: [
					{ time: "20:00–21:00", label: { ja: "バチャータ", en: "Bachata" } },
					{ time: "21:00–24:00", label: { ja: "パーティー", en: "Party" } },
				],
				edit: "regular_nights:thu-bachata",
			},
		],
	};

	test("nights at different hours show their weeks then their hours, each line and hour opening its own night in edit mode", async () => {
		await page.viewport(390, 844);
		const screen = await render(<GroupPrices lang="en" rows={[alternating]} note={groupNote} />);
		const salsa = screen.getByText("Salsa (1st and 3rd weeks)");
		const zouk = screen.getByText("Zouk (5th week)");
		const bachata = screen.getByText("Bachata (2nd and 4th weeks)");
		await expect.element(salsa).toBeVisible();
		await expect.element(bachata).toBeVisible();
		// Weeks, then hours, for each timetable in turn.
		const order = [salsa, zouk, screen.getByText("19:30–20:30"), bachata, screen.getByText("20:00–21:00")].map((l) => l.element());
		for (let i = 1; i < order.length; i++) {
			expect(order[i - 1]?.compareDocumentPosition(order[i] as Node) ?? 0).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		}
		const target = (text: string) => screen.getByText(text).element().closest("[data-vl-edit]")?.getAttribute("data-vl-edit");
		// Each line opens the night it names, even beside another night's line; the hours open their timetable's night.
		expect(target("Salsa (1st and 3rd weeks)")).toBe("regular_nights:thu-salsa:weeks");
		expect(target("Zouk (5th week)")).toBe("regular_nights:thu-zouk:weeks");
		expect(target("19:30–20:30")).toBe("regular_nights:thu-salsa:slots");
		expect(target("Bachata (2nd and 4th weeks)")).toBe("regular_nights:thu-bachata:weeks");
		expect(target("20:00–21:00")).toBe("regular_nights:thu-bachata:slots");
		// Nothing runs past the card at phone width.
		const card = salsa.element().closest("article") ?? salsa.element().parentElement?.parentElement;
		expect((card as HTMLElement).scrollWidth).toBeLessThanOrEqual((card as HTMLElement).clientWidth);
		await screen.unmount();
		// A night without a dashboard entry opens nothing, not another night's entry.
		const unnamed: GroupPriceGroup = {
			...alternating,
			timetables: alternating.timetables?.map((t, i) => (i === 1 ? { ...t, edit: undefined, lines: t.lines.map(({ entry: _, ...line }) => line) } : t)),
		};
		const second = await render(<GroupPrices lang="en" rows={[unnamed]} note={groupNote} />);
		expect(second.getByText("Bachata (2nd and 4th weeks)").element().closest("[data-vl-edit]")).toBeNull();
		expect(second.getByText("20:00–21:00").element().closest("[data-vl-edit]")).toBeNull();
		await second.unmount();
	});

	test("screenshots", async () => {
		await screenshots("group-prices-poster", (lang) => (
			<div className="shell">
				<GroupPrices lang={lang} rows={[withPoster, groupRows[1] as GroupPriceGroup]} note={groupNote} />
			</div>
		));
		await screenshots("group-prices-timetables", (lang) => (
			<div className="shell">
				<GroupPrices lang={lang} rows={[alternating, groupRows[1] as GroupPriceGroup]} note={groupNote} />
			</div>
		));
		await screenshots("group-prices", (lang) => (
			<div className="shell">
				<GroupPrices lang={lang} rows={groupRows} note={groupNote} />
			</div>
		));
	});
});

describe("PrivateLessons", () => {
	const props = {
		texts: copy.lessons.private,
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
		const screen = await render(<HireRates lang="en" rates={hireRates} notes={hireNotes} />);
		await expect.element(screen.getByText("Half day")).toBeVisible();
		await expect.element(screen.getByText("6 hours")).toBeVisible();
		await expect.element(screen.getByText("¥60,000")).toBeVisible();
		await expect.element(screen.getByText("¥90,000")).toBeVisible();
		await expect.element(screen.getByText(/one ¥500 drink/)).toBeVisible();
	});

	test("draws each note on its own line, as it was typed", async () => {
		const screen = await render(<HireRates lang="en" rates={hireRates} notes={hireNotes} />);
		const notes = screen.container.querySelectorAll("p");
		expect(notes).toHaveLength(2);
		expect(getComputedStyle(notes[1]).whiteSpace).toBe("pre-line");
		// The line break the studio typed is kept, and pre-line draws it.
		expect(notes[1].textContent).toContain("\n");
	});

	test("screenshots", async () => {
		await screenshots("hire-rates", (lang) => (
			<div className="shell">
				<HireRates lang={lang} rates={hireRates} notes={hireNotes} />
			</div>
		));
	});
});
