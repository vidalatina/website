import { expect, test, vi } from "vitest";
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
