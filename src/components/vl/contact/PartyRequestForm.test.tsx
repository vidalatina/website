import { afterEach, beforeEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import { PartyRequestForm } from "./PartyRequestForm";
import { strings } from "./strings";
import { contact, snap, stubBrowser } from "./test-fixtures";

let stub: ReturnType<typeof stubBrowser>;
beforeEach(() => {
	stub = stubBrowser();
});
afterEach(async () => {
	stub.restore();
	await page.viewport(1280, 800);
});

const today = "2026-11-25";

test("submitting empty shows specific errors and focuses the date", async () => {
	const screen = await render(<PartyRequestForm lang="en" contact={contact} today={today} />);
	await screen.getByRole("button", { name: "Write my message" }).click();
	for (const text of [
		"Choose a date.",
		"Enter a number of guests from 10 to 80.",
		"Choose a dance style.",
		"Choose the music.",
		"Enter your name.",
		"Choose how we should reply.",
	]) {
		await expect.element(screen.getByText(text)).toBeVisible();
	}
	await expect.element(screen.getByLabelText("Date")).toHaveFocus();
	await snap(screen.container, "party-en-errors-desktop");
});

test("rejects fewer than 10 guests and a bad phone number", async () => {
	const screen = await render(
		<PartyRequestForm
			lang="ja"
			contact={contact}
			today={today}
			defaultValues={{ date: "2026-12-05", guests: "6", style: "salsa", music: "dj", name: "Aki", replyBy: "phone", replyTo: "12" }}
		/>,
	);
	await screen.getByRole("button", { name: "メッセージを作成" }).click();
	await expect.element(screen.getByText("人数を10〜80名の数字で入力してください。")).toBeVisible();
	await expect.element(screen.getByText("電話番号を入力してください（例：090-1234-5678）。")).toBeVisible();
	await expect.element(screen.getByRole("spinbutton", { name: "人数" })).toHaveFocus();
});

test("a valid request produces the Japanese message and a mailto link", async () => {
	const screen = await render(<PartyRequestForm lang="ja" contact={contact} today={today} />);
	await screen.getByLabelText("希望日").fill("2026-12-05");
	await screen.getByRole("spinbutton", { name: "人数" }).fill("12");
	await screen.getByRole("radio", { name: "バチャータ" }).click();
	await screen.getByRole("radio", { name: "ご自分のプレイリスト" }).click();
	await screen.getByRole("radio", { name: "1曲" }).click();
	await screen.getByRole("textbox", { name: "お名前" }).fill("山田あき");
	await screen.getByRole("radio", { name: "メール" }).click();
	await screen.getByRole("textbox", { name: "メールアドレス" }).fill("aki@example.com");
	await screen.getByRole("button", { name: "メッセージを作成" }).click();
	await expect.element(screen.getByRole("heading", { name: "この内容で送ります" })).toHaveFocus();
	const text = document.querySelector("pre")?.textContent ?? "";
	expect(text).toBe(
		[
			"Vida Latina ご担当者様",
			"貸切のラテンパーティー（レッスン1時間とパーティー2時間）をお願いしたいと考えています。",
			"希望日：12月5日(土)\n人数：12名\nレッスンのスタイル：バチャータ\n音楽：自分たちのプレイリスト\nダンスショー：1曲お願いします",
			"この日に開催できるか教えていただけますでしょうか。",
			"ご返信はメール（aki@example.com）でお願いいたします。",
			"山田あき",
		].join("\n\n"),
	);
	const mail = screen.getByRole("link", { name: "メールアプリで送る" }).element().getAttribute("href") ?? "";
	expect(mail).toContain(`subject=${encodeURIComponent("貸切ラテンパーティーのご相談（12月5日）")}`);
	await screen.getByRole("link", { name: "コピーしてInstagramを開く" }).click();
	expect(stub.writeText).toHaveBeenCalledWith(text);
	await expect
		.element(screen.getByRole("status"))
		.toHaveTextContent("コピーしました。開いたInstagramのチャットに貼り付けて送信してください。");
	await snap(screen.container, "party-ja-review-desktop");
	await snap(screen.container, "party-ja-review-phone", 390);
});

for (const lang of ["ja", "en"] as Lang[]) {
	test(`every control has a name (${lang})`, async () => {
		const s = strings[lang];
		const p = s.party;
		const screen = await render(
			<div lang={lang}>
				<PartyRequestForm lang={lang} contact={contact} today={today} defaultValues={{ replyBy: "email" }} />
			</div>,
		);
		await expect.element(screen.getByLabelText(p.date)).toBeVisible();
		await expect.element(screen.getByRole("spinbutton", { name: p.guests })).toBeVisible();
		for (const group of [p.styles, p.musics, p.shows, s.form.replyOptions]) {
			for (const x of Object.values(group)) await expect.element(screen.getByRole("radio", { name: x, exact: true })).toBeVisible();
		}
		await expect.element(screen.getByRole("textbox", { name: s.form.replyTo.email })).toBeVisible();
		await snap(screen.container, `party-${lang}-desktop`);
		await snap(screen.container, `party-${lang}-phone`, 390);
	});
}
