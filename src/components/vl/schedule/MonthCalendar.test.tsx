import { describe, expect, test } from "vitest";
import { copy } from "@/data/copy";
import { page, userEvent } from "vitest/browser";
import { renderToString } from "react-dom/server";
import { render } from "vitest-browser-react";
import type { Night } from "@/data/types";
import { MonthCalendar } from "./MonthCalendar";
import { ScheduleExplorer } from "./ScheduleExplorer";
import { TODAY, novemberNights, venues, weekNights } from "./test-fixtures";
import { eventHref, Frame, shoot, widths } from "./test-utils";

describe("MonthCalendar", () => {
	for (const lang of ["en", "ja"] as const) {
		for (const w of widths) {
			test(`screenshot, ${lang}, ${w.name}`, async () => {
				await page.viewport(w.width, w.height);
				await render(
					<Frame>
						<MonthCalendar texts={copy.shared.nights}
							nights={novemberNights}
							year={2026}
							month={11}
							lang={lang}
							venues={venues}
							today={TODAY}
							eventHref={eventHref}
						/>
					</Frame>,
				);
				await shoot(`month-${lang}-${w.name}`, w.width, w.height);
			});
		}
	}

	test("two-digit day numbers stay on one line inside the card", async () => {
		// The card sets overflow-wrap: anywhere for editors' words; a day number must not break under it.
		await page.viewport(1280, 900);
		const screen = await render(
			<Frame>
				<MonthCalendar texts={copy.shared.nights} nights={novemberNights} year={2026} month={11} lang="ja" venues={venues} today={TODAY} />
			</Frame>,
		);
		await expect.element(screen.getByRole("gridcell", { name: /30/ })).toBeVisible();
		const sizes = new Set<string>();
		for (const cell of document.querySelectorAll('[role="gridcell"]')) {
			const box = [...cell.querySelectorAll("span")].findLast((el) => /^\d+$/.test(el.textContent ?? ""));
			expect(box, cell.getAttribute("aria-label") ?? "").toBeTruthy();
			const range = document.createRange();
			range.selectNodeContents(box!);
			const lines = [...range.getClientRects()];
			expect(new Set(lines.map((r) => Math.round(r.top))).size, `day ${box!.textContent} on one line`).toBe(1);
			// The digits fit their circle (the gold mark of today), and every circle is the same size.
			const { width, height } = box!.getBoundingClientRect();
			expect(lines[0]!.width, `day ${box!.textContent} fits`).toBeLessThanOrEqual(width);
			sizes.add(`${width}x${height}`);
		}
		expect([...sizes]).toHaveLength(1);
	});

	test("today is marked and selected, and its detail shows", async () => {
		const screen = await render(
			<MonthCalendar texts={copy.shared.nights} nights={novemberNights} year={2026} month={11} lang="en" venues={venues} today={TODAY} />,
		);
		const today = screen.getByRole("gridcell", { name: /25 November 2026/ });
		await expect.element(today).toHaveAttribute("aria-current", "date");
		await expect.element(today).toHaveAttribute("aria-selected", "true");
		await expect.element(screen.getByRole("heading", { name: "Zouk and bachata" })).toBeVisible();
	});

	test("arrow keys move and Enter selects, with the night in the payload", async () => {
		const calls: [string, Night | undefined][] = [];
		const screen = await render(
			<MonthCalendar texts={copy.shared.nights}
				nights={novemberNights}
				year={2026}
				month={11}
				lang="en"
				venues={venues}
				today={TODAY}
				eventHref={eventHref}
				onSelect={(date, night) => calls.push([date, night])}
			/>,
		);
		await userEvent.keyboard("{Tab}");
		await expect.element(screen.getByRole("gridcell", { name: /25 November 2026/ })).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}{ArrowRight}");
		await expect.element(screen.getByRole("gridcell", { name: /27 November 2026/ })).toHaveFocus();
		expect(calls).toHaveLength(0);
		await userEvent.keyboard("{Enter}");
		expect(calls).toHaveLength(1);
		expect(calls[0]![0]).toBe("2026-11-27");
		expect(calls[0]![1]?.eventSlug).toBe("gabriel-palatchi-solo-piano");
		await expect
			.element(screen.getByRole("link", { name: "See the event page" }))
			.toHaveAttribute("href", "/en/events/gabriel-palatchi-solo-piano");

		await userEvent.keyboard("{ArrowUp}");
		await userEvent.keyboard(" ");
		expect(calls.at(-1)![0]).toBe("2026-11-20");
		await expect
			.element(screen.getByText("This night is at Moxy Osaka Honmachi. The Awaza studio is closed."))
			.toBeVisible();
	});

	test("closed and private days read as such, and clicks select", async () => {
		const screen = await render(
			<MonthCalendar texts={copy.shared.nights} nights={novemberNights} year={2026} month={11} lang="ja" venues={venues} today={TODAY} />,
		);
		await screen.getByRole("gridcell", { name: /11月14日/ }).click();
		await expect.element(screen.getByRole("heading", { name: "この日は貸切です" })).toBeVisible();
		await screen.getByRole("gridcell", { name: /11月29日/ }).click();
		await expect.element(screen.getByRole("heading", { name: "この日はお休みです" })).toBeVisible();
	});

	test("keys stop at the edges of the month", async () => {
		const screen = await render(
			<MonthCalendar texts={copy.shared.nights} nights={novemberNights} year={2026} month={11} lang="en" venues={venues} today={TODAY} />,
		);
		await userEvent.keyboard("{Tab}{PageDown}");
		await expect.element(screen.getByRole("grid", { name: /November 2026/ })).toBeVisible();
	});
});

describe("ScheduleExplorer", () => {
	for (const lang of ["en", "ja"] as const) {
		for (const w of widths) {
			test(`screenshot, ${lang}, ${w.name}`, async () => {
				await page.viewport(w.width, w.height);
				await render(
					<Frame>
						<ScheduleExplorer texts={copy.shared.nights}
							monthNights={novemberNights}
							weekNights={weekNights}
							year={2026}
							month={11}
							lang={lang}
							venues={venues}
							today={TODAY}
							eventHref={eventHref}
							defaultView={lang === "en" ? "week" : "month"}
						/>
					</Frame>,
				);
				await shoot(`explorer-${lang}-${w.name}`, w.width, w.height);
			});
		}
	}

	test("switches between the week and the month", async () => {
		await page.viewport(1280, 900);
		const screen = await render(
			<ScheduleExplorer texts={copy.shared.nights}
				monthNights={novemberNights}
				weekNights={weekNights}
				year={2026}
				month={11}
				lang="en"
				venues={venues}
				today={TODAY}
			/>,
		);
		await expect.element(screen.getByRole("tab", { name: "Week" })).toHaveAttribute("aria-selected", "true");
		await expect.element(screen.getByRole("list", { name: "This week" })).toBeVisible();
		await screen.getByRole("tab", { name: "Month" }).click();
		await expect.element(screen.getByRole("grid", { name: /November 2026/ })).toBeVisible();
		await expect.element(screen.getByRole("list", { name: "This week" })).not.toBeInTheDocument();
	});
	const explorer = (
		<ScheduleExplorer texts={copy.shared.nights}
			monthNights={novemberNights}
			weekNights={weekNights}
			year={2026}
			month={11}
			lang="en"
			venues={venues}
			today={TODAY}
		/>
	);
	const cream = () => {
		const probe = document.body.appendChild(document.createElement("div"));
		probe.className = "bg-cream";
		const colour = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return colour;
	};

	test("before the script runs, the chosen tab wears the cream pill itself", async () => {
		const host = document.body.appendChild(document.createElement("div"));
		host.innerHTML = renderToString(explorer);
		const indicator = host.querySelector<HTMLElement>("[data-slot=tabs-indicator]");
		const week = host.querySelector<HTMLElement>("[role=tab][data-selected]");
		expect(indicator && getComputedStyle(indicator).display).toBe("none");
		expect(week?.textContent).toBe("Week");
		expect(week && getComputedStyle(week).backgroundColor).toBe(cream());
		host.remove();
	});

	test("once measured, the pill sits under the chosen tab and follows it", async () => {
		const screen = await render(explorer);
		const indicator = screen.container.querySelector<HTMLElement>("[data-slot=tabs-indicator]");
		await expect.element(indicator).toHaveAttribute("data-visible");
		const under = (name: string) => () => {
			const tab = screen.getByRole("tab", { name }).element() as HTMLElement;
			// Where the pill is drawn: it slides by `translate`, which `offsetLeft` does not count.
			const box = indicator?.getBoundingClientRect();
			return [Math.round(box?.left ?? 0), Math.round(box?.width ?? 0), getComputedStyle(tab).backgroundColor].join(" ");
		};
		const tabBox = (name: string) => {
			const box = (screen.getByRole("tab", { name }).element() as HTMLElement).getBoundingClientRect();
			return [Math.round(box.left), Math.round(box.width), "rgba(0, 0, 0, 0)"].join(" ");
		};
		await expect.poll(under("Week")).toBe(tabBox("Week"));
		expect(getComputedStyle(indicator as HTMLElement).backgroundColor).toBe(cream());
		await screen.getByRole("tab", { name: "Month" }).click();
		await expect.poll(under("Month")).toBe(tabBox("Month"));
	});
});
