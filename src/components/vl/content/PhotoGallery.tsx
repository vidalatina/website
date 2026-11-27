import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";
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
	className?: string;
}

// Tiles keep the photo's own shape, held between 3:4 and 3:2 so one very tall or wide photo cannot dominate a column.
const tileRatio = (p: Photo) => Math.min(1.5, Math.max(0.75, p.width / p.height));

export function PhotoGallery({ lang, photos, title, id, limit = 12, morph = true, className }: PhotoGalleryProps) {
	const s = strings[lang];
	const total = photos.length;
	const shown = photos.slice(0, Math.max(1, limit));
	const more = total - shown.length;

	return (
		<section id={id} lang={lang} aria-label={title ? undefined : s.galleryLabel} className={cn("shell py-16 sm:py-24", className)}>
			{title ? (
				<h2 className="font-display mb-10 text-4xl leading-[1.05] text-balance sm:text-6xl">{title}</h2>
			) : null}
			<Lightbox.Root
				loop
				morphTo="closest"
				viewTransition={morph}
				count={total}
				awaitImageDecode={false}
				scrollTriggerIntoView={[
					{ type: "onOpenComplete", behavior: "instant", block: "nearest" },
					{ type: "onClose", behavior: "instant", block: "nearest" },
				]}
			>
				<ul role="list" className="columns-2 gap-2 sm:columns-3 sm:gap-3 lg:columns-4">
					{shown.map((p, i) => {
						const last = more > 0 && i === shown.length - 1;
						return (
							<li key={p.id} className="mb-2 break-inside-avoid sm:mb-3">
								<Lightbox.Trigger
									index={i}
									aria-label={last ? `${p.alt[lang]} (${s.morePhotos(more)})` : undefined}
									style={{ aspectRatio: tileRatio(p) }}
									className="group focus-visible:ring-ring bg-card relative block w-full scroll-my-24 cursor-zoom-in overflow-hidden rounded-2xl focus-visible:ring-[3px] focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
								>
									{({ imageRef }) => (
										<>
											<img
												ref={imageRef}
												src={p.src}
												{...sizedPhoto(p.src, "(min-width: 1024px) 250px, (min-width: 640px) 33vw, 50vw")}
												width={p.width}
												height={p.height}
												alt={p.alt[lang]}
												loading="lazy"
												draggable={false}
												className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
											/>
											{last ? (
												<span
													aria-hidden="true"
													className="bg-background/55 font-display text-cream absolute inset-0 grid place-items-center text-5xl tabular-nums sm:text-6xl"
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

				<PhotoViewer lang={lang} photos={photos} label={title ?? s.galleryLabel} />
			</Lightbox.Root>
		</section>
	);
}
