import type { Clip, Photo } from "@/data/types";
import { videoStill } from "@/lib/photo-sizes";

// Readers for a rich-text block's fields, which arrive as the editor saved them: any may be missing or of another type.
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const text = (value: unknown) => (typeof value === "string" && value ? value : undefined);
const size = (value: unknown) => (typeof value === "number" && value > 0 ? value : undefined);

/** A photo from an image block, or from one picture of a gallery block. */
function photoOf(image: unknown, id: string): Photo[] {
	if (!isRecord(image) || !isRecord(image.asset)) return [];
	const ref = text(image.asset._ref);
	// A picture uploaded in the dashboard: `url` is its file with the extension; the id alone also finds it.
	const src = text(image.asset.url) ?? (ref ? `/_emdash/api/media/file/${ref}` : undefined);
	if (!src) return [];
	const width = size(image.width);
	const height = size(image.height);
	const alt = text(image.alt) ?? "";
	const caption = text(image.caption);
	return [
		{
			id,
			src,
			// The editor saves each photo's size from the media library. Without one, a landscape shape.
			...(width && height ? { width, height } : { width: 1600, height: 1200 }),
			// The post is written in one language: its descriptions serve either page.
			alt: { ja: alt, en: alt },
			...(caption ? { caption } : {}),
		},
	];
}

/** The video of a block that names a file of the media library; a provider's (Cloudflare Stream) is EmDash's to draw. */
function clipOf(block: Record<string, unknown>, id: string): Clip[] {
	const asset = isRecord(block.asset) ? block.asset : {};
	const video = text(asset.url);
	const provider = text(asset.provider);
	if (!video || (provider && provider !== "local")) return [];
	const width = size(block.width);
	const height = size(block.height);
	const poster = videoStill(video);
	const caption = text(block.caption);
	return [
		{
			id,
			video,
			...(poster ? { poster } : {}),
			// The editor saves the video's size from the media library. Without one, a landscape shape.
			...(width && height ? { width, height } : { width: 1280, height: 720 }),
			...(caption ? { caption } : {}),
		},
	];
}

/**
 * The photos and videos of an image, video or gallery block; none for any other. Their ids are unique on the page,
 * should the same picture be in it twice: they name what is open in the address (`?photo=`).
 */
export function mediaOf(block: unknown): (Photo | Clip)[] {
	if (!isRecord(block)) return [];
	const key = text(block._key) ?? "media";
	if (block._type === "video") return clipOf(block, key);
	if (block._type === "image") return photoOf(block, key);
	if (block._type !== "gallery" || !Array.isArray(block.images)) return [];
	return block.images.flatMap((image: unknown, i) => photoOf(image, `${key}-${(isRecord(image) && text(image._key)) || i}`));
}

/** The editor's "Columns" of a gallery block, if it is set. */
export const columnsOf = (block: unknown) =>
	isRecord(block) && typeof block.columns === "number" && block.columns >= 1 ? Math.min(6, Math.round(block.columns)) : undefined;

/** What `groupMedia` puts in place of blocks that follow each other. */
export interface MediaGroup {
	_type: "mediaGroup";
	_key: string;
	media: (Photo | Clip)[];
	columns?: number;
}

// A picture that is a link keeps leading where it leads: in a grid, a press opens the viewer.
const groups = (block: unknown) => mediaOf(block).length > 0 && !(isRecord(block) && block.link);

/**
 * A post's blocks, with photos and videos that follow each other drawn as one grid, whose viewer goes from one to the
 * next. EmDash's gallery block holds pictures only, so an editor adds a video next to it, or among pictures. A picture
 * or video with text on both sides stays as it is, full width. For showing alone: never save the result.
 */
export function groupMedia(body: readonly unknown[]): unknown[] {
	const runs: unknown[][] = [];
	for (const block of body) {
		const last = runs.at(-1);
		if (last && groups(last[0]) && groups(block)) last.push(block);
		else runs.push([block]);
	}
	return runs.flatMap((run): unknown[] => {
		if (run.length < 2) return run;
		const media = run.flatMap(mediaOf);
		const columns = run.map(columnsOf).find((n) => n !== undefined);
		const group: MediaGroup = { _type: "mediaGroup", _key: media[0]?.id ?? "media", media, ...(columns ? { columns } : {}) };
		return [group];
	});
}
