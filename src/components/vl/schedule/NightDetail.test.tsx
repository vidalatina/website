import { describe, expect, test } from "vitest";
import { copy } from "@/data/copy";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { NightDetail } from "./NightDetail";
import { StyleLegend } from "./StyleLegend";
import { nightOn, venues } from "./test-fixtures";
import { eventHref, Frame, shoot, widths } from "./test-utils";

describe("NightDetail", () => {
	test("lists times, every price, the venue with a map link and the booking rule", async () => {
		const screen = await render(<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-25")} lang="en" venues={venues} />);
		await expect.element(screen.getByRole("heading", { name: "Zouk and bachata" })).toBeVisible();
		expect(screen.getByRole("region", { name: "Times" }).getByRole("listitem").elements()).toHaveLength(3);
		await expect.element(screen.getByText("Two classes and party")).toBeVisible();
		await expect.element(screen.getByText("¥3,000")).toBeVisible();
		await expect.element(screen.getByText("Party only")).toBeVisible();
		await expect.element(screen.getByText(/4-3-16 Itachibori/)).toBeVisible();
		await expect
			.element(screen.getByRole("link", { name: "Open in Maps" }))
			.toHaveAttribute("href", venues[0]!.mapUrl);
		await expect.element(screen.getByText("No booking needed, just come.")).toBeVisible();
	});

	test("an event night links to its event page", async () => {
		const screen = await render(
			<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-27")} lang="en" venues={venues} eventHref={eventHref} />,
		);
		await expect
			.element(screen.getByRole("link", { name: "See the event page" }))
			.toHaveAttribute("href", "/en/events/gabriel-palatchi-solo-piano");
		await expect.element(screen.getByText("Booking recommended.")).toBeVisible();
	});

	test("a hotel night says the studio is closed, in Japanese", async () => {
		const screen = await render(<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-20")} lang="ja" venues={venues} />);
		await expect
			.element(screen.getByText("この日はモクシー大阪本町で開催します。阿波座のスタジオはお休みです。"))
			.toBeVisible();
		await expect.element(screen.getByRole("link", { name: "地図で見る" })).toBeVisible();
	});

	test("closed and private days say so and show no prices", async () => {
		const closed = await render(<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-29")} lang="en" venues={venues} />);
		await expect.element(closed.getByRole("heading", { name: "Closed on this day" })).toBeVisible();
		expect(closed.container.textContent).not.toContain("¥");
		await closed.unmount();
		const priv = await render(<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-14")} lang="ja" venues={venues} />);
		await expect.element(priv.getByRole("heading", { name: "この日は貸切です" })).toBeVisible();
	});

	for (const w of widths) {
		test(`screenshots, ${w.name}`, async () => {
			await page.viewport(w.width, w.height);
			await render(
				<Frame>
					<div className="grid gap-10 lg:grid-cols-2">
						<div className="bg-card rounded-3xl p-6 sm:p-8">
							<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-25")} lang="ja" venues={venues} eventHref={eventHref} />
						</div>
						<div className="bg-card rounded-3xl p-6 sm:p-8">
							<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-27")} lang="en" venues={venues} eventHref={eventHref} />
						</div>
						<div className="bg-card rounded-3xl p-6 sm:p-8">
							<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-06")} lang="en" venues={venues} />
						</div>
						<div className="bg-card flex flex-col gap-8 rounded-3xl p-6 sm:p-8">
							<NightDetail texts={copy.shared.nights} night={nightOn("2026-11-14")} lang="en" venues={venues} />
							<StyleLegend lang="en" styles={["salsa", "bachata", "zouk", "kizomba", "social", "show"]} />
							<StyleLegend lang="ja" styles={["salsa", "bachata", "zouk", "kizomba", "social", "show"]} />
						</div>
					</div>
				</Frame>,
			);
			await shoot(`night-detail-${w.name}`, w.width, w.height);
		});
	}
});

describe("StyleLegend", () => {
	test("names each style in both languages", async () => {
		const en = await render(<StyleLegend lang="en" styles={["salsa", "zouk", "social"]} />);
		const list = en.getByRole("list", { name: "Dance styles" });
		expect(list.element().textContent).toMatch(/^SalsaZoukSocial dancing$/);
		await en.unmount();
		const ja = await render(<StyleLegend lang="ja" styles={["bachata", "kizomba"]} />);
		expect(ja.getByRole("list", { name: "ダンススタイル" }).element().textContent).toMatch(/^バチャータキゾンバ$/);
	});
});
