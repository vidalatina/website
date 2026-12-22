import { expect, test } from "vitest";
import { groupMedia } from "./block";

const words = { _type: "block", _key: "t", children: [] };
const image = (key: string, more = {}) => ({ _type: "image", _key: key, asset: { _ref: key, url: `/${key}.jpg` }, width: 1600, height: 900, alt: key, ...more });
const video = (key: string, asset = {}) => ({ _type: "video", _key: key, asset: { _ref: key, url: `/${key}.mp4`, ...asset }, width: 1920, height: 1080, caption: key });
const gallery = { _type: "gallery", _key: "g", columns: 2, images: [image("a"), image("b")] };

const ids = (body: unknown[]) =>
	groupMedia(body).map((b) => {
		const block = b as { _type: string; _key: string; media?: { id: string }[] };
		return block.media ? block.media.map((m) => m.id).join(" ") : block._key;
	});

test("photos and videos that follow each other become one grid, in order", () => {
	expect(ids([words, video("v1"), image("i2"), video("v3"), words, image("i4"), image("i5")])).toEqual(["t", "v1 i2 v3", "t", "i4 i5"]);
});

test("a photo, video or gallery alone between texts stays the block it is", () => {
	const body = [words, image("i"), words, video("v"), words, gallery];
	expect(groupMedia(body)).toEqual(body);
});

test("a video next to a gallery joins it and keeps the gallery's columns", () => {
	expect(ids([video("v"), gallery])).toEqual(["v g-a g-b"]);
	expect(groupMedia([video("v"), gallery])[0]).toMatchObject({ columns: 2 });
});

test("a linked picture, a provider's video and an empty block are left out of a grid", () => {
	const body = [image("i", { link: { href: "/lessons" } }), video("s", { provider: "cloudflare-stream" }), { _type: "video", _key: "e" }, image("j")];
	expect(groupMedia(body)).toEqual(body);
});
