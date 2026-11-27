import { afterEach, beforeEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Lang } from "@/data/types";
import { strings } from "./strings";
import { contact, snap, stubBrowser } from "./test-fixtures";
import { VenueEnquiryForm } from "./VenueEnquiryForm";

let stub: ReturnType<typeof stubBrowser>;
beforeEach(() => {
	stub = stubBrowser();
});
afterEach(async () => {
	stub.restore();
	await page.viewport(1280, 800);
});

const startsWith = (text: string) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);

const rates = { "2h": 24000, "3h": 36000, "6h": 60000, "9h": 90000 };
const today = "2026-11-25";

test("submitting empty shows specific errors and focuses the first invalid field", async () => {
	const screen = await render(<VenueEnquiryForm lang="en" contact={contact} rates={rates} today={today} />);
	await screen.getByRole("button", { name: "Write my message" }).click();
	await expect.element(screen.getByText("Choose the type of event.")).toBeVisible();
	await expect.element(screen.getByText("Choose a date.")).toBeVisible();
	await expect.element(screen.getByText("Enter a start time.")).toBeVisible();
	await expect.element(screen.getByText("Choose how long you need the room.")).toBeVisible();
	await expect.element(screen.getByText("Enter a number of guests from 1 to 80.")).toBeVisible();
	await expect.element(screen.getByText("Choose seated or standing.")).toBeVisible();
	await expect.element(screen.getByText("Enter your name.")).toBeVisible();
	await expect.element(screen.getByText("Choose how we should reply.")).toBeVisible();
	const type = screen.getByRole("combobox", { name: "Type of event" });
	await expect.element(type).toHaveAttribute("aria-invalid", "true");
	await expect.element(type).toHaveFocus();
	await snap(screen.container, "venue-en-errors-desktop");
	await snap(screen.container, "venue-en-errors-phone", 390);
});

test("checks seated capacity, past dates and the reply detail", async () => {
	const screen = await render(
		<VenueEnquiryForm
			lang="en"
			contact={contact}
			today={today}
			defaultValues={{ eventType: "concert", date: "2026-11-01", startTime: "18:00", length: "6h", guests: "60", layout: "seated", name: "Ken", replyBy: "email", replyTo: "ken@" }}
		/>,
	);
	await screen.getByRole("button", { name: "Write my message" }).click();
	await expect.element(screen.getByText("Choose today or a later date.")).toBeVisible();
	await expect.element(screen.getByText("Seated events fit up to 40 guests. Lower the number or choose standing.")).toBeVisible();
	await expect.element(screen.getByText("Enter an email address, like you@example.com.")).toBeVisible();
	await expect.element(screen.getByLabelText("Date")).toHaveFocus();
});

test("a valid enquiry produces the message, sends it, and goes back to edit", async () => {
	const screen = await render(<VenueEnquiryForm lang="en" contact={contact} rates={rates} today={today} />);
	await screen.getByRole("combobox", { name: "Type of event" }).selectOptions("recital");
	await screen.getByLabelText("Date").fill("2026-12-20");
	await screen.getByLabelText("Start time").fill("14:00");
	await screen.getByRole("radio", { name: /Half day, 6 hours/ }).click();
	await screen.getByRole("spinbutton", { name: "Number of guests" }).fill("35");
	await screen.getByRole("radio", { name: "Seated" }).click();
	await screen.getByRole("checkbox", { name: "Stage lighting" }).click();
	await screen.getByRole("checkbox", { name: "Grand piano" }).click();
	await screen.getByRole("textbox", { name: "Your name" }).fill("Hanako Yamada");
	await screen.getByRole("radio", { name: "Email" }).click();
	await screen.getByRole("textbox", { name: "Your email address" }).fill("hanako@example.com");
	await snap(screen.container, "venue-en-filled-desktop");
	await screen.getByRole("button", { name: "Write my message" }).click();

	const heading = screen.getByRole("heading", { name: "Here is your message" });
	await expect.element(heading).toHaveFocus();
	const body = [
		"Hello Vida Latina,",
		"I would like to ask about renting the studio.",
		"Type of event: Recital\nDate: Sun 20 December\nStart and length: 14:00, half day, 6 hours\nGuests: 35, seated\nEquipment: Stage lighting, grand piano",
		"Could you let me know if the room is free, and what it would cost?",
		"Please reply by email: hanako@example.com",
		"Thank you,\nHanako Yamada",
	].join("\n\n");
	expect(document.querySelector("pre")?.textContent).toBe(body);

	await screen.getByRole("link", { name: "Copy and open Instagram" }).click();
	expect(stub.writeText).toHaveBeenCalledWith(body);
	await expect.element(screen.getByRole("status")).toHaveTextContent("Copied. Paste it into the Instagram chat that just opened, then send.");
	const mail = screen.getByRole("link", { name: "Send by email" }).element().getAttribute("href") ?? "";
	expect(mail).toContain(`subject=${encodeURIComponent("Venue rental enquiry, 20 December")}`);
	expect(mail).toContain(encodeURIComponent("Guests: 35, seated"));

	await snap(screen.container, "venue-en-review-desktop");
	await snap(screen.container, "venue-en-review-phone", 390);

	await screen.getByRole("button", { name: "Edit my answers" }).click();
	await expect.element(screen.getByRole("button", { name: "Write my message" })).toHaveFocus();
	await expect.element(screen.getByRole("textbox", { name: "Your name" })).toHaveValue("Hanako Yamada");
});

for (const lang of ["ja", "en"] as Lang[]) {
	test(`every control has a name (${lang})`, async () => {
		const s = strings[lang];
		const v = s.venue;
		const screen = await render(
			<div lang={lang}>
				<VenueEnquiryForm lang={lang} contact={contact} rates={rates} today={today} defaultValues={{ replyBy: "instagram" }} />
			</div>,
		);
		await expect.element(screen.getByRole("combobox", { name: v.eventType })).toBeVisible();
		await expect.element(screen.getByLabelText(v.date)).toBeVisible();
		await expect.element(screen.getByLabelText(v.startTime)).toBeVisible();
		await expect.element(screen.getByRole("radiogroup", { name: v.length })).toBeVisible();
		for (const x of Object.values(v.lengths)) await expect.element(screen.getByRole("radio", { name: startsWith(x) })).toBeVisible();
		await expect.element(screen.getByRole("spinbutton", { name: v.guests })).toBeVisible();
		for (const x of Object.values(v.layouts)) await expect.element(screen.getByRole("radio", { name: x, exact: true })).toBeVisible();
		for (const x of Object.values(v.equipments)) await expect.element(screen.getByRole("checkbox", { name: x })).toBeVisible();
		await expect.element(screen.getByRole("textbox", { name: new RegExp(`^${v.notes}`) })).toBeVisible();
		await expect.element(screen.getByRole("textbox", { name: s.form.name })).toBeVisible();
		for (const x of Object.values(s.form.replyOptions)) await expect.element(screen.getByRole("radio", { name: x, exact: true })).toBeVisible();
		await expect.element(screen.getByRole("textbox", { name: s.form.replyTo.instagram })).toBeVisible();
		await expect.element(screen.getByRole("button", { name: s.form.submit })).toBeVisible();
		await snap(screen.container, `venue-${lang}-desktop`);
		await snap(screen.container, `venue-${lang}-phone`, 390);
	});
}
