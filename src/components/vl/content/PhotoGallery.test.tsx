import { beforeEach, expect, test, vi } from "vitest";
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

// A news post's gallery: every photo cropped square, row by row, in the editor's columns (two at most on a phone).
for (const [width, columns, shown] of [
	[1200, 3, 3],
	[1200, 4, 4],
	[390, 4, 2],
	[390, 1, 1],
] as const) {
	test(`PhotoGallery with ${columns} columns at ${width}px: every photo, square, ${shown} to a row`, async () => {
		await page.viewport(width, 900);
		const screen = await render(
			<div className="vl-prose">
				<PhotoGallery morph={false} lang="en" photos={set} columns={columns} />
			</div>,
		);
		const tiles = screen.getByRole("button").elements().map((tile) => tile.getBoundingClientRect());
		expect(tiles).toHaveLength(set.length);
		expect(screen.getByRole("button").elements().some((tile) => /\+\d/.test(tile.textContent))).toBe(false);
		const lefts = [...new Set(tiles.map((t) => Math.round(t.left)))];
		expect(lefts).toHaveLength(shown);
		tiles.forEach((t, i) => {
			expect(t.height).toBeCloseTo(t.width, 0);
			const before = tiles[i - 1];
			if (!before) return;
			// Row by row: the next photo is to the right, or starts the next row at the left.
			if (i % shown) {
				expect(t.top).toBeCloseTo(before.top, 0);
				expect(t.left - before.right).toBeCloseTo(8, 0);
			} else {
				expect(Math.round(t.left)).toBe(lefts[0]);
				expect(t.top - before.bottom).toBeCloseTo(8, 0);
			}
		});
		if (shown > 1) await shoot(`gallery-columns-${columns}-${width}`, screen.container);
	});
}

test("PhotoGallery viewer shows a photo's caption, and keeps its description on the picture", async () => {
	const first = set[0];
	if (!first) throw new Error("no photo");
	const captioned = [{ ...first, caption: "Open Stage finale" }, ...set.slice(1, 4)];
	const screen = await render(<PhotoGallery morph={false} lang="en" photos={captioned} columns={2} />);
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

test("a gallery goes from a video to a photo and back: the video shown plays, the one left pauses, and only a photo zooms", async () => {
	const calls: string[] = [];
	const note = (what: string, video: HTMLMediaElement) => calls.push(`${what} ${video.getAttribute("src")}`);
	const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
		note("play", this);
		return Promise.resolve();
	});
	const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
		note("pause", this);
	});
	const clip = (id: string) => ({ id, video: `/${id}.mp4`, poster: photos.room.src, width: 1920, height: 1080, caption: id });
	const screen = await render(<PhotoGallery morph={false} lang="en" columns={3} photos={[clip("one"), photos.bar, clip("two")]} />);
	await expect.element(screen.getByRole("region", { name: "Photos and videos" })).toBeInTheDocument();
	expect(document.querySelector("video")).toBeNull();

	await screen.getByRole("button", { name: "Play video: one" }).click();
	const dialog = page.getByRole("dialog");
	const player = (id: string) => document.querySelector<HTMLVideoElement>(`video[src="/${id}.mp4"]`);
	await expect.poll(caption).toBe("one");
	expect(calls).toContain("play /one.mp4");
	// The neighbour in the wings neither starts nor loads.
	expect(calls).not.toContain("play /two.mp4");
	expect(player("two")?.preload).toBe("none");
	await expect.element(dialog.getByRole("button", { name: "Zoom in" })).toBeDisabled();

	await dialog.getByRole("button", { name: "Next" }).click();
	await expect.poll(caption).toContain(photos.bar.alt.en);
	await expect.element(dialog.getByRole("button", { name: "Zoom in" })).toBeEnabled();
	expect(calls.at(-1)).toBe("pause /one.mp4");
	await dialog.getByRole("button", { name: "Next" }).click();
	await expect.poll(caption).toBe("two");
	await expect.element(dialog.getByText("3 of 3", { exact: true })).toBeVisible();
	await expect.poll(() => calls.at(-1)).toBe("play /two.mp4");
	await userEvent.keyboard("{Escape}");
	await expect.element(dialog).not.toBeInTheDocument();
	play.mockRestore();
	pause.mockRestore();
});
