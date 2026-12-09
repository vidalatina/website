import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import type { CSSProperties } from "react";
import type { Lang, Photo } from "@/data/types";
import { usePhotoInUrl } from "@/lib/photo-in-url";
import { PhotoViewer } from "./PhotoViewer";
import { strings } from "./strings";

export interface PhotoGalleryProps {
	lang: Lang;
	photos: Photo[];
	title?: string;
	id?: string;
	/** Tiles shown in the grid. Photos past it stay in the viewer, behind a "+N" on the last tile. */
	limit?: number;
	/** Morph the thumbnail into the viewer. Tests turn it off: the morph crashes headless Chromium inside the Vitest frame. */
	morph?: boolean;
	/** How wide a tile is on the page, in the form of the `sizes` attribute. */
	tileSizes?: string;
	/** The block's own spacing and width: the home page sets it in the page column (`shell`). */
	className?: string;
}

// Tiles keep the photo's own shape, held between 3:4 and 3:2 so one very tall or wide photo cannot dominate a column.
const tileRatio = (p: Photo) => Math.min(1.5, Math.max(0.75, p.width / p.height));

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
 * The photos run from the top left to the bottom right: the first row is the first photos, in order, and the last
 * tile (the one that shows "+N" when some are left out) ends the last column. Each photo between goes to the
 * shortest column, the room for the last tile held in the last column from the start; then a tile is moved from
 * the tallest column to the shortest while that brings the two closer (never one of the first row or the last).
 * What difference is left is spread over every tile of a column, each a little taller or shorter than its photo,
 * so no single tile is stretched. Within a column the tiles keep the photos' order.
 */
function placeTiles(heights: number[], count: number): Place[] {
	const columns = Math.max(1, Math.min(count, heights.length));
	const last = heights.length - 1;
	const fixed = (i: number) => i < columns || i === last;
	const owner = heights.map((_, i) => (i < columns ? i : columns - 1));
	const sums = new Array<number>(columns).fill(0);
	heights.forEach((h, i) => {
		if (fixed(i)) sums[owner[i] ?? 0] = (sums[owner[i] ?? 0] ?? 0) + h;
	});
	for (let i = columns; i < last; i++) {
		const shortest = sums.indexOf(Math.min(...sums));
		owner[i] = shortest;
		sums[shortest] = (sums[shortest] ?? 0) + (heights[i] ?? 0);
	}
	// Move a tile from the tallest column to the shortest while that brings the two closer.
	for (let pass = 0; pass < 20; pass++) {
		const tall = sums.indexOf(Math.max(...sums));
		const short = sums.indexOf(Math.min(...sums));
		const gap = (sums[tall] ?? 0) - (sums[short] ?? 0);
		const movable = heights.map((h, i) => ({ h, i })).filter(({ h, i }) => !fixed(i) && owner[i] === tall && h < gap);
		const best = movable.sort((x, y) => Math.abs(gap - 2 * x.h) - Math.abs(gap - 2 * y.h))[0];
		if (!best || Math.abs(gap - 2 * best.h) >= gap - 1e-9) break;
		owner[best.i] = short;
		sums[tall] = (sums[tall] ?? 0) - best.h;
		sums[short] = (sums[short] ?? 0) + best.h;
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

export function PhotoGallery({ lang, photos, title, id, limit = 12, morph = true, tileSizes = "(min-width: 1060px) 250px, (min-width: 1024px) 25vw, 33vw", className }: PhotoGalleryProps) {
	const s = strings[lang];
	const total = photos.length;
	const shown = photos.slice(0, Math.max(1, limit));
	const more = total - shown.length;
	const heights = shown.map((p) => 1 / tileRatio(p));
	const narrow = placeTiles(heights, 3);
	const wide = placeTiles(heights, 4);
	const inUrl = usePhotoInUrl(photos.map((p) => p.id));

	return (
		<section id={id} lang={lang} data-photos={photos.map((p) => p.id).join(" ")} aria-label={title ? undefined : s.galleryLabel} className={className}>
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
							const last = more > 0 && i === shown.length - 1;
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
									<Lightbox.Trigger
										itemId={p.id}
										// Closing the viewer on a photo that has no tile shrinks it into this one, which shows a
										// different photo under the "+N": the two are dissolved into each other.
										crossfade={last ? "both" : undefined}
										aria-label={last ? `${p.alt[lang]} (${s.morePhotos(more)})` : undefined}
										className="focus-visible:ring-ring bg-card relative block size-full scroll-my-24 overflow-hidden rounded-xl focus-visible:ring-[3px] focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:rounded-2xl"
									>
										{({ imageRef }) => (
											<>
												<img
													ref={imageRef}
													src={p.src}
													{...sizedPhoto(p.src, tileSizes, p.width)}
													width={p.width}
													height={p.height}
													alt={p.alt[lang]}
													loading="lazy"
													draggable={false}
													className="absolute inset-0 size-full object-cover"
												/>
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
								</li>
							);
						})}
					</ul>
				</div>

				<PhotoViewer lang={lang} photos={photos} label={title ?? s.galleryLabel} />
			</Lightbox.Root>
		</section>
	);
}
