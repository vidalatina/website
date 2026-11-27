import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { HireSlideshow } from "./HireSlideshow";
import { photos, shoot } from "./test-fixtures";

const slides = [photos.room, photos.bar, photos.mio, photos.band];

test("the slideshow is a named carousel that pages with its buttons, dots and arrow keys", async () => {
	const screen = await render(<HireSlideshow lang="en" photos={slides} label="Photos of the room" />);
	const carousel = screen.getByRole("region", { name: "Photos of the room" });
	await expect.element(carousel).toBeVisible();
	const counter = () => screen.container.querySelector("[data-slot=carousel] > span:nth-of-type(2)")?.textContent;
	expect(counter()).toBe("1 / 4");

	await screen.getByRole("button", { name: "Next photo" }).click();
	await expect.poll(counter).toBe("2 / 4");
	await expect.element(screen.getByRole("tab", { name: "2 of 4" })).toHaveAttribute("aria-selected", "true");

	await screen.getByRole("tab", { name: "4 of 4" }).click();
	await expect.poll(counter).toBe("4 / 4");

	// Loops round, as the mockup's does.
	await screen.getByRole("button", { name: "Next photo" }).click();
	await expect.poll(counter).toBe("1 / 4");

	screen.container.querySelector<HTMLElement>("[data-slot=carousel-viewport]")?.focus();
	await userEvent.keyboard("{ArrowLeft}");
	await expect.poll(counter).toBe("4 / 4");
	await shoot("hire-slideshow-en", screen.container);
});

test("pressing a photo opens it full size", async () => {
	const screen = await render(<HireSlideshow lang="ja" photos={slides} label="会場の写真" />);
	await screen.getByRole("button", { name: `写真を拡大: ${photos.room.alt.ja}` }).click();
	await expect.element(screen.getByRole("dialog", { name: "会場の写真" })).toBeVisible();
	await userEvent.keyboard("{Escape}");
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});
