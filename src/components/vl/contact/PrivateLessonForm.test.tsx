import { afterEach, beforeEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import { PrivateLessonForm } from "./PrivateLessonForm";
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

const styles = {
	en: [
		{ id: "salsa", name: "Salsa On1" },
		{ id: "bachata", name: "Bachata" },
		{ id: "zouk", name: "Brazilian zouk" },
		{ id: "kizomba", name: "Kizomba" },
	],
	ja: [
		{ id: "salsa", name: "サルサ（On1）" },
		{ id: "bachata", name: "バチャータ" },
		{ id: "zouk", name: "ブラジリアンズーク" },
		{ id: "kizomba", name: "キゾンバ" },
	],
};
const prices = { "1": 15000, "2": 11000, "3": 9000, "4": 8000 };

test("submitting empty shows specific errors and focuses the style", async () => {
	const screen = await render(<PrivateLessonForm lang="en" contact={contact} styles={styles.en} prices={prices} />);
	await screen.getByRole("button", { name: "Write my message" }).click();
	for (const text of [
		"Choose a dance style.",
		"Choose how many people.",
		"Tell us which days and times suit you.",
		"Choose your dance experience.",
		"Enter your name.",
		"Choose how we should reply.",
	]) {
		await expect.element(screen.getByText(text)).toBeVisible();
	}
	await expect.element(screen.getByRole("combobox", { name: "Style" })).toHaveFocus();
	await snap(screen.container, "lesson-en-errors-phone", 390);
});

test("shows the per-person price for the group size, and asks for 5 or more", async () => {
	const screen = await render(<PrivateLessonForm lang="en" contact={contact} styles={styles.en} prices={prices} />);
	await screen.getByRole("radio", { name: "2 people" }).click();
	await expect.element(screen.getByText("¥11,000")).toBeVisible();
	await expect.element(screen.getByText("per person, per hour")).toBeVisible();
	await screen.getByRole("radio", { name: "5+ people" }).click();
	await expect.element(screen.getByText("Ask us for the price")).toBeVisible();
});

test("a valid request produces the message", async () => {
	const screen = await render(<PrivateLessonForm lang="en" contact={contact} styles={styles.en} prices={prices} />);
	await screen.getByRole("combobox", { name: "Style" }).selectOptions("zouk");
	await screen.getByRole("radio", { name: "2 people" }).click();
	await screen.getByRole("textbox", { name: "Days and times that suit you" }).fill("Tuesday after 18:00");
	await screen.getByRole("radio", { name: "New to dancing" }).click();
	await screen.getByRole("radio", { name: "A wedding dance" }).click();
	await screen.getByRole("textbox", { name: "Your name" }).fill("Sam");
	await screen.getByRole("radio", { name: "Instagram" }).click();
	await screen.getByRole("textbox", { name: "Your Instagram username" }).fill("sam.dances");
	await snap(screen.container, "lesson-en-filled-desktop");
	await screen.getByRole("button", { name: "Write my message" }).click();
	await expect.element(screen.getByRole("heading", { name: "Here is your message" })).toHaveFocus();
	const text = document.querySelector("pre")?.textContent ?? "";
	expect(text).toContain(
		"Style: Brazilian zouk\nHow many people: 2 people\nDays and times: Tuesday after 18:00\nDance experience: New to dancing\nWhat it is for: A wedding dance",
	);
	expect(text).toContain("Please reply by Instagram message: @sam.dances");
	await screen.getByRole("link", { name: "Copy and open Instagram" }).click();
	expect(stub.writeText).toHaveBeenCalledWith(text);
	await snap(screen.container, "lesson-en-review-phone", 390);
});

for (const lang of ["ja", "en"] as Lang[]) {
	test(`every control has a name (${lang})`, async () => {
		const s = strings[lang];
		const l = s.lesson;
		const screen = await render(
			<div lang={lang}>
				<PrivateLessonForm lang={lang} contact={contact} styles={styles[lang]} prices={prices} defaultValues={{ groupSize: "1", replyBy: "phone" }} />
			</div>,
		);
		await expect.element(screen.getByRole("combobox", { name: l.style })).toBeVisible();
		for (const x of Object.values(l.groupSizes)) await expect.element(screen.getByRole("radio", { name: x, exact: true })).toBeVisible();
		await expect.element(screen.getByRole("textbox", { name: l.when })).toBeVisible();
		for (const x of Object.values(l.experiences)) await expect.element(screen.getByRole("radio", { name: x, exact: true })).toBeVisible();
		for (const x of Object.values(l.goals)) await expect.element(screen.getByRole("radio", { name: x, exact: true })).toBeVisible();
		await expect.element(screen.getByRole("radiogroup", { name: new RegExp(`^${l.goal}`) })).toBeVisible();
		await expect.element(screen.getByRole("textbox", { name: s.form.name })).toBeVisible();
		await expect.element(screen.getByRole("textbox", { name: s.form.replyTo.phone })).toBeVisible();
		await expect.element(screen.getByText("¥15,000")).toBeVisible();
		await snap(screen.container, `lesson-${lang}-desktop`);
		await snap(screen.container, `lesson-${lang}-phone`, 390);
	});
}
