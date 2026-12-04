import { checkPattern } from "@ui-sdk/core/testing";
import { copy } from "@/data/copy";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { DayStrip } from "./DayStrip";
import { TODAY, novemberNights, venues, weekNights } from "./test-fixtures";
import { eventHref, Frame, shoot, widths } from "./test-utils";
import { WeekSchedule } from "./WeekSchedule";

describe("WeekSchedule", () => {
	for (const lang of ["en", "ja"] as const) {
		for (const w of widths) {
			test(`screenshot, ${lang}, ${w.name}`, async () => {
				await page.viewport(w.width, w.height);
				await render(
					<Frame>
						<WeekSchedule texts={copy.shared.nights} nights={weekNights} lang={lang} venues={venues} today={TODAY} eventHref={eventHref} />
					</Frame>,
				);
				await shoot(`week-${lang}-${w.name}`, w.width, w.height);
			});
		}
	}

	test("desktop: seven days, today marked, lowest price, event days link through", async () => {
		await page.viewport(1280, 900);
		const screen = await render(
			<WeekSchedule texts={copy.shared.nights} nights={weekNights} lang="en" venues={venues} today={TODAY} eventHref={eventHref} />,
		);
		const week = screen.getByRole("list", { name: "This week" });
		await expect.element(week).toBeVisible();
		const days = week.elements()[0]!.querySelectorAll(":scope > li");
		expect(days).toHaveLength(7);
		const today = week.elements()[0]!.querySelector('[aria-current="date"]')!;
		// The mockup's date badge: "11/25 (Wed)".
		expect(today.textContent).toContain("11/25");
		expect(today.textContent).toContain("Today");
		expect(today.textContent).toContain("from ¥2,000");
		await expect
			.element(screen.getByRole("link", { name: "Gabriel Palatchi, solo piano" }))
			.toHaveAttribute("href", "/en/events/gabriel-palatchi-solo-piano");
		expect(days[0]!.textContent).toContain("Closed");
		expect(days[6]!.textContent).toContain("Closed");
		// The phone strip is in the page but not shown at this width.
		await expect.element(screen.getByRole("tablist")).not.toBeInTheDocument();
	});

	test("desktop: a hotel night is labelled and says the studio is closed", async () => {
		await page.viewport(1280, 900);
		const screen = await render(
			<Frame>
				<WeekSchedule texts={copy.shared.nights} nights={novemberNights.slice(15, 22)} lang="en" venues={venues} today={TODAY} />
			</Frame>,
		);
		const week = screen.getByRole("list", { name: "This week" }).elements()[0]!;
		const friday = [...week.querySelectorAll(":scope > li")].find((li) => li.textContent?.includes("11/20"))!;
		expect(friday.textContent).toContain("Moxy Osaka Honmachi");
		expect(friday.textContent).toContain("Studio closed");
		await shoot("week-hotel-en-desktop", 1280, 900);
	});

	test("phone: the day strip starts on today and shows its detail", async () => {
		await page.viewport(390, 844);
		const screen = await render(
			<WeekSchedule texts={copy.shared.nights} nights={weekNights} lang="en" venues={venues} today={TODAY} eventHref={eventHref} />,
		);
		const selected = screen.getByRole("tab", { selected: true });
		await expect.element(selected).toHaveAccessibleName(/^Wed 25 November, Today, Zouk and bachata/);
		expect(screen.getByRole("tabpanel").element().textContent).toMatch(/Zouk and bachata/);
	});
});

describe("DayStrip", () => {
	test("arrow keys move the selection and the panel follows", async () => {
		await page.viewport(390, 844);
		const changes: string[] = [];
		const screen = await render(
			<DayStrip texts={copy.shared.nights}
				nights={weekNights}
				lang="en"
				venues={venues}
				today={TODAY}
				eventHref={eventHref}
				onValueChange={(d) => changes.push(d)}
			/>,
		);
		await userEvent.keyboard("{Tab}");
		await expect.element(screen.getByRole("tab", { selected: true })).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}");
		await userEvent.keyboard("{ArrowRight}");
		const fri = screen.getByRole("tab", { selected: true });
		await expect.element(fri).toHaveAccessibleName(/^Fri 27 November/);
		await expect.element(fri).toHaveFocus();
		await expect.element(screen.getByRole("link", { name: "See the event page" })).toBeVisible();
		await userEvent.keyboard("{ArrowLeft}");
		await expect.element(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/^Thu 26 November/);
		await userEvent.keyboard("{Home}");
		await expect.element(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/^Mon 23 November, Closed/);
		expect(changes).toEqual(["2026-11-26", "2026-11-27", "2026-11-26", "2026-11-23"]);
		const tabbable = screen.getByRole("tab").elements().filter((el) => el.tabIndex === 0);
		expect(tabbable).toHaveLength(1);
	});

	test("follows the tabs pattern", async () => {
		await page.viewport(390, 844);
		const screen = await render(<DayStrip texts={copy.shared.nights} nights={weekNights} lang="ja" venues={venues} today={TODAY} />);
		await checkPattern(screen.getByRole("tablist").elements()[0]!.parentElement!, "tabs");
		await expect.element(screen.getByRole("tablist", { name: "日付を選ぶ" })).toBeVisible();
		await expect.element(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/^11月25日\(水\)、今日/);
	});
});
