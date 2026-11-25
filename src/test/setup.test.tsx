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
			<div className="bg-wine rounded-xl p-6 font-display text-4xl">11.27 Fri</div>
		</div>,
	);

	const primary = screen.getByRole("button", { name: "Get tickets" });
	await expect.element(primary).toBeVisible();
	expect(getComputedStyle(document.body).colorScheme).toBe("dark");
	await page.screenshot({ path: "../../.screenshots/setup.png" });
});
