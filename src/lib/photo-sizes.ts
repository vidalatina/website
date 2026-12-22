import dimensions from "@/data/photo-dimensions.json";
import { siteOrigin } from "@/lib/site-origin";

const measured: Record<string, number[] | undefined> = dimensions;
/**
 * The widths of the smaller copies, below each picture's own width. Each different copy is one of the 5,000 a
 * month Cloudflare makes for free, so they are few.
 */
const steps = [480, 800, 1200, 1600];

/** A picture uploaded in the dashboard is served from here. */
const uploaded = /^\/_emdash\/api\/media\/file\/[A-Za-z0-9._-]+$/;
/** A copy of a picture on the site, `width` pixels wide, from Cloudflare's Image Transformations. */
const transformed = (src: string, width: number) => `/cdn-cgi/image/width=${width},quality=78,format=auto${src}`;

/**
 * The smaller copies of a picture, for an `<img>`: spread the result next to `src`. `shown` is the width the
 * picture takes on the page, in the form of the `sizes` attribute, such as "(min-width: 640px) 33vw, 50vw".
 *
 * Every copy comes from Cloudflare's Image Transformations: the address asks for a width, Cloudflare makes
 * that copy on the first request, keeps it, and sends each browser the best format it takes (AVIF, WebP, or
 * JPEG). `astro dev` has no such service, so there a picture loads from its `src` alone.
 *
 * The site's own pictures (measured by scripts/measure-photos.ts) are offered the steps below their own width,
 * then their own width for the enlarged view. A picture uploaded in the dashboard (an event's flyer, a post's
 * cover, a replaced photo) is offered the same, from its own width passed as `width`: without it the picture
 * loads from its `src` alone. Any other address does too. A picture in a news post's rich text is drawn by
 * EmDash, through Astro's image service, which the adapter points at the same Image Transformations
 * (`imageService: "cloudflare"` in astro.config.mjs).
 */
export function sizedPhoto(src: string | undefined, shown = "100vw", width?: number): { srcSet?: string; sizes?: string } {
	const full = !src ? undefined : uploaded.test(src) ? width : measured[src]?.[0];
	if (!src || !full || import.meta.env.DEV) return {};
	const widths = [...steps.filter((step) => step <= full * 0.9), full];
	// A picture too narrow for any smaller copy loads from its `src`.
	if (widths.length < 2) return {};
	return { srcSet: widths.map((width) => `${transformed(src, width)} ${width}w`).join(", "), sizes: shown };
}

/** A part of a picture, in the picture's own pixels. */
export interface Crop {
	left: number;
	top: number;
	width: number;
	height: number;
}

/**
 * A part of a picture at its own resolution, cut by Cloudflare's Image Transformations: for a picture of which a
 * page shows only a part, so that a phone loads that part alone. As with `sizedPhoto`, only the site's own
 * pictures and uploaded ones, and nothing under `astro dev`.
 */
export function croppedPhoto(src: string | undefined, crop: Crop): string | undefined {
	if (!src || import.meta.env.DEV || !(uploaded.test(src) || measured[src])) return undefined;
	const { left, top, width, height } = crop;
	return `/cdn-cgi/image/trim.left=${left},trim.top=${top},trim.width=${width},trim.height=${height},quality=78,format=auto${src}`;
}

/**
 * A still picture of a video uploaded in the dashboard, taken one second in (the first frame is often black) by
 * Cloudflare's Media Transformations. It counts as one of the month's 5,000 free copies. Cloudflare takes videos
 * under 100 MB and 10 minutes. Nothing under `astro dev`, which has no such service, or for any other address.
 */
export function videoStill(src: string): string | undefined {
	if (import.meta.env.DEV || !uploaded.test(src)) return undefined;
	return `/cdn-cgi/media/mode=frame,time=1s,width=1280,fit=scale-down,format=jpg/${siteOrigin}${src}`;
}

/** `sizedPhoto` for an Astro template, where the attribute is spelled `srcset`. */
export function sizedPhotoAttrs(src: string | undefined, shown?: string, width?: number): { srcset?: string; sizes?: string } {
	const { srcSet, sizes: value } = sizedPhoto(src, shown, width);
	return srcSet ? { srcset: srcSet, sizes: value } : {};
}
