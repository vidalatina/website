/**
 * Properties of the smaller copies offered for a picture (photo-sizes.ts).
 *
 * Each copy of an uploaded picture costs one of Cloudflare's 5,000 resizes a month, and a copy wider than
 * the picture is wasted: none is asked for, and an address that is not a picture of the site gets none.
 */
import fc from "fast-check";
import { beforeAll, describe, test, vi } from "vitest";
import dimensions from "@/data/photo-dimensions.json";
import { sizedPhoto } from "@/lib/photo-sizes";

// As built for the live site: `astro dev` (and so a test) offers the site's pictures no copies.
beforeAll(() => {
	vi.stubEnv("DEV", false);
	return () => vi.unstubAllEnvs();
});

const widthsOf = (srcSet: string) => srcSet.split(", ").map((part) => Number(/ (\d+)w$/.exec(part)?.[1]));

describe("sizedPhoto", () => {
	const uploaded = fc.stringMatching(/^[A-Za-z0-9._-]{1,20}$/).map((key) => `/_emdash/api/media/file/${key}`);

	test("an uploaded picture gets copies only narrower than itself, then itself at its own width", () => {
		fc.assert(
			fc.property(uploaded, fc.integer({ min: 1, max: 6000 }), (src, width) => {
				const { srcSet } = sizedPhoto(src, "100vw", width);
				if (!srcSet) return width <= 480;
				const widths = widthsOf(srcSet);
				return widths.at(-1) === width && widths.slice(0, -1).every((w) => w < width) && srcSet.endsWith(`${src} ${width}w`);
			}),
		);
	});

	test("without its width, an uploaded picture loads from its own address alone", () => {
		fc.assert(fc.property(uploaded, (src) => sizedPhoto(src).srcSet === undefined));
	});

	test("an address that is neither the site's picture nor an upload gets no copies", () => {
		const known = new Set(Object.keys(dimensions));
		fc.assert(
			fc.property(fc.webUrl(), fc.integer({ min: 1, max: 6000 }), (src, width) => known.has(src) || sizedPhoto(src, "100vw", width).srcSet === undefined),
		);
	});

	test("the site's own pictures list each copy once, narrowest first, the picture's own width last", () => {
		const measured = dimensions as Record<string, number[]>;
		fc.assert(
			fc.property(fc.constantFrom(...Object.keys(measured)), (src) => {
				const { srcSet } = sizedPhoto(src);
				if (!srcSet) return false;
				const widths = widthsOf(srcSet);
				return widths.at(-1) === measured[src]?.[0] && widths.every((w, i) => i === 0 || w > (widths[i - 1] ?? 0));
			}),
		);
	});
});
