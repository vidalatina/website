import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import type { CSSProperties } from "react";
import type { Clip, Lang, Photo } from "@/data/types";
import { usePhotoInUrl } from "@/lib/photo-in-url";
import { isClip, PhotoViewer, PlayMark } from "./PhotoViewer";
import { strings } from "./strings";

export interface PhotoGalleryProps {
	lang: Lang;
	/** Videos among them show their still picture with a play button. */
	photos: (Photo | Clip)[];
	title?: string;
	id?: string;
	/** Tiles shown in the grid. Photos past it stay in the viewer, behind a "+N" on the last tile. */
	limit?: number;
	/** Morph the thumbnail into the viewer. Tests turn it off: the morph crashes headless Chromium inside the Vitest frame. */
	morph?: boolean;
	/**
	 * Set for a news post's gallery: every photo, cropped square, in this many columns (two at most below 640px),
	 * as EmDash draws its gallery block. Without it, the home page's masonry of three or four columns.
	 */
	columns?: number;
	/** How wide a tile is on the page, in the form of the `sizes` attribute. */
	tileSizes?: string;
	/** The block's own spacing and width: the home page sets it in the page column (`shell`). */
	className?: string;
}

// Tiles keep the photo's own shape, held between 3:4 and 3:2 so one very tall or wide photo cannot dominate a column.
const tileRatio = (p: Photo | Clip) => Math.min(1.5, Math.max(0.75, p.width / p.height));

/** A column's width is this many rows of the grid, so a tile's height is a whole number of rows. */
const ROWS = 60;

interface Place {
	column: number;
	start: number;
	end: number;
}

/**
 * Where each tile goes in a masonry of `count` columns whose columns all end level.
 *
 * The photos read down each column, then on to the top of the next: the first column holds the first photos, the
 * last column ends with the last one (the one that shows "+N" when some are left out). Where one column ends and
 * the next begins is chosen to bring the columns' heights closest together (the least sum of their squares). What
 * difference is left is spread over every tile of a column, each a little taller or shorter than its photo, so no
 * single tile is stretched.
 */
function placeTiles(heights: number[], count: number): Place[] {
	const columns = Math.max(1, Math.min(count, heights.length));
	const n = heights.length;
	const prefix = heights.reduce<number[]>((sums, h) => [...sums, (sums.at(-1) ?? 0) + h], [0]);
	const run = (from: number, to: number) => (prefix[to] ?? 0) - (prefix[from] ?? 0);
	// best[k][j]: the least cost of the first j photos in k columns; start[k][j]: where its last column starts.
	const best = Array.from({ length: columns + 1 }, () => new Array<number>(n + 1).fill(Infinity));
	const start = Array.from({ length: columns + 1 }, () => new Array<number>(n + 1).fill(0));
	(best[0] ?? [])[0] = 0;
	// The cheapest place for the last of k columns, ending before photo j, to start.
	const cheapest = (k: number, j: number) => {
		let found = { cost: Infinity, at: k - 1 };
		for (let i = k - 1; i < j; i++) {
			const cost = (best[k - 1]?.[i] ?? Infinity) + run(i, j) ** 2;
			if (cost < found.cost) found = { cost, at: i };
		}
		return found;
	};
	for (let k = 1; k <= columns; k++) {
		for (let j = k; j <= n; j++) {
			const { cost, at } = cheapest(k, j);
			(best[k] ?? [])[j] = cost;
			(start[k] ?? [])[j] = at;
		}
	}
	const owner = new Array<number>(n).fill(0);
	const sums = new Array<number>(columns).fill(0);
	for (let k = columns, j = n; k > 0; k--) {
		const i = start[k]?.[j] ?? 0;
		for (let t = i; t < j; t++) owner[t] = k - 1;
		sums[k - 1] = run(i, j);
		j = i;
	}
	const total = Math.max(1, Math.round((sums.reduce((sum, h) => sum + h, 0) / columns) * ROWS));
	const places: Place[] = heights.map(() => ({ column: 1, start: 1, end: 2 }));
	for (let column = 0; column < columns; column++) {
		const mine = heights.map((_, i) => i).filter((i) => owner[i] === column);
		let above = 0;
		let start = 1;
		mine.forEach((i, n) => {
			above += heights[i] ?? 0;
			// The last tile of every column ends on the same row.
			const end = n === mine.length - 1 ? total + 1 : Math.max(start + 1, Math.round((above / (sums[column] || 1)) * total) + 1);
			places[i] = { column: column + 1, start, end };
			start = end;
		});
	}
	return places;
}

interface TileProps {
	photo: Photo | Clip;
	lang: Lang;
	/** Photos left out of the grid: shown as "+N" over this tile, which then is the last. */
	more: number;
	sizes: string;
	className: string;
}

/** One photo of the grid: opens the viewer on it. */
function Tile({ photo: p, lang, more, sizes, className }: TileProps) {
	const s = strings[lang];
	const last = more > 0;
	const clip = isClip(p);
	const src = clip ? p.poster : p.src;
	const name = clip ? (p.caption ? `${s.playVideo}: ${p.caption}` : s.playVideo) : p.alt[lang];
	return (
		<Lightbox.Trigger
			itemId={p.id}
			// Closing the viewer on a photo that has no tile shrinks it into this one, which shows a
			// different photo under the "+N": the two are dissolved into each other.
			// A video has moved on from its still picture by then.
			crossfade={last ? "both" : clip ? "close" : undefined}
			aria-label={last ? `${name} (${s.morePhotos(more)})` : clip ? name : undefined}
			className={`group focus-visible:ring-ring bg-card relative block size-full scroll-my-24 overflow-hidden focus-visible:ring-[3px] focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none ${className}`}
		>
			{({ imageRef }) => (
				<>
					{src ? (
						<img
							ref={imageRef}
							src={src}
							{...sizedPhoto(src, sizes, p.width)}
							width={p.width}
							height={p.height}
							alt={clip ? "" : p.alt[lang]}
							loading="lazy"
							draggable={false}
							// Its tile's corners, not the rounding a post's text gives every picture (`.vl-prose img`).
							className="absolute inset-0 size-full rounded-[inherit] object-cover"
						/>
					) : null}
					{clip && !last ? <PlayMark className="size-12 sm:size-14" /> : null}
					{last ? (
						<span
							aria-hidden="true"
							className="bg-background/55 font-display text-cream absolute inset-0 grid place-items-center text-4xl tabular-nums sm:text-6xl"
						>
							+{more}
						</span>
					) : null}
				</>
			)}
		</Lightbox.Trigger>
	);
}

export function PhotoGallery({
	lang,
	photos,
	title,
	id,
	limit = 12,
	morph = true,
	columns,
	tileSizes = "(min-width: 1060px) 250px, (min-width: 1024px) 25vw, 33vw",
	className,
}: PhotoGalleryProps) {
	const s = strings[lang];
	const total = photos.length;
	const label = photos.some(isClip) ? s.mixedLabel : s.galleryLabel;
	const shown = columns ? photos : photos.slice(0, Math.max(1, limit));
	const more = total - shown.length;
	const moreOn = (i: number) => (i === shown.length - 1 ? more : 0);
	const heights = shown.map((p) => 1 / tileRatio(p));
	const narrow = placeTiles(heights, 3);
	const wide = placeTiles(heights, 4);
	const inUrl = usePhotoInUrl(photos.map((p) => p.id));

	return (
		<section id={id} lang={lang} data-photos={photos.map((p) => p.id).join(" ")} aria-label={title ? undefined : label} className={className}>
			{title ? (
				<h2 className="font-display mb-10 text-4xl leading-[1.05] text-balance sm:text-6xl">{title}</h2>
			) : null}
			<Lightbox.Root
				{...inUrl}
				loop
				morphTo="closest"
				viewTransition={morph}
				awaitImageDecode={false}
				scrollTriggerIntoView={[
					{ type: "onOpenComplete", behavior: "instant", block: "nearest" },
					{ type: "onClose", behavior: "instant", block: "nearest" },
				]}
			>
				{columns ? (
					<ul
						role="list"
						style={{ "--many": columns, "--few": Math.min(2, columns) } as CSSProperties}
						className="m-0 grid list-none grid-cols-[repeat(var(--few),minmax(0,1fr))] gap-2 p-0 sm:grid-cols-[repeat(var(--many),minmax(0,1fr))]"
					>
						{shown.map((p) => (
							// `mt-0`: a post's text puts space between list items (`.vl-prose li + li`).
							<li key={p.id} className="mt-0 aspect-square min-w-0">
								<Tile photo={p} lang={lang} more={0} sizes={tileSizes} className="rounded-lg" />
							</li>
						))}
					</ul>
				) : (
					<>
						{/*
						  Three columns on a phone and a tablet, four from 1024px, every column ending level. The tiles
						  stay in the photos' order in the page; each is told its column and its rows for both layouts.
						  A row is a sixtieth of a column's width (`cqw` is the width of this block), and the space
						  between tiles is padding inside each cell, so a tile's height follows its width at any size.
						*/}
						<div className="@container">
							<ul
								role="list"
								className="-m-1 grid list-none grid-cols-3 [grid-auto-rows:calc((100cqw+8px)/180)] p-0 sm:-m-1.5 sm:[grid-auto-rows:calc((100cqw+12px)/180)] lg:grid-cols-4 lg:[grid-auto-rows:calc((100cqw+12px)/240)]"
							>
								{shown.map((p, i) => {
									const three = narrow[i];
									const four = wide[i];
									return (
										<li
											key={p.id}
											style={
												{
													"--c3": three?.column,
													"--s3": three?.start,
													"--e3": three?.end,
													"--c4": four?.column,
													"--s4": four?.start,
													"--e4": four?.end,
												} as CSSProperties
											}
											className="col-start-(--c3) row-start-(--s3) row-end-(--e3) min-h-0 min-w-0 p-1 sm:p-1.5 lg:col-start-(--c4) lg:row-start-(--s4) lg:row-end-(--e4)"
										>
											<Tile photo={p} lang={lang} more={moreOn(i)} sizes={tileSizes} className="rounded-xl sm:rounded-2xl" />
										</li>
									);
								})}
							</ul>
						</div>
					</>
				)}

				<PhotoViewer lang={lang} photos={photos} label={title ?? label} />
			</Lightbox.Root>
		</section>
	);
}
