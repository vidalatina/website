/**
 * Makes smaller WebP copies of the pictures in public/photos and public/flyers, so a phone downloads a
 * picture near the size it shows instead of the full-size JPEG. Runs before `dev` and `build`.
 *
 * The copies go to public/sized (not committed: they are rebuilt from the originals), and the list of what
 * exists goes to src/data/photo-sizes.json, which `sizedPhoto()` in src/lib/photo-sizes.ts reads. A picture
 * that is not in that list, such as one uploaded in the dashboard, is shown as it is.
 *
 * The width and height of each original, as it is shown (turned upright), go to src/data/photo-dimensions.json,
 * for `sizeOf()` in src/data/photos.ts: a picture picked in the dashboard from the site's own files is saved
 * without a size, and a page must know a picture's shape before the file arrives.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = new URL("../public/", import.meta.url).pathname;
const steps = [480, 800, 1200, 1600];
const sizes: Record<string, number[]> = {};
const dimensions: Record<string, [number, number]> = {};
let made = 0;

for (const folder of ["photos", "flyers"]) {
	mkdirSync(join(root, "sized", folder), { recursive: true });
	for (const file of readdirSync(join(root, folder)).sort()) {
		const name = /^(.+)\.jpe?g$/i.exec(file)?.[1];
		if (!name) continue;
		const source = join(root, folder, file);
		const meta = await sharp(source).metadata();
		const full = meta.width ?? 0;
		// EXIF orientations 5 to 8 turn the picture on its side: shown, its width is the file's height.
		const upright = (meta.orientation ?? 1) >= 5;
		dimensions[`/${folder}/${file}`] = upright ? [meta.height ?? 0, full] : [full, meta.height ?? 0];
		// The steps below the picture's own width, then the picture at full width for the enlarged view.
		const widths = [...steps.filter((width) => width <= full * 0.9), full];
		sizes[`/${folder}/${file}`] = widths;
		for (const width of widths) {
			const target = join(root, "sized", folder, `${name}-${width}.webp`);
			if (existsSync(target) && statSync(target).mtimeMs >= statSync(source).mtimeMs) continue;
			await sharp(source).rotate().resize({ width }).webp({ quality: 78, effort: 5 }).toFile(target);
			made++;
		}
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
if (made) console.log(`Made ${made} smaller pictures in public/sized.`);
