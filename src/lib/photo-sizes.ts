import sizes from "@/data/photo-sizes.json";

const known = sizes as Record<string, number[]>;

/** A picture uploaded in the dashboard is served from here; EmDash's image endpoint makes smaller copies of it. */
const uploaded = /^\/_emdash\/api\/media\/file\/[A-Za-z0-9._-]+$/;
/** The widths asked of the endpoint. Each one is a copy Cloudflare makes once a month, so they are few. */
const uploadedWidths = [480, 800, 1200, 1600];

/**
 * The smaller copies of a picture, for an `<img>`: spread the result next to `src`. `shown` is the width the
 * picture takes on the page, in the form of the `sizes` attribute, such as "(min-width: 640px) 33vw, 50vw".
 *
 * The site's own pictures have copies made by scripts/size-photos.ts. A picture uploaded in the dashboard (an
 * event's flyer, a post's cover, a replaced photo) gets them from EmDash's image endpoint (`/_image`), which
 * resizes with Cloudflare's Images binding; for that, pass the picture's own `width`, so no copy is asked
 * for that would be larger than the picture. Without it, or for any other address, the picture loads from
 * its `src` alone. The endpoint answers with the original when it cannot resize, so a copy never breaks.
 */
export function sizedPhoto(src: string | undefined, shown = "100vw", width?: number): { srcSet?: string; sizes?: string } {
	if (!src) return {};
	if (uploaded.test(src)) {
		const smaller = width ? uploadedWidths.filter((w) => w < width) : [];
		if (!smaller.length || !width) return {};
		// Written the way the endpoint spells its own addresses, so it answers at once instead of redirecting.
		const copy = (w: number) => `/_image?${new URLSearchParams([["href", src], ["w", String(w)], ["f", "webp"]])}`;
		return { srcSet: [...smaller.map((w) => `${copy(w)} ${w}w`), `${src} ${width}w`].join(", "), sizes: shown };
	}
	const widths = known[src];
	if (!widths?.length) return {};
	const base = src.replace(/^\/(photos|flyers)\//, "/sized/$1/").replace(/\.jpe?g$/i, "");
	return { srcSet: widths.map((width) => `${base}-${width}.webp ${width}w`).join(", "), sizes: shown };
}

/** The same for an Astro template, where the attribute is spelled `srcset`. */
export function sizedPhotoAttrs(src: string | undefined, shown?: string, width?: number): { srcset?: string; sizes?: string } {
	const { srcSet, sizes: value } = sizedPhoto(src, shown, width);
	return srcSet ? { srcset: srcSet, sizes: value } : {};
}
