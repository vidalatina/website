import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { RoomPhotos } from "./RoomPhotos";
import { photos, shoot } from "./test-fixtures";

const six = [photos.room, photos.bar, photos.mio, photos.band, photos.room, photos.bar].map((photo, i) => ({ ...photo, id: `${photo.id}-${i}` }));

test("four tiles are shown, and the last says how many more photos there are", async () => {
	const screen = await render(<RoomPhotos lang="en" photos={six} label="Photos of the room" viewTransition={false} />);
	await expect.element(screen.getByRole("list", { name: "Photos of the room" })).toBeVisible();
	expect(screen.container.querySelectorAll("li")).toHaveLength(4);
	await expect.element(screen.getByRole("button", { name: `Enlarge photo: ${photos.band.alt.en} (2 more photos)` })).toBeVisible();
	expect(screen.container.querySelector("li:last-child span")?.textContent).toBe("+2");
	await shoot("room-photos-en", screen.container);
});

test("pressing a tile opens that photo full size, and the photos without a tile are in the viewer", async () => {
	const screen = await render(<RoomPhotos lang="ja" photos={six} label="会場の写真" viewTransition={false} />);
	await screen.getByRole("button", { name: `写真を拡大: ${photos.bar.alt.ja}` }).click();
	const viewer = screen.getByRole("dialog", { name: "会場の写真" });
	await expect.element(viewer).toBeVisible();
	await expect.element(viewer.getByText("6枚中2枚目")).toBeVisible();
	await userEvent.keyboard("{Escape}");
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

test("with four photos or fewer there is no count, and an odd one out takes the whole row", async () => {
	const screen = await render(<RoomPhotos lang="en" photos={six.slice(0, 3)} label="Photos of the room" viewTransition={false} />);
	expect(screen.container.querySelectorAll("li")).toHaveLength(3);
	expect(screen.container.querySelector("li span")).toBeNull();
	expect(screen.container.querySelector("li:last-child")?.className).toContain("col-span-2");
});
