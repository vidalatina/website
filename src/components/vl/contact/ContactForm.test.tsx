import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { toast } from "@/components/ui/toast";
import { ContactForm } from "./ContactForm";
import { submitUrl } from "./plugin";
import { normalize } from "./schemas";
import { snap } from "./test-fixtures";

afterEach(async () => {
	vi.unstubAllGlobals();
	toast.dismiss();
	await page.viewport(1280, 800);
});

/** Answers the form's POST as the forms plugin does, and records what it was sent. */
function stubPlugin(answer: { status: number; body: unknown }) {
	const sent: { url: string; body: { formId: string; data: Record<string, string> } }[] = [];
	vi.stubGlobal(
		"fetch",
		vi.fn(async (url: string, init: RequestInit) => {
			sent.push({ url, body: JSON.parse(String(init.body)) });
			return new Response(JSON.stringify(answer.body), { status: answer.status });
		}),
	);
	return sent;
}

test("asks for a name, an email and a message, checks a phone that is given, and focuses the first problem", async () => {
	const screen = await render(<ContactForm lang="en" />);
	await screen.getByRole("textbox", { name: /Phone/ }).fill("12");
	await screen.getByRole("button", { name: "Send" }).click();
	await expect.element(screen.getByText("Enter your name.")).toBeVisible();
	await expect.element(screen.getByText("Enter your email address.")).toBeVisible();
	await expect.element(screen.getByText(/Check the phone number/)).toBeVisible();
	await expect.element(screen.getByText("Write your message.")).toBeVisible();
	expect(screen.container.textContent).not.toContain("Check the email address");
	await expect.element(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
	await snap(screen.container, "contact-form-en-errors-desktop");
	await snap(screen.container, "contact-form-en-errors-phone", 390);
});

test("sends the message to the plugin's Japanese form, with full-width input made ASCII, then says so and clears", async () => {
	const sent = stubPlugin({ status: 200, body: { success: true, data: { success: true, message: "ok" } } });
	const screen = await render(<ContactForm lang="ja" />);
	await screen.getByRole("textbox", { name: "お名前" }).fill("山田 花子");
	await screen.getByRole("textbox", { name: "メールアドレス" }).fill("ｈａｎａｋｏ＠ｅｘａｍｐｌｅ．ｃｏｍ");
	await screen.getByRole("textbox", { name: /電話番号/ }).fill("０９０ー１２３４ー５６７８");
	await screen.getByRole("combobox", { name: "件名" }).selectOptions("hire");
	await screen.getByRole("textbox", { name: "メッセージ" }).fill("12月に発表会をしたいです。");
	await screen.getByRole("button", { name: "送信する" }).click();

	await expect.element(page.getByText("送信しました")).toBeVisible();
	expect(sent).toEqual([
		{
			url: submitUrl,
			body: {
				formId: "contact",
				data: {
					name: "山田 花子",
					email: "hanako@example.com",
					phone: "090-1234-5678",
					subject: "会場貸出について",
					message: "12月に発表会をしたいです。",
				},
			},
		},
	]);
	await expect.element(screen.getByRole("textbox", { name: "お名前" })).toHaveValue("");
	await snap(document.body, "contact-form-ja-sent-phone", 390);
});

test("keeps the answers and says the message was not sent when the plugin refuses it", async () => {
	stubPlugin({ status: 404, body: { success: false, error: { code: "NOT_FOUND", message: "Form not found" } } });
	const screen = await render(<ContactForm lang="en" />);
	await screen.getByRole("textbox", { name: "Name" }).fill("Hanako");
	await screen.getByRole("textbox", { name: "Email" }).fill("hanako@example.com");
	await screen.getByRole("textbox", { name: "Message" }).fill("Hello");
	await screen.getByRole("button", { name: "Send" }).click();
	await expect.element(page.getByText("Your message was not sent")).toBeVisible();
	await expect.element(screen.getByRole("textbox", { name: "Message" })).toHaveValue("Hello");
});

test("says trying again will not help when the plugin's copy of the form turns the message down", async () => {
	stubPlugin({ status: 200, body: { success: true, data: { success: false, errors: ["Subject has an invalid selection"] } } });
	const screen = await render(<ContactForm lang="en" />);
	await screen.getByRole("textbox", { name: "Name" }).fill("Hanako");
	await screen.getByRole("textbox", { name: "Email" }).fill("hanako@example.com");
	await screen.getByRole("textbox", { name: "Message" }).fill("Hello");
	await screen.getByRole("button", { name: "Send" }).click();
	await expect.element(page.getByText("This form could not take your message.", { exact: false })).toBeVisible();
	expect(document.body.textContent).not.toContain("Please try again in a moment");
});

test("shows one toast at a time: a send that works after one that failed takes the failure away", async () => {
	const answers = [
		{ status: 503, body: { success: false } },
		{ status: 200, body: { success: true, data: { success: true, message: "ok" } } },
	];
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => {
			const answer = answers.shift() ?? answers[0];
			return new Response(JSON.stringify(answer?.body), { status: answer?.status ?? 500 });
		}),
	);
	const screen = await render(<ContactForm lang="en" />);
	await screen.getByRole("textbox", { name: "Name" }).fill("Hanako");
	await screen.getByRole("textbox", { name: "Email" }).fill("hanako@example.com");
	await screen.getByRole("textbox", { name: "Message" }).fill("Hello");
	await screen.getByRole("button", { name: "Send" }).click();
	await expect.element(page.getByText("Your message was not sent")).toBeVisible();
	await screen.getByRole("button", { name: "Send" }).click();
	await expect.element(page.getByText("Message sent")).toBeVisible();
	await expect.element(page.getByText("Your message was not sent")).not.toBeInTheDocument();
});

test("keeps text typed while the message was on its way, and clears what was sent", async () => {
	let answer: (response: Response) => void = () => {};
	vi.stubGlobal(
		"fetch",
		vi.fn(() => new Promise<Response>((resolve) => (answer = resolve))),
	);
	const screen = await render(<ContactForm lang="en" />);
	await screen.getByRole("textbox", { name: "Name" }).fill("Hanako");
	await screen.getByRole("textbox", { name: "Email" }).fill("hanako@example.com");
	await screen.getByRole("textbox", { name: "Message" }).fill("Hello");
	await screen.getByRole("button", { name: "Send" }).click();
	await expect.element(screen.getByRole("button", { name: "Sending…" })).toBeVisible();
	await screen.getByRole("textbox", { name: "Message" }).fill("Hello, and one more thing");
	answer(new Response(JSON.stringify({ success: true, data: { success: true } }), { status: 200 }));
	await expect.element(page.getByText("Message sent")).toBeVisible();
	await expect.element(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
	await expect.element(screen.getByRole("textbox", { name: "Message" })).toHaveValue("Hello, and one more thing");
});

test("turns full-width digits, letters and dashes into ASCII", () => {
	expect(normalize(" ０９０ー１２３４－５６７８ ")).toBe("090-1234-5678");
	expect(normalize("ｙｏｕ＠ｍａｉｌ．ｃｏｍ")).toBe("you@mail.com");
});
