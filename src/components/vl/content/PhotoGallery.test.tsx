import { beforeEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { PhotoGallery } from "./PhotoGallery";
import { fullBleed, photos, shoot } from "./test-fixtures";

beforeEach(fullBleed);
// A viewer left open by a test keeps its photo in the address, and the next gallery would open on it.
beforeEach(() => history.replaceState(history.state, "", location.pathname));

const set = [
	photos.floor,
	photos.room,
	photos.dancing,
	photos.bar,
	photos.samba,
	photos.wOsaka,
	photos.band,
	photos.mio,
	photos.curtain,
];

for (const lang of ["en", "ja"] as const) {
	test(`PhotoGallery (${lang}) grid`, async () => {
		const screen = await render(<PhotoGallery lang={lang} photos={set} title={lang === "en" ? "Inside Vida Latina" : "スタジオの様子"} />);
		const thumbs = screen.getByRole("button").elements();
		expect(thumbs).toHaveLength(set.length);
		await expect.element(screen.getByRole("button", { name: set[0]!.alt[lang] })).toBeVisible();
		await shoot(`gallery-${lang}`, screen.container);
	});
}

const caption = () => document.querySelector("[data-ramka-caption]")?.textContent ?? "";

test("PhotoGallery opens with the keyboard, steps with the arrows, and returns focus to the thumbnail", async () => {
	const screen = await render(<PhotoGallery morph={false} lang="en" photos={set} />);
	await expect.element(screen.getByRole("region", { name: "Photos" })).toBeInTheDocument();

	const second = screen.getByRole("button", { name: set[1]!.alt.en });
	(second.element() as HTMLElement).focus();
	await userEvent.keyboard("{Enter}");

	const dialog = page.getByRole("dialog");
	await expect.element(dialog).toBeVisible();
	await expect.element(dialog).toHaveAccessibleName("Photos");
	await expect.element(dialog.getByText("2 of 9", { exact: true })).toBeVisible();
	await expect.poll(caption).toContain(set[1]!.alt.en);
	await expect.poll(() => dialog.element().contains(document.activeElement)).toBe(true);

	await userEvent.keyboard("{ArrowRight}");
	await expect.poll(caption).toContain(set[2]!.alt.en);
	await userEvent.keyboard("{ArrowLeft}");
	await userEvent.keyboard("{ArrowLeft}");
	await userEvent.keyboard("{ArrowLeft}");
	await expect.poll(caption).toContain(set[8]!.alt.en);
	await expect.element(dialog.getByText("9 of 9", { exact: true })).toBeVisible();

	await dialog.getByRole("button", { name: "Next photo" }).click();
	await expect.poll(caption).toContain(set[0]!.alt.en);
	await dialog.getByRole("button", { name: "Previous photo" }).click();
	await expect.poll(caption).toContain(set[8]!.alt.en);

	await expect.element(dialog.getByRole("button", { name: "Zoom in" })).toBeVisible();
	await expect.element(dialog.getByRole("button", { name: "Zoom out" })).toBeInTheDocument();

	await userEvent.keyboard("{Escape}");
	await expect.element(dialog).not.toBeInTheDocument();
	await expect.element(screen.getByRole("button", { name: set[8]!.alt.en })).toHaveFocus();
});

test("PhotoGallery close button returns focus to the thumbnail that was opened", async () => {
	const screen = await render(<PhotoGallery morph={false} lang="ja" photos={set} />);
	await screen.getByRole("button", { name: set[3]!.alt.ja }).click();
	const dialog = page.getByRole("dialog");
	await expect.element(dialog.getByText("9枚中4枚目", { exact: true })).toBeVisible();
	await dialog.getByRole("button", { name: "閉じる" }).click();
	await expect.element(dialog).not.toBeInTheDocument();
	await expect.element(screen.getByRole("button", { name: set[3]!.alt.ja })).toHaveFocus();
});

for (const [width, height] of [
	[1280, 800],
	[390, 844],
] as const) {
	test(`PhotoGallery lightbox at ${width}`, async () => {
		await page.viewport(width, height);
		const screen = await render(<PhotoGallery morph={false} lang="ja" photos={set.slice(0, 5)} />);
		await shoot("gallery-five", screen.container);
		await page.viewport(width, height);
		await screen.getByRole("button", { name: set[2]!.alt.ja }).click();
		await expect.element(page.getByRole("dialog")).toBeVisible();
		await new Promise((r) => setTimeout(r, 700));
		await page.screenshot({ path: `../../../../.screenshots/content/gallery-lightbox-${width}.png` });
		await page.viewport(1280, 800);
	});
}

test("PhotoGallery keeps photos past the limit in the viewer, behind a +N on the last tile", async () => {
	const screen = await render(<PhotoGallery morph={false} lang="en" photos={set} limit={4} />);
	expect(screen.getByRole("button").elements()).toHaveLength(4);
	const last = screen.getByRole("button", { name: `${set[3]!.alt.en} (5 more photos)` });
	await expect.element(last).toHaveTextContent("+5");
	await last.click();
	await expect.element(page.getByRole("dialog").getByText("4 of 9", { exact: true })).toBeVisible();
	await shoot("gallery-more", screen.container);
});

test("PhotoGallery keeps the open photo in the address, and opens on it when the page loads again", async () => {
	const photo = () => new URL(location.href).searchParams.get("photo");
	const first = await render(<PhotoGallery morph={false} lang="en" photos={set} />);
	await first.getByRole("button", { name: set[2]!.alt.en }).click();
	await expect.poll(photo).toBe(set[2]!.id);
	await userEvent.keyboard("{ArrowRight}");
	await expect.poll(photo).toBe(set[3]!.id);
	const back = history.length;
	await first.unmount();

	// EmDash's toolbar loads the same address again to turn edit mode on.
	await render(<PhotoGallery morph={false} lang="en" photos={set} />);
	const dialog = page.getByRole("dialog");
	await expect.element(dialog.getByText("4 of 9", { exact: true })).toBeVisible();
	await dialog.getByRole("button", { name: "Close" }).click();
	await expect.element(dialog).not.toBeInTheDocument();
	expect(photo()).toBeNull();
	expect(history.length).toBe(back);
});

// The photos run from the top left to the bottom right: the first tile opens the grid, the last (the "+N" when
// there is one) closes it, and every column ends on the same line.
for (const [width, columns] of [
	[390, 3],
	[1200, 4],
] as const) {
	for (const limit of [4, 5, 6, 7, 8, 9]) {
		test(`PhotoGallery at ${width}px with ${limit} tiles starts top left and ends bottom right`, async () => {
			await page.viewport(width, 900);
			const screen = await render(<PhotoGallery morph={false} lang="en" photos={set} limit={limit} />);
			const tiles = screen.getByRole("button").elements().map((tile) => tile.getBoundingClientRect());
			const first = tiles[0];
			const last = tiles.at(-1);
			if (!first || !last) throw new Error("no tiles");
			const lefts = [...new Set(tiles.map((t) => Math.round(t.left)))];
			expect(lefts).toHaveLength(Math.min(columns, limit));
			expect(first.left).toBeCloseTo(Math.min(...tiles.map((t) => t.left)), 0);
			expect(first.top).toBeCloseTo(Math.min(...tiles.map((t) => t.top)), 0);
			expect(last.right).toBeCloseTo(Math.max(...tiles.map((t) => t.right)), 0);
			expect(last.bottom).toBeCloseTo(Math.max(...tiles.map((t) => t.bottom)), 0);
			// Every column ends level.
			for (const left of lefts) {
				const column = tiles.filter((t) => Math.round(t.left) === left);
				expect(Math.max(...column.map((t) => t.bottom))).toBeCloseTo(last.bottom, 0);
			}
		});
	}
}

// The 2×2 grid of a news post: four tiles of one size, the last with "+N" when more are left in the viewer.
for (const width of [390, 1200]) {
	test(`PhotoGallery quad at ${width}px: four equal tiles, "+N" on the last`, async () => {
		await page.viewport(width, 900);
		const screen = await render(<PhotoGallery morph={false} lang="en" photos={set} layout="quad" />);
		const tiles = screen.getByRole("button").elements().map((tile) => tile.getBoundingClientRect());
		expect(tiles).toHaveLength(4);
		const [first, second, third, last] = tiles;
		if (!first || !second || !third || !last) throw new Error("no tiles");
		for (const t of tiles) {
			expect(t.width).toBeCloseTo(first.width, 0);
			expect(t.height).toBeCloseTo(first.height, 0);
		}
		expect(second.top).toBeCloseTo(first.top, 0);
		expect(second.left).toBeGreaterThan(first.right - 1);
		expect(third.left).toBeCloseTo(first.left, 0);
		expect(third.top).toBeGreaterThan(first.bottom - 1);
		expect(last.left).toBeCloseTo(second.left, 0);
		expect(last.top).toBeCloseTo(third.top, 0);
		await expect.element(screen.getByRole("button", { name: `${set[3]!.alt.en} (5 more photos)` })).toHaveTextContent("+5");
		await shoot(`gallery-quad-${width}`, screen.container);
	});
}

test("PhotoGallery quad with three photos: the first tall on the left, two on the right", async () => {
	await page.viewport(1200, 900);
	const screen = await render(<PhotoGallery morph={false} lang="en" photos={set.slice(0, 3)} layout="quad" />);
	const [first, second, third] = screen.getByRole("button").elements().map((tile) => tile.getBoundingClientRect());
	if (!first || !second || !third) throw new Error("no tiles");
	expect(first.height).toBeGreaterThan(1.9 * second.height);
	expect(second.left).toBeGreaterThan(first.right - 1);
	expect(third.left).toBeCloseTo(second.left, 0);
	expect(screen.getByRole("button").elements().some((tile) => /\+\d/.test(tile.textContent))).toBe(false);
});

test("PhotoGallery quad with two photos: side by side; with one, the photo alone", async () => {
	await page.viewport(1200, 900);
	const two = await render(<PhotoGallery morph={false} lang="en" photos={set.slice(0, 2)} layout="quad" />);
	const [a, b] = two.getByRole("button").elements().map((tile) => tile.getBoundingClientRect());
	if (!a || !b) throw new Error("no tiles");
	expect(b.top).toBeCloseTo(a.top, 0);
	expect(b.height).toBeCloseTo(a.height, 0);
	await two.unmount();
	const one = await render(<PhotoGallery morph={false} lang="en" photos={set.slice(0, 1)} layout="quad" />);
	expect(one.getByRole("button").elements()).toHaveLength(1);
});

test("PhotoGallery quad in a post's text: square inner corners, round outer ones, a thin line between", async () => {
	await page.viewport(1200, 900);
	const screen = await render(
		<div className="vl-prose">
			<PhotoGallery morph={false} lang="en" photos={set} layout="quad" />
		</div>,
	);
	const tiles = screen.getByRole("button").elements();
	const [first, second, third] = tiles;
	if (!first || !second || !third) throw new Error("no tiles");
	const image = first.querySelector("img");
	if (!image) throw new Error("no image");
	const style = getComputedStyle(image);
	expect(style.borderTopRightRadius).toBe("0px");
	expect(style.borderBottomRightRadius).toBe("0px");
	expect(style.borderBottomLeftRadius).toBe("0px");
	expect(style.borderTopLeftRadius).not.toBe("0px");
	const a = first.getBoundingClientRect();
	expect(second.getBoundingClientRect().left - a.right).toBeLessThanOrEqual(2);
	expect(second.getBoundingClientRect().top).toBeCloseTo(a.top, 0);
	expect(third.getBoundingClientRect().top - a.bottom).toBeLessThanOrEqual(2);
	expect(getComputedStyle(first).borderTopLeftRadius).not.toBe("0px");
});

test("PhotoGallery viewer shows a photo's caption, and keeps its description on the picture", async () => {
	const first = set[0];
	if (!first) throw new Error("no photo");
	const captioned = [{ ...first, caption: "Open Stage finale" }, ...set.slice(1, 4)];
	const screen = await render(<PhotoGallery morph={false} lang="en" photos={captioned} layout="quad" />);
	await screen.getByRole("button", { name: first.alt.en }).click();
	await expect.poll(caption).toContain("Open Stage finale");
	expect(caption()).not.toContain(first.alt.en);
	await expect.element(page.getByRole("dialog").getByRole("img", { name: first.alt.en }).first()).toBeInTheDocument();
});

// The masonry reads down each column, then on to the top of the next: photo 1 at the top left, the last at the bottom right.
for (const [width, columns] of [
	[390, 3],
	[1200, 4],
] as const) {
	test(`PhotoGallery at ${width}px reads down each column, left to right`, async () => {
		await page.viewport(width, 900);
		const screen = await render(<PhotoGallery morph={false} lang="en" photos={set} />);
		const tiles = screen.getByRole("button").elements().map((tile) => tile.getBoundingClientRect());
		const lefts = [...new Set(tiles.map((t) => Math.round(t.left)))].sort((a, b) => a - b);
		expect(lefts).toHaveLength(columns);
		const column = (t: DOMRect) => lefts.indexOf(Math.round(t.left));
		tiles.slice(1).forEach((tile, i) => {
			const before = tiles[i];
			if (!before) throw new Error("no tile");
			if (column(tile) === column(before)) expect(tile.top).toBeGreaterThan(before.top);
			else {
				expect(column(tile)).toBe(column(before) + 1);
				expect(tile.top).toBeCloseTo(Math.min(...tiles.map((t) => t.top)), 0);
			}
		});
	});
}
