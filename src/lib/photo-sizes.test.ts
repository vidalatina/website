import { beforeAll, expect, test, vi } from "vitest";
import { croppedPhoto, sizedPhoto, sizedPhotoAttrs } from "./photo-sizes";

const upload = "/_emdash/api/media/file/01HXK5MZSN.jpg";

// As built for the live site: `astro dev` (and so a test) offers the site's pictures no copies.
beforeAll(() => {
	vi.stubEnv("DEV", false);
	return () => vi.unstubAllEnvs();
});

test("one of the site's own pictures gets copies from Cloudflare's Image Transformations", () => {
	const { srcSet, sizes } = sizedPhoto("/photos/hero-painting.jpg", "50vw");
	expect(srcSet).toContain("/cdn-cgi/image/width=480,quality=78,format=auto/photos/hero-painting.jpg 480w");
	expect(sizes).toBe("50vw");
});

test("an uploaded picture gets copies narrower than itself, then itself at its own width", () => {
	const copy = (w: number) => `/cdn-cgi/image/width=${w},quality=78,format=auto${upload}`;
	const { srcSet, sizes } = sizedPhoto(upload, "100vw", 1400);
	expect(srcSet?.split(", ")).toEqual([`${copy(480)} 480w`, `${copy(800)} 800w`, `${copy(1200)} 1200w`, `${copy(1400)} 1400w`]);
	expect(sizes).toBe("100vw");
	expect(sizedPhotoAttrs(upload, "100vw", 1400).srcset).toBe(srcSet);
});

test("a small upload, one of unknown width and a picture from elsewhere load from their address alone", () => {
	expect(sizedPhoto(upload, "100vw", 400)).toEqual({});
	expect(sizedPhoto(upload)).toEqual({});
	expect(sizedPhoto("https://example.com/a.jpg", "100vw", 2000)).toEqual({});
	expect(sizedPhoto(undefined)).toEqual({});
});

test("a part of the site's own or an uploaded picture is cut by Cloudflare; any other picture's is not", () => {
	const crop = { left: 528, top: 257, width: 768, height: 999 };
	expect(croppedPhoto("/photos/hero-painting.jpg", crop)).toBe(
		"/cdn-cgi/image/trim.left=528,trim.top=257,trim.width=768,trim.height=999,quality=78,format=auto/photos/hero-painting.jpg",
	);
	expect(croppedPhoto(upload, crop)).toContain(`quality=78,format=auto${upload}`);
	expect(croppedPhoto("https://example.com/a.jpg", crop)).toBeUndefined();
	expect(croppedPhoto(undefined, crop)).toBeUndefined();
});

test("small print in the viewer gets its own width at quality 90", () => {
	const { srcSet, sizes } = sizedPhoto(upload, "300vw", 3004, 90);
	expect(sizes).toBe("300vw");
	expect(srcSet).toContain(`/cdn-cgi/image/width=3004,quality=90,format=auto${upload} 3004w`);
});

test("a 6008px calendar offers copies between 1600px and its own width", () => {
	const { srcSet } = sizedPhoto(upload, "300vw", 6008, 90);
	for (const w of [2400, 3600, 4800, 6008]) {
		expect(srcSet).toContain(`/cdn-cgi/image/width=${w},quality=90,format=auto${upload} ${w}w`);
	}
});

test("small print in the viewer loads the original file, with no smaller copies offered", () => {
	expect(sizedPhoto(upload, undefined, 6008, undefined, true)).toEqual({});
});
