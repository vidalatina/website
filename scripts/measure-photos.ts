/**
 * Writes the width and height of each picture in public/photos and public/flyers, as it is shown (turned
 * upright), to src/data/photo-dimensions.json. Run it after adding, replacing or removing a picture:
 *
 *   bun scripts/measure-photos.ts
 *
 * A test (src/data/photos.test.ts) fails until the list matches the files.
 *
 * The list is read by `sizeOf()` in src/data/photos.ts (a picture picked in the dashboard from the site's own
 * files is saved without a size, and a page must know a picture's shape before the file arrives) and by
 * `sizedPhoto()` in src/lib/photo-sizes.ts, which offers Cloudflare's smaller copies up to that width.
 */
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = new URL("../public/", import.meta.url).pathname;
const dimensions: Record<string, [number, number]> = {};

for (const folder of ["photos", "flyers"]) {
	for (const file of readdirSync(join(root, folder)).sort()) {
		if (!/\.jpe?g$/i.test(file)) continue;
		const { width = 0, height = 0, orientation = 1 } = await sharp(join(root, folder, file)).metadata();
		// EXIF orientations 5 to 8 turn the picture on its side: shown, its width is the file's height.
		dimensions[`/${folder}/${file}`] = orientation >= 5 ? [height, width] : [width, height];
	}
}

writeFileSync(new URL("../src/data/photo-dimensions.json", import.meta.url), `${JSON.stringify(dimensions, null, "\t")}\n`);
