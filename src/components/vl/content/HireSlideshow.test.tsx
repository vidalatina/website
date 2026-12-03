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
	// The current dot is filled gold, the others are not.
	const fill = (name: string) =>
		getComputedStyle(screen.getByRole("tab", { name }).element(), "::after").backgroundColor;
	expect(fill("2 of 4")).not.toBe(fill("1 of 4"));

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

// Runs `act`, then records `read()` on every frame for `ms`.
async function everyFrame<T>(read: () => T, act: () => unknown, ms = 1500) {
	const seen: T[] = [];
	const end = performance.now() + ms;
	act();
	while (performance.now() < end) {
		seen.push(read());
		await new Promise((r) => requestAnimationFrame(r));
	}
	return seen;
}

test("a native scroll (a trackpad, a finger) moves the counter and the dot as it goes, and the photo never springs back", async () => {
	await page.viewport(1280, 900);
	const screen = await render(<HireSlideshow viewTransition={false} lang="en" photos={slides} label="Photos of the room" />);
	const counter = counterOf(screen.container);
	const viewport = screen.container.querySelector<HTMLElement>("[data-slot=carousel-viewport]");
	// Out of view, the second slide is hidden from the accessibility tree.
	const [first, second] = screen.container.querySelectorAll<HTMLElement>("[data-slot=carousel-item]");
	await expect.element(first).toHaveAttribute("data-active");
	const dots = [...screen.container.querySelectorAll("[data-slot=carousel-indicator]")];
	// The gold dot, from 1: the one filled unlike the rest.
	const gold = () => {
		const fills = dots.map((dot) => getComputedStyle(dot, "::after").backgroundColor);
		return fills.findIndex((f) => fills.filter((g) => g === f).length === 1) + 1;
	};
	const frames = await everyFrame(
		() => ({
			left: Math.round(second.getBoundingClientRect().left - (viewport?.getBoundingClientRect().left ?? 0)),
			counter: counter(),
			gold: gold(),
			resting: second.hasAttribute("data-active"),
		}),
		() => viewport?.scrollBy({ left: viewport.clientWidth * 0.7, behavior: "smooth" }),
	);
	expect(frames.at(-1)).toEqual({ left: 0, counter: "2 / 4", gold: 2, resting: true });
	// The counter and the dot turned together, before the carousel came to rest on the photo.
	expect(frames.every((f) => Number(f.counter?.split(" / ")[0]) === f.gold)).toBe(true);
	expect(frames.some((f) => f.counter === "2 / 4" && !f.resting)).toBe(true);
	// The photo slid one way only, and never past its place.
	for (let i = 1; i < frames.length; i++) {
		expect(frames[i].left).toBeLessThanOrEqual(frames[i - 1].left);
		expect(frames[i].left).toBeGreaterThanOrEqual(0);
	}
});

test("a press on Next turns the counter at once, and it never shows the old photo again on the way", async () => {
	const screen = await render(<HireSlideshow viewTransition={false} lang="en" photos={slides} label="Photos of the room" />);
	const counter = counterOf(screen.container);
	await expect.element(screen.getByRole("group", { name: "1 of 4" })).toHaveAttribute("data-active");
	const next = screen.getByRole("button", { name: "Next photo" }).element() as HTMLElement;
	const seen = await everyFrame(counter, () => next.click());
	expect(seen.slice(1).every((c) => c === "2 / 4")).toBe(true);
});

// A two-finger swipe on a trackpad, as Chrome sends it: wheel events every frame, rising, then the momentum's
// long tail. `sign` 1 swipes toward the next photo.
async function trackpadSwipe(target: Element, sign: 1 | -1) {
	const box = target.getBoundingClientRect();
	for (const d of [8, 20, 40, 60, 80, 90, 90, 85, 75, 65, 55, 48, 40, 34, 28, 23, 19, 15, 12, 10, 8, 6, 5, 4, 3, 2, 2, 1, 1]) {
		await cdp().send("Input.dispatchMouseEvent", {
			type: "mouseWheel",
			x: box.x + box.width / 2,
			y: box.y + box.height / 2,
			deltaX: sign * d,
			deltaY: 0,
		});
		await new Promise((r) => setTimeout(r, 16));
	}
}

test("each trackpad swipe turns exactly one photo, round the ends too, even one after another", async () => {
	await page.viewport(1280, 900);
	const screen = await render(<HireSlideshow viewTransition={false} lang="en" photos={twelve} label="Photos of the room" />);
	const counter = counterOf(screen.container);
	const viewport = screen.container.querySelector("[data-slot=carousel-viewport]") as Element;
	const active = () =>
		[...screen.container.querySelectorAll("[data-slot=carousel-item]")].findIndex((el) => el.hasAttribute("data-active")) + 1;
	await expect.poll(active).toBe(1);
	// Twelve swipes, each started as soon as the last one's fingers lifted: round the whole loop and back to 1.
	for (let n = 2; n <= 13; n++) {
		await trackpadSwipe(viewport, 1);
		await expect.poll(counter).toBe(`${((n - 1) % 12) + 1} / 12`);
	}
	await expect.poll(active).toBe(1);
	await trackpadSwipe(viewport, -1);
	await expect.poll(active).toBe(12);
	expect(counter()).toBe("12 / 12");
}, 30000);

test("a vertical swipe over the slideshow still scrolls the page", async () => {
	const screen = await render(<HireSlideshow viewTransition={false} lang="en" photos={slides} label="Photos of the room" />);
	const viewport = screen.container.querySelector("[data-slot=carousel-viewport]") as Element;
	const wheel = (deltaX: number, deltaY: number) => {
		const event = new WheelEvent("wheel", { deltaX, deltaY, bubbles: true, cancelable: true });
		viewport.dispatchEvent(event);
		return event.defaultPrevented;
	};
	expect(wheel(2, 40)).toBe(false);
	expect(wheel(40, 2)).toBe(true);
});
