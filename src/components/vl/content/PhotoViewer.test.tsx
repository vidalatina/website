import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { ZoomablePhoto } from "./PhotoViewer";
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

test("ZoomablePhoto with smallPrint opens the original with no smaller copies offered", async () => {
	const photo = photos.curtain;
	const screen = await render(
		<div style={{ width: 320 }}>
			<ZoomablePhoto lang="en" photo={photo} smallPrint />
		</div>,
	);
	await screen.getByRole("button", { name: `Enlarge photo: ${photo.alt.en}` }).click();

	const dialog = page.getByRole("dialog");
	await expect.element(dialog).toBeVisible();
	const img = dialog.getByRole("img", { name: photo.alt.en }).element() as HTMLImageElement;
	expect(img.getAttribute("srcset")).toBeNull();
	expect(img.decoding).toBe("sync");
	expect(dialog.element().className).toContain("vl-small-print");
});
