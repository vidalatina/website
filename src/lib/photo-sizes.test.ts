import { beforeAll, expect, test, vi } from "vitest";
import { sizedPhoto, sizedPhotoAttrs } from "./photo-sizes";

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

test("an uploaded picture gets copies from the image endpoint, none larger than itself, and itself last", () => {
	const { srcSet, sizes } = sizedPhoto(upload, "100vw", 1400);
	expect(srcSet?.split(", ")).toEqual([
		"/_image?href=%2F_emdash%2Fapi%2Fmedia%2Ffile%2F01HXK5MZSN.jpg&w=480&f=webp 480w",
		"/_image?href=%2F_emdash%2Fapi%2Fmedia%2Ffile%2F01HXK5MZSN.jpg&w=800&f=webp 800w",
		"/_image?href=%2F_emdash%2Fapi%2Fmedia%2Ffile%2F01HXK5MZSN.jpg&w=1200&f=webp 1200w",
		`${upload} 1400w`,
	]);
	expect(sizes).toBe("100vw");
	expect(sizedPhotoAttrs(upload, "100vw", 1400).srcset).toBe(srcSet);
});

test("a small upload, one of unknown width and a picture from elsewhere load from their address alone", () => {
	expect(sizedPhoto(upload, "100vw", 400)).toEqual({});
	expect(sizedPhoto(upload)).toEqual({});
	expect(sizedPhoto("https://example.com/a.jpg", "100vw", 2000)).toEqual({});
	expect(sizedPhoto(undefined)).toEqual({});
});
