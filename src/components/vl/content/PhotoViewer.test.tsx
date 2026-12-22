import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { videoStill } from "@/lib/photo-sizes";
import { VideoTile, ZoomablePhoto } from "./PhotoViewer";
import { photos } from "./test-fixtures";

test("ZoomablePhoto opens one image full size, with zoom controls and no paging, and gives focus back", async () => {
	const photo = photos.curtain;
	const screen = await render(
		<div style={{ width: 320 }}>
			<ZoomablePhoto lang="en" photo={photo} viewTransition={false} />
		</div>,
	);
	const trigger = screen.getByRole("button", { name: `Enlarge photo: ${photo.alt.en}` });
	await trigger.click();

	const dialog = page.getByRole("dialog");
	await expect.element(dialog).toHaveAccessibleName(photo.alt.en);
	await expect.element(dialog.getByRole("button", { name: "Zoom in" })).toBeVisible();
	expect(dialog.getByRole("button", { name: "Next photo" }).elements()).toHaveLength(0);

	await userEvent.keyboard("{Escape}");
	await expect.element(dialog).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
});

test("small print keeps responsive previews but opens the original without resized copies", async () => {
	vi.stubEnv("DEV", false);
	try {
		const photo = photos.curtain;
		const screen = await render(<ZoomablePhoto lang="en" photo={photo} smallPrint />);
		const trigger = screen.getByRole("button", { name: `Enlarge photo: ${photo.alt.en}` });
		await expect.element(trigger.getByRole("img")).toHaveAttribute("srcset");
		await trigger.click();

		const dialog = page.getByRole("dialog");
		const image = dialog.getByRole("img");
		await expect.element(image).toHaveAttribute("src", photo.src);
		await expect.element(image).not.toHaveAttribute("srcset");
		await expect.element(image).not.toHaveAttribute("sizes");
		await userEvent.keyboard("{Escape}");
		await expect.element(dialog).not.toBeInTheDocument();
	} finally {
		vi.unstubAllEnvs();
	}
});

test("a video tile loads no video until pressed, then plays it in the viewer without zoom, and gives focus back", async () => {
	const clip = { id: "clip", video: "/party.mp4", poster: photos.room.src, width: 854, height: 480, caption: "Karaoke" };
	const screen = await render(
		<div style={{ width: 320 }}>
			<VideoTile lang="en" clip={clip} viewTransition={false} />
		</div>,
	);
	expect(document.querySelector("video")).toBeNull();
	const tile = screen.getByRole("button", { name: "Play video: Karaoke" });
	expect(tile.element().getBoundingClientRect().height).toBeCloseTo((320 * 480) / 854, 0);
	await tile.click();

	const dialog = page.getByRole("dialog");
	await expect.element(dialog).toHaveAccessibleName("Karaoke");
	const video = dialog.getByLabelText("Karaoke", { exact: true }).element();
	expect(video).toBeInstanceOf(HTMLVideoElement);
	expect(video.getAttribute("src")).toBe(clip.video);
	expect(video.hasAttribute("controls")).toBe(true);
	const box = video.getBoundingClientRect();
	expect(box.width).toBeGreaterThan(320);
	expect(box.width / box.height).toBeCloseTo(854 / 480, 1);
	expect(dialog.getByRole("button", { name: "Zoom in" }).elements()).toHaveLength(0);

	await userEvent.keyboard("{Escape}");
	await expect.element(dialog).not.toBeInTheDocument();
	expect(document.querySelector("video")).toBeNull();
	await expect.element(tile).toHaveFocus();
});

test("an uploaded video gets a still from Cloudflare; another address and the dev server get none", () => {
	const src = "/_emdash/api/media/file/01ABC.mp4";
	expect(videoStill(src)).toBeUndefined();
	vi.stubEnv("DEV", false);
	try {
		expect(videoStill(src)).toBe(`/cdn-cgi/media/mode=frame,time=1s,width=1280,fit=scale-down,format=jpg/https://vidalatinajapan.com${src}`);
		expect(videoStill("https://example.com/a.mp4")).toBeUndefined();
	} finally {
		vi.unstubAllEnvs();
	}
});
