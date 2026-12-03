/**
 * Measures the pictures in public/photos and public/flyers. Runs before `dev` and `build`; a picture added or
 * replaced is measured on the next run.
 *
 * Phones get a smaller copy of each picture from Cloudflare's Image Transformations (`/cdn-cgi/image/…`, see
 * src/lib/photo-sizes.ts), made on the first request for it and kept by Cloudflare. src/data/photo-sizes.json
 * lists the widths offered for each picture: the steps below its own width, then its own width for the
 * enlarged view. A picture that is not in that list, such as one uploaded in the dashboard, is not offered
 * these copies.
 *
 * The width and height of each original, as it is shown (turned upright), go to src/data/photo-dimensions.json,
 * for `sizeOf()` in src/data/photos.ts: a picture picked in the dashboard from the site's own files is saved
 * without a size, and a page must know a picture's shape before the file arrives.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = new URL("../public/", import.meta.url).pathname;
const steps = [480, 800, 1200, 1600];
const sizes: Record<string, number[]> = {};
const dimensions: Record<string, [number, number]> = {};

for (const folder of ["photos", "flyers"]) {
	for (const file of readdirSync(join(root, folder)).sort()) {
		if (!/\.jpe?g$/i.test(file)) continue;
		const meta = await sharp(join(root, folder, file)).metadata();
		const full = meta.width ?? 0;
		// EXIF orientations 5 to 8 turn the picture on its side: shown, its width is the file's height.
		const upright = (meta.orientation ?? 1) >= 5;
		dimensions[`/${folder}/${file}`] = upright ? [meta.height ?? 0, full] : [full, meta.height ?? 0];
		sizes[`/${folder}/${file}`] = [...steps.filter((width) => width <= full * 0.9), full];
	}
}

/** Writes a list only when it changed, so a build does not touch a file it leaves the same. */
function save(name: string, data: unknown) {
	const list = new URL(`../src/data/${name}`, import.meta.url);
	const json = `${JSON.stringify(data, null, "\t")}\n`;
	if (!existsSync(list) || readFileSync(list, "utf8") !== json) writeFileSync(list, json);
}
save("photo-sizes.json", sizes);
save("photo-dimensions.json", dimensions);
