import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import { goldFocus as focus } from "@/components/vl/shell/SiteHeader";
import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";
import { PhotoViewer } from "./PhotoViewer";
import { strings } from "./strings";

export interface RoomPhotosProps {
	lang: Lang;
	photos: Photo[];
	/** Names the photos, such as "Photos of the room". */
	label: string;
	className?: string;
	/** Tests turn the morph off: it crashes headless Chromium inside the Vitest frame. */
	viewTransition?: boolean;
}

/** The outer corner a tile sits in, for two columns of `count` tiles (an odd last one takes the whole row). */
function corner(index: number, count: number) {
	const rows = Math.ceil(count / 2);
	const row = Math.floor(index / 2);
	const wide = count === 1 || (count % 2 === 1 && index === count - 1);
	const left = wide || index % 2 === 0;
	const right = wide || index % 2 === 1;
	return cn(
		row === 0 && left && "rounded-ss-[7px]",
		row === 0 && right && "rounded-se-[7px]",
		row === rows - 1 && left && "rounded-es-[7px]",
		row === rows - 1 && right && "rounded-ee-[7px]",
	);
}

/** The tiles on the page. The other photos are in the viewer, behind a "+N" on the last tile. */
const tiles = 4;

/**
 * The photos of the room as a block of four tiles, two by two, the last one saying how many more there
 * are. Pressing a tile opens the full-size viewer on that photo, where all of them can be paged through.
 *
 * The block takes the full width of the page's column, in line with the cards above it. A tile is 3:2,
 * and is cut shorter on a low window so that both rows are on the screen together, below the header:
 * 12.5rem are the page's `scroll-padding-top` from 640px (the header), the tiles' own `scroll-my-4` and
 * the gap between the rows; 5rem on a phone, where the header scrolls away.
 */
export function RoomPhotos({ lang, photos, label, className, viewTransition = true }: RoomPhotosProps) {
	const s = strings[lang];
	const total = photos.length;
	const shown = photos.slice(0, tiles);
	const more = total - shown.length;
	if (!shown.length) return null;
	return (
		<Lightbox.Root
			loop
			// A photo past the fourth has no tile: closing the viewer on one shrinks it to the nearest tile.
			morphTo="closest"
			viewTransition={viewTransition}
			count={total}
			awaitImageDecode={false}
			scrollTriggerIntoView={[
				{ type: "onOpenComplete", behavior: "instant", block: "nearest" },
				{ type: "onClose", behavior: "instant", block: "nearest" },
			]}
		>
			<ul
				role="list"
				aria-label={label}
				className={cn(
					"border-border grid list-none gap-1 overflow-hidden rounded-lg border bg-[#160509] p-0 shadow-(--shadow-card)",
					shown.length > 1 && "grid-cols-2",
					className,
				)}
			>
				{shown.map((photo, i) => {
					const last = more > 0 && i === shown.length - 1;
					return (
						// An odd one out at the end takes the whole row.
						<li key={photo.id} className={cn(shown.length % 2 === 1 && i === shown.length - 1 && shown.length > 1 && "col-span-2")}>
							<Lightbox.Trigger
								index={i}
								// The tile under the "+N" stands for every photo without a tile of its own. Closing the viewer
								// on one of those shrinks it into this tile, which shows a different photo under a dark
								// layer: the two are dissolved into each other, where a tile showing the same photo is not.
								crossfade={last ? "both" : undefined}
								aria-label={`${s.openPhoto}: ${photo.alt[lang]}${last ? ` (${s.morePhotos(more)})` : ""}`}
								className={cn(
									// The corner is rounded on the tile itself: the photo shrinks to the tile's own shape, and a
									// corner cut only by the block around it would show square until the last frame.
									corner(i, shown.length),
									"relative block max-h-[max(8rem,calc((100svh-5rem)/2))] w-full scroll-my-4 overflow-hidden sm:max-h-[max(9rem,calc((100svh-12.5rem)/2))]",
									shown.length % 2 === 1 && i === shown.length - 1 && shown.length > 1 ? "aspect-[3/1]" : "aspect-[3/2]",
									focus,
									"focus-visible:-outline-offset-[3px]",
								)}
							>
								{({ imageRef }) => (
									<>
										<img
											ref={imageRef}
											src={photo.src}
											{...sizedPhoto(photo.src, "(min-width: 1060px) 510px, 50vw")}
											width={photo.width}
											height={photo.height}
											alt={photo.alt[lang]}
											loading="lazy"
											decoding="async"
											draggable={false}
											className="size-full object-cover"
										/>
										{last ? (
											<span
												aria-hidden="true"
												className="absolute inset-0 grid place-items-center bg-[rgba(22,5,9,0.6)] font-sans text-4xl font-black text-[#fdf3e3] tabular-nums sm:text-5xl"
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
			<PhotoViewer lang={lang} photos={photos} label={label} />
		</Lightbox.Root>
	);
}
