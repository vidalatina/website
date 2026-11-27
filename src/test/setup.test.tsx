import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Button } from "@/components/ui/button";

test("renders shadcn components with the Vida Latina theme", async () => {
	const screen = await render(
		<div className="flex flex-col gap-6">
			<h1 className="font-display text-7xl">Tonight at Vida Latina</h1>
			<p className="text-muted-foreground max-w-prose">
				Zouk at 19:00, bachata at 20:00, then the floor is yours until 23:00.
				今夜はズークとバチャータのレッスン、そのあとはパーティーです。
			</p>
			<div className="flex gap-3">
				<Button>Get tickets</Button>
				<Button variant="secondary">Message us</Button>
				<Button variant="outline">See the schedule</Button>
			</div>
			<div className="flex gap-3">
				{["salsa", "bachata", "zouk", "kizomba", "social"].map((s) => (
					<span key={s} className="flex items-center gap-2 text-sm">
						<span className="size-2.5 rounded-full" style={{ background: `var(--style-${s})` }} />
						{s}
					</span>
				))}
			</div>
			<div data-testid="panel" className="bg-wine rounded-xl p-6 font-display text-4xl">11.27 Fri</div>
		</div>,
	);

	const primary = screen.getByRole("button", { name: "Get tickets" });
	await expect.element(primary).toBeVisible();
	// Light by default, as in Lenny's mockup: cream page, dark ink.
	expect(getComputedStyle(document.documentElement).colorScheme).toBe("light");
	expect(getComputedStyle(document.body).backgroundColor).toBe("rgb(253, 247, 236)");
	expect(getComputedStyle(document.body).color).toBe("rgb(51, 32, 29)");
	// A burgundy panel turns its text light without being told.
	const panel = screen.getByTestId("panel").element() as HTMLElement;
	expect(getComputedStyle(panel).backgroundColor).toBe("rgb(102, 0, 51)");
	expect(getComputedStyle(panel).color).toBe("rgb(253, 243, 227)");
	await page.screenshot({ path: "../../.screenshots/setup.png" });
});
