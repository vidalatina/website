import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { VideoEmbed } from "./VideoEmbed";
import { shoot } from "./test-fixtures";

test("VideoEmbed loads the YouTube player only after play is pressed", async () => {
	const screen = await render(
		<div className="max-w-3xl">
			<VideoEmbed lang="en" youtubeId="abc123XYZ" title="Lenny and Mio, bachata" />
		</div>,
	);
	expect(screen.container.querySelector("iframe")).toBeNull();
	const play = screen.getByRole("button", { name: "Play video: Lenny and Mio, bachata" });
	await expect.element(play).toBeVisible();
	const poster = screen.container.querySelector("img")!;
	expect(poster.getAttribute("src")).toBe("https://i.ytimg.com/vi/abc123XYZ/hqdefault.jpg");
	expect(poster.getAttribute("alt")).toBe("");
	await shoot("video-poster", screen.container);

	(play.element() as HTMLElement).focus();
	await userEvent.keyboard("{Enter}");
	const frame = screen.container.querySelector("iframe");
	expect(frame).not.toBeNull();
	expect(frame!.src).toBe("https://www.youtube-nocookie.com/embed/abc123XYZ?autoplay=1&rel=0");
	expect(frame!.title).toBe("Lenny and Mio, bachata");
	expect(document.activeElement).toBe(frame);
});

test("VideoEmbed names the play button in Japanese by default", async () => {
	const screen = await render(<VideoEmbed youtubeId="abc" title="サルサの即興" />);
	await expect.element(screen.getByRole("button", { name: "動画を再生：サルサの即興" })).toBeVisible();
});
