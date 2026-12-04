import { beforeEach, describe, expect, test } from "vitest";
import { copy } from "@/data/copy";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import { nightOn, venues } from "./test-fixtures";
import { Frame, shoot, widths } from "./test-utils";
import { TonightCard } from "./TonightCard";

const actions = (lang: Lang) =>
	lang === "ja"
		? {
				primaryAction: { label: "Instagramでメッセージ", href: "https://ig.me/m/vidalatinajapan" },
				secondaryAction: { label: "今週のスケジュール", href: "/schedule" },
			}
		: {
				primaryAction: { label: "Message us on Instagram", href: "https://ig.me/m/vidalatinajapan" },
				secondaryAction: { label: "See this week", href: "/en/schedule" },
			};

beforeEach(async () => {
	await page.viewport(1280, 900);
});

describe("TonightCard", () => {
	for (const lang of ["en", "ja"] as const) {
		for (const w of widths) {
			test(`open night, ${lang}, ${w.name}`, async () => {
				await page.viewport(w.width, w.height);
				await render(
					<Frame>
						<TonightCard texts={copy.shared.nights} night={nightOn("2026-11-25")} lang={lang} venues={venues} isToday {...actions(lang)} />
					</Frame>,
				);
				await shoot(`tonight-open-${lang}-${w.name}`, w.width, w.height);
			});
		}
	}

	test("an open night answers what, when, how much and whether to book", async () => {
		const screen = await render(
			<TonightCard texts={copy.shared.nights} night={nightOn("2026-11-25")} lang="en" venues={venues} isToday {...actions("en")} />,
		);
		await expect.element(screen.getByText("Tonight", { exact: true })).toBeVisible();
		await expect.element(screen.getByRole("heading", { level: 2, name: "Zouk and bachata" })).toBeVisible();
		await expect.element(screen.getByText("19:00", { exact: true })).toBeVisible();
		await expect.element(screen.getByText("21:00–23:00", { exact: true })).toBeVisible();
		await expect.element(screen.getByText("¥3,500")).toBeVisible();
		await expect.element(screen.getByText("¥2,000")).toBeVisible();
		await expect.element(screen.getByText("No booking needed, just come.")).toBeVisible();
		await expect
			.element(screen.getByRole("link", { name: "Message us on Instagram" }))
			.toHaveAttribute("href", "https://ig.me/m/vidalatinajapan");
		expect(document.body.textContent).not.toContain("studio is closed");
	});

	test("is labelled as the next night when it is not today", async () => {
		const screen = await render(
			<TonightCard texts={copy.shared.nights} night={nightOn("2026-11-26")} lang="en" venues={venues} isToday={false} />,
		);
		await expect.element(screen.getByText("Next night", { exact: true })).toBeVisible();
		expect(screen.container.textContent).not.toContain("Tonight");
	});

	test("a closed night says so and features the next open night", async () => {
		const screen = await render(
			<TonightCard texts={copy.shared.nights}
				night={nightOn("2026-11-23")}
				nextOpen={nightOn("2026-11-24")}
				lang="en"
				venues={venues}
				isToday
				{...actions("en")}
			/>,
		);
		await expect.element(screen.getByRole("heading", { level: 2, name: "Closed tonight" })).toBeVisible();
		await expect.element(screen.getByText("Next open night")).toBeVisible();
		await expect.element(screen.getByRole("heading", { level: 3, name: "Bar time" })).toBeVisible();
		await expect.element(screen.getByText("¥1,500")).toBeVisible();
		await expect.element(screen.getByRole("link", { name: "See this week" })).toBeVisible();
	});

	test("a private night says so in Japanese", async () => {
		const screen = await render(
			<TonightCard texts={copy.shared.nights} night={nightOn("2026-11-14")} nextOpen={nightOn("2026-11-17")} lang="ja" venues={venues} isToday />,
		);
		await expect.element(screen.getByRole("heading", { level: 2, name: "今夜は貸切です" })).toBeVisible();
		await expect.element(screen.getByText("今夜", { exact: true })).toBeVisible();
		await expect.element(screen.getByText("次の営業日")).toBeVisible();
	});

	test("a hotel night says the studio is closed", async () => {
		const screen = await render(
			<TonightCard texts={copy.shared.nights} night={nightOn("2026-11-20")} lang="en" venues={venues} isToday />,
		);
		await expect
			.element(screen.getByText("Tonight is at Moxy Osaka Honmachi. The Awaza studio is closed."))
			.toBeVisible();
		await expect.element(screen.getByText("Booking recommended.")).toBeVisible();
	});

	for (const w of widths) {
		test(`closed and hotel screenshots, ${w.name}`, async () => {
			await page.viewport(w.width, w.height);
			const { unmount } = await render(
				<Frame>
					<TonightCard texts={copy.shared.nights}
						night={nightOn("2026-11-23")}
						nextOpen={nightOn("2026-11-24")}
						lang="ja"
						venues={venues}
						isToday
						{...actions("ja")}
					/>
				</Frame>,
			);
			await shoot(`tonight-closed-ja-${w.name}`, w.width, w.height);
			await unmount();
			await render(
				<Frame>
					<TonightCard texts={copy.shared.nights} night={nightOn("2026-11-20")} lang="en" venues={venues} isToday {...actions("en")} />
				</Frame>,
			);
			await shoot(`tonight-hotel-en-${w.name}`, w.width, w.height);
		});
	}
});
