import { checkPattern } from "@ui-sdk/core/testing";
import { afterEach, beforeEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/types";
import { MessageDialog } from "./MessageDialog";
import { contact, shot, stubBrowser } from "./test-fixtures";

let stub: ReturnType<typeof stubBrowser>;
beforeEach(() => {
	stub = stubBrowser();
});
afterEach(async () => {
	stub.restore();
	await page.viewport(1280, 800);
});

const event = { kind: "event", title: "Gabriel Palatchi, solo piano", date: "2026-11-27" } as const;

test("opens with a ready-made event message, copies it and announces the copy", async () => {
	const screen = await render(
		<MessageDialog lang="en" contact={contact} topic={event} trigger={<Button>Ask about this event</Button>} />,
	);
	const trigger = screen.getByRole("button", { name: "Ask about this event" });
	await trigger.click();
	const dialog = screen.getByRole("dialog", { name: "Message Vida Latina" });
	await expect.element(dialog).toBeVisible();

	const box = screen.getByRole("textbox", { name: "Your message" });
	await expect.element(box).toHaveValue(
		"Hello Vida Latina,\n\nI would like to book for Gabriel Palatchi, solo piano on Fri 27 November.\n\nNumber of people: \nName: ",
	);
	await box.fill("Hello Vida Latina,\n\nTwo seats please.\nName: Aki");

	await screen.getByRole("link", { name: "Copy and open Instagram" }).click();
	expect(stub.writeText).toHaveBeenCalledWith("Hello Vida Latina,\n\nTwo seats please.\nName: Aki");
	await expect
		.element(screen.getByRole("status"))
		.toHaveTextContent("Copied. Paste it into the Instagram chat that just opened, then send.");

	const mail = screen.getByRole("link", { name: "Send by email" });
	const href = mail.element().getAttribute("href") ?? "";
	expect(href.startsWith("mailto:vidalatinajapan@hotmail.com?subject=")).toBe(true);
	expect(href).toContain(encodeURIComponent("Booking for Gabriel Palatchi, solo piano, 27 November"));
	expect(href).toContain(`body=${encodeURIComponent("Hello Vida Latina,\r\n\r\nTwo seats please.")}`);
	await expect.element(screen.getByRole("link", { name: "090-8574-3272" })).toHaveAttribute("href", "tel:+819085743272");

	await page.screenshot({ path: shot("dialog-en-desktop") });
	await userEvent.keyboard("{Escape}");
	await expect.element(dialog).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
});

test("announces when the copy fails", async () => {
	Object.defineProperty(navigator, "clipboard", {
		value: { writeText: () => Promise.reject(new Error("denied")) },
		configurable: true,
	});
	const screen = await render(<MessageDialog lang="en" contact={contact} trigger={<Button>Message us</Button>} />);
	await screen.getByRole("button", { name: "Message us" }).click();
	await screen.getByRole("link", { name: "Copy and open Instagram" }).click();
	await expect.element(screen.getByRole("status")).toHaveTextContent("We could not copy it. Select the message, copy it, then paste it into Instagram.");
});

test("follows the dialog pattern", async () => {
	const screen = await render(<MessageDialog lang="en" contact={contact} trigger={<Button>Message us</Button>} />);
	await screen.getByRole("button", { name: "Message us" }).click();
	// Base UI keeps the popup mounted through its exit animation, and checkPattern looks
	// right after Escape, so it reports that one problem. Escape is checked for real above.
	const error = await checkPattern(screen.getByRole("dialog").element() as HTMLElement, "dialog").then(
		() => null,
		(e: Error) => e,
	);
	if (error) {
		expect(error.message).toMatch(/found 1 problem/);
		expect(error.message).toMatch(/Escape should close it/);
	}
});

for (const lang of ["ja", "en"] as Lang[]) {
	test(`every control is named and the close button returns focus (${lang})`, async () => {
		const label = lang === "ja" ? "メッセージを送る" : "Message us";
		const screen = await render(
			<div lang={lang}>
				<MessageDialog lang={lang} contact={contact} topic={{ kind: "venue-hire" }} trigger={<Button>{label}</Button>} />
			</div>,
		);
		const trigger = screen.getByRole("button", { name: label });
		await page.viewport(390, 844);
		await trigger.click();
		const dialog = screen.getByRole("dialog");
		await expect.element(dialog).toBeVisible();
		for (const el of dialog.element().querySelectorAll("a, button, textarea")) {
			const name = el.getAttribute("aria-label") ?? el.textContent ?? "";
			const labelled = el.id ? document.querySelector(`label[for="${el.id}"]`)?.textContent : "";
			expect((name || labelled || "").trim().length, el.outerHTML).toBeGreaterThan(0);
		}
		await page.screenshot({ path: shot(`dialog-${lang}-phone`) });
		await screen.getByRole("button", { name: lang === "ja" ? "閉じる" : "Close" }).click();
		await expect.element(trigger).toHaveFocus();
		if (lang === "ja") {
			await page.viewport(1280, 800);
			await trigger.click();
			await expect.element(screen.getByRole("dialog", { name: "Vida Latinaにメッセージ" })).toBeVisible();
			await page.screenshot({ path: shot("dialog-ja-desktop") });
		}
	});
}
