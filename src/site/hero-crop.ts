import type { Crop } from "@/lib/photo-sizes";

/**
 * How the home page draws its opening picture on a phone (up to 640 pixels wide): in a box `min(130vw, 520px)`
 * high, filled at the box's height (`object-cover`), then enlarged `zoom` times about a point `zoomY` of the way
 * down. Home.astro's classes say the same; change both together.
 */
export const phoneHero = { zoom: 1.38, zoomY: 0.68, widest: 640, heightPerWidth: 1.3, highest: 520 } as const;

/**
 * The part of the opening picture a phone `screen` pixels wide shows, in the picture's pixels. The box keeps
 * the picture's full height, so every phone shows the same band from top to bottom, and a wider phone a wider
 * strip about the middle. The part is cut at the picture's own resolution, so it is exactly as sharp as the
 * whole picture enlarged, for about a third of its size. Undefined for a picture too narrow to fill the box at
 * its height on the widest phone: that one is filled at its width instead, and loads whole.
 */
export function phoneHeroCrop(width: number, height: number, screen: number): Crop | undefined {
	const { zoom, zoomY, widest, heightPerWidth, highest } = phoneHero;
	const boxHigh = (w: number) => Math.min(w * heightPerWidth, highest);
	if (width / height < widest / boxHigh(widest)) return undefined;
	const shownWide = Math.min(width, Math.ceil(((screen / zoom) * height) / boxHigh(screen)));
	const top = Math.floor(height * zoomY * (1 - 1 / zoom));
	return {
		left: Math.floor((width - shownWide) / 2),
		top,
		width: shownWide,
		height: Math.min(height - top, Math.ceil(height / zoom) + 1),
	};
}
