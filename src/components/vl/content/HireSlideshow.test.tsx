import { expect, test } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { HireSlideshow } from "./HireSlideshow";
import { photos, shoot } from "./test-fixtures";

const slides = [photos.room, photos.bar, photos.mio, photos.band];
// Twelve, as on the venue hire page, each with its own name so a button can be told from the others.
const twelve = Array.from({ length: 12 }, (_, i) => {
	const photo = slides[i % slides.length];
	return { ...photo, id: `${photo.id}-${i}`, alt: { en: `${photo.alt.en} ${i + 1}`, ja: `${photo.alt.ja} ${i + 1}` } };
});

// The count on show: the chip also holds every count unseen, which keep it as wide as the widest.
const counterOf = (container: HTMLElement) => () =>
	container.querySelector("[data-slot=carousel] > span:nth-of-type(2) > span:not(.invisible)")?.textContent;

test("the slideshow is a named carousel that pages with its buttons, dots and arrow keys", async () => {
	const screen = await render(<HireSlideshow viewTransition={false} lang="en" photos={slides} label="Photos of the room" />);
	const carousel = screen.getByRole("region", { name: "Photos of the room" });
	await expect.element(carousel).toBeVisible();
	const counter = counterOf(screen.container);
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
	const screen = await render(<HireSlideshow viewTransition={false} lang="ja" photos={slides} label="会場の写真" />);
	await screen.getByRole("button", { name: `写真を拡大: ${photos.room.alt.ja}` }).click();
	await expect.element(screen.getByRole("dialog", { name: "会場の写真" })).toBeVisible();
	await userEvent.keyboard("{Escape}");
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

test("the viewer opens on the photo pressed, and the slideshow is on the viewer's photo when it closes", async () => {
	const screen = await render(<HireSlideshow viewTransition={false} lang="en" photos={twelve} label="Photos of the room" />);
	const counter = counterOf(screen.container);
	const viewer = screen.getByRole("dialog", { name: "Photos of the room" });
	const open = async (n: number) => {
		await screen.getByRole("button", { name: `Enlarge photo: ${twelve[n - 1].alt.en}` }).click();
		await expect.element(viewer.getByText(`${n} of 12`, { exact: true }).first()).toBeVisible();
	};
	const close = async () => {
		await userEvent.keyboard("{Escape}");
		await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
	};

	// The first photo.
	await open(1);
	await close();

	// Back round the start to the last photo, then on in the viewer past the end to the second.
	await screen.getByRole("button", { name: "Previous photo" }).click();
	await expect.poll(counter).toBe("12 / 12");
	await open(12);
	await userEvent.keyboard("{ArrowRight}");
	await expect.element(viewer.getByText("1 of 12", { exact: true }).first()).toBeVisible();
	await userEvent.keyboard("{ArrowRight}");
	await expect.element(viewer.getByText("2 of 12", { exact: true }).first()).toBeVisible();
	await close();
	await expect.poll(counter).toBe("2 / 12");
	await open(2);

	// Back past the start in the viewer.
	await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
	await expect.element(viewer.getByText("11 of 12", { exact: true }).first()).toBeVisible();
	await close();
	await expect.poll(counter).toBe("11 / 12");

	// A dot, then the photo it shows.
	await screen.getByRole("tab", { name: "7 of 12" }).click();
	await expect.poll(counter).toBe("7 / 12");
	await open(7);
	await close();
	await expect.poll(counter).toBe("7 / 12");
});

// A two-finger swipe on a trackpad, as Chrome sends it: wheel events every frame, rising, then the momentum's
// long tail. `sign` 1 swipes toward the next photo. Each event is sent on its frame without waiting for the
// last one's reply: a reply comes back through Vitest and Playwright, about 40 ms, which would space the events
// three frames apart and make each swipe take two seconds. One connection keeps them in order.
async function trackpadSwipe(target: Element, sign: 1 | -1) {
	const box = target.getBoundingClientRect();
	const sent: Promise<unknown>[] = [];
	for (const d of [8, 20, 40, 60, 80, 90, 90, 85, 75, 65, 55, 48, 40, 34, 28, 23, 19, 15, 12, 10, 8, 6, 5, 4, 3, 2, 2, 1, 1]) {
		sent.push(
			cdp().send("Input.dispatchMouseEvent", {
				type: "mouseWheel",
				x: box.x + box.width / 2,
				y: box.y + box.height / 2,
				deltaX: sign * d,
				deltaY: 0,
			}),
		);
		await new Promise((r) => setTimeout(r, 16));
	}
	await Promise.all(sent);
}

const PAUSE_MS = 400;

test("each trackpad swipe turns exactly one photo, round the ends too, even one after another", async () => {
	await page.viewport(1280, 900);
	const screen = await render(<HireSlideshow viewTransition={false} lang="en" photos={twelve} label="Photos of the room" />);
	const counter = counterOf(screen.container);
	const viewport = screen.container.querySelector("[data-slot=carousel-viewport]") as Element;
	// Each swipe takes about two seconds, so start near the end rather than walking all twelve: four swipes in a
	// row still cross from the last photo to the first, and one back crosses it the other way.
	await screen.getByRole("tab", { name: "10 of 12" }).click();
	await expect.poll(counter).toBe("10 / 12");
	await new Promise((r) => setTimeout(r, PAUSE_MS));
	for (const n of [11, 12, 1, 2]) {
		await trackpadSwipe(viewport, 1);
		await expect.poll(counter).toBe(`${n} / 12`);
		await new Promise((r) => setTimeout(r, PAUSE_MS));
	}
	await trackpadSwipe(viewport, -1);
	await expect.poll(counter).toBe("1 / 12");
	await new Promise((r) => setTimeout(r, PAUSE_MS));
	await trackpadSwipe(viewport, -1);
	await expect.poll(counter).toBe("12 / 12");
}, 30000);
