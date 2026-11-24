import { Button as SdkButton } from "@ui-sdk/react/button";
import { Button } from "@/components/ui/button";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

test("renders a component with the site tokens and responds to a click", async () => {
	const onClick = vi.fn();
	const screen = await render(
		<div style={{ display: "flex", gap: 16, alignItems: "center" }}>
			<SdkButton onClick={onClick} style={{ fontFamily: "var(--font-display)", fontSize: 32 }}>
				Tonight
			</SdkButton>
			<Button>Get tickets</Button>
			<Button variant="outline">Message us</Button>
		</div>,
	);

	const button = screen.getByRole("button", { name: "Tonight" });
	await button.click();
	expect(onClick).toHaveBeenCalledOnce();

	const primary = screen.getByRole("button", { name: "Get tickets" });
	await expect.element(primary).toBeVisible();
	expect(getComputedStyle(primary.element()).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");

	const bg = getComputedStyle(document.body).backgroundColor;
	expect(bg).not.toBe("rgba(0, 0, 0, 0)");

	await page.screenshot({ path: "../../.screenshots/setup.png" });
});
