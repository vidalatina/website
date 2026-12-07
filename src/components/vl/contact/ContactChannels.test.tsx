import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import { copy } from "@/data/copy";
import { ContactChannels } from "./ContactChannels";
import { contact, shot } from "./test-fixtures";

/** The notes as a page reads them from the Access page's entry. */
const notes = (lang: Lang) => ({
	instagramNote: { text: copy.access.channels.instagramNote[lang] },
	phoneNote: { text: copy.access.channels.phoneNote[lang] },
	emailNote: { text: copy.access.channels.emailNote[lang] },
});

afterEach(async () => {
	await page.viewport(1280, 800);
});

for (const lang of ["en", "ja"] as Lang[]) {
	test(`names each channel and links it (${lang})`, async () => {
		const screen = await render(
			<div lang={lang} className="flex max-w-5xl flex-col gap-12">
				<ContactChannels lang={lang} contact={contact} notes={notes(lang)} />
				<ContactChannels lang={lang} contact={contact} compact />
			</div>,
		);
		const ig = screen.getByRole("link", { name: lang === "en" ? /Message us on Instagram/ : /Instagramでメッセージ/ }).first();
		await expect.element(ig).toHaveAttribute("href", contact.social.dmUrl);
		await expect.element(ig).toHaveAttribute("target", "_blank");
		await expect
			.element(screen.getByRole("link", { name: lang === "en" ? /Call us/ : /電話する/ }).first())
			.toHaveAttribute("href", "tel:+819085743272");
		await expect
			.element(screen.getByRole("link", { name: lang === "en" ? /Email us/ : /メールを送る/ }).first())
			.toHaveAttribute("href", "mailto:vidalatinajapan@hotmail.com");
		await expect
			.element(screen.getByText(lang === "en" ? "If we miss your call, we call you back." : "出られなかったときは、こちらから折り返します。"))
			.toBeVisible();
		for (const link of screen.getByRole("link").elements()) {
			// The compact row is icons only, so its links are named by aria-label.
			const name = link.getAttribute("aria-label") ?? link.textContent ?? "";
			expect(name.trim().length).toBeGreaterThan(0);
		}
		await page.screenshot({ path: shot(`channels-${lang}-desktop`) });
		await page.viewport(390, 844);
		await page.screenshot({ path: shot(`channels-${lang}-phone`) });
	});
}
