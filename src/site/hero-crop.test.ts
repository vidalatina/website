import { expect, test } from "vitest";
import { phoneHero, phoneHeroCrop } from "./hero-crop";

// The painting: 1824 × 1376.
test("a phone up to 400 pixels wide shows the same band of the painting, about a third of it", () => {
	expect(phoneHeroCrop(1824, 1376, 400)).toEqual({ left: 528, top: 257, width: 768, height: 999 });
	expect(phoneHeroCrop(1824, 1376, 360)).toEqual(phoneHeroCrop(1824, 1376, 400));
});

test("a wider phone shows a wider strip about the middle, the same height", () => {
	const crop = phoneHeroCrop(1824, 1376, 640);
	expect(crop).toEqual({ left: 298, top: 257, width: 1228, height: 999 });
});

test("the part shown is what the zoomed picture shows, on every phone width", () => {
	const { zoom, zoomY, heightPerWidth, highest } = phoneHero;
	for (let screen = 320; screen <= 640; screen += 8) {
		const crop = phoneHeroCrop(1824, 1376, screen);
		const box = Math.min(screen * heightPerWidth, highest);
		const scale = box / 1376; // screen pixels per picture pixel before the zoom
		const shown = { width: screen / zoom / scale, top: (box * zoomY * (1 - 1 / zoom)) / scale, height: box / zoom / scale };
		expect(crop?.width).toBeGreaterThanOrEqual(shown.width);
		expect(crop?.top).toBeLessThanOrEqual(shown.top);
		expect((crop?.top ?? 0) + (crop?.height ?? 0)).toBeGreaterThanOrEqual(shown.top + shown.height);
	}
});

test("a picture too narrow to fill the widest phone's box at its height loads whole", () => {
	expect(phoneHeroCrop(1200, 1200, 400)).toBeUndefined();
});
