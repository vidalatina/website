import sizes from "@/data/photo-sizes.json";

const known = sizes as Record<string, number[]>;

/**
 * The smaller copies of a picture, for an `<img>`: spread the result next to `src`. `shown` is the width the
 * picture takes on the page, in the form of the `sizes` attribute, such as "(min-width: 640px) 33vw, 50vw".
 * A picture without copies (one uploaded in the dashboard) gets nothing and loads from its `src`.
 * The copies are made by scripts/size-photos.ts.
 */
export function sizedPhoto(src: string | undefined, shown = "100vw"): { srcSet?: string; sizes?: string } {
	const widths = src ? known[src] : undefined;
	if (!src || !widths?.length) return {};
	const base = src.replace(/^\/(photos|flyers)\//, "/sized/$1/").replace(/\.jpe?g$/i, "");
	return { srcSet: widths.map((width) => `${base}-${width}.webp ${width}w`).join(", "), sizes: shown };
}

/** The same for an Astro template, where the attribute is spelled `srcset`. */
export function sizedPhotoAttrs(src: string | undefined, shown?: string): { srcset?: string; sizes?: string } {
	const { srcSet, sizes: value } = sizedPhoto(src, shown);
	return srcSet ? { srcset: srcSet, sizes: value } : {};
}
