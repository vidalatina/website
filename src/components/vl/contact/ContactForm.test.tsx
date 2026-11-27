import { afterEach, beforeEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { ContactForm } from "./ContactForm";
import { contact, snap, stubBrowser } from "./test-fixtures";

let stub: ReturnType<typeof stubBrowser>;
beforeEach(() => {
	stub = stubBrowser();
});
afterEach(async () => {
	stub.restore();
	await page.viewport(1280, 800);
});

test("asks for a name and a message, checks an email that is given, and focuses the first problem", async () => {
	const screen = await render(<ContactForm lang="en" contact={contact} />);
	await screen.getByRole("textbox", { name: /Email/ }).fill("not-an-email");
	await screen.getByRole("button", { name: "Send" }).click();
	await expect.element(screen.getByText("Enter your name.")).toBeVisible();
	await expect.element(screen.getByText("Write your message.")).toBeVisible();
	await expect.element(screen.getByText(/Check the email address/)).toBeVisible();
	await expect.element(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
	await snap(screen.container, "contact-form-en-errors-desktop");
	await snap(screen.container, "contact-form-en-errors-phone", 390);
});

test("turns the answers into a message to send by Instagram or email", async () => {
	const screen = await render(<ContactForm lang="ja" contact={contact} />);
	await screen.getByRole("textbox", { name: "お名前" }).fill("山田 花子");
	await screen.getByRole("textbox", { name: /電話番号/ }).fill("090-1234-5678");
	await screen.getByRole("combobox", { name: "件名" }).selectOptions("hire");
	await screen.getByRole("textbox", { name: "メッセージ" }).fill("12月に発表会をしたいです。");
	await screen.getByRole("button", { name: "送信する" }).click();

	const body = screen.container.querySelector("pre")?.textContent ?? "";
	expect(body).toContain("会場貸出について");
	expect(body).toContain("12月に発表会をしたいです。");
	expect(body).toContain("電話番号：090-1234-5678");
	expect(body).toContain("山田 花子");
	await expect.element(screen.getByText("お問い合わせ（会場貸出について）")).toBeVisible();
	await expect.element(screen.getByRole("link", { name: /Instagramを開く/ })).toHaveAttribute("href", contact.dmUrl);
	const mail = screen.getByRole("link", { name: "メールアプリで送る" }).element().getAttribute("href") ?? "";
	expect(mail).toMatch(/^mailto:vidalatinajapan@hotmail\.com\?subject=/);

	await screen.getByRole("button", { name: "入力内容を修正する" }).click();
	await expect.element(screen.getByRole("textbox", { name: "メッセージ" })).toHaveValue("12月に発表会をしたいです。");
	await expect.element(screen.getByRole("button", { name: "送信する" })).toHaveFocus();
});
