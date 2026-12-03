import { describe, expect, it } from "vitest";
import dimensions from "./photo-dimensions.json";
import { flyers, photos, sizeOf } from "./photos";

const files: Record<string, number[] | undefined> = dimensions;

// A page keeps room for a picture from the size it is given, before the file arrives. A size of the wrong
// shape keeps the wrong room, and the page jumps when the picture comes in.
describe("the sizes of the site's pictures", () => {
	it.each([...photos, ...Object.values(flyers)].map((photo) => [photo.id, photo] as const))(
		"%s is given the shape of its file",
		(_, photo) => {
			const file = files[photo.src];
			expect(file, `${photo.src} is not in public/photos or public/flyers`).toBeDefined();
			if (!file) return;
			const [width = 0, height = 1] = file;
			expect(photo.width / photo.height).toBeCloseTo(width / height, 2);
		},
	);

	it("finds a picture's size by its address, for one saved without a size", () => {
		expect(sizeOf("/photos/anniversary-party.jpg")).toEqual({ width: 1279, height: 1600 });
		expect(sizeOf("/_emdash/api/media/file/upload.jpg")).toBeUndefined();
	});
});
