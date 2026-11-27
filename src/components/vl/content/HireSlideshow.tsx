import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { useEffect, useState } from "react";
import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { enlargeChip } from "@/components/vl/home/styles";
import { goldFocus as focus } from "@/components/vl/shell/SiteHeader";
import { strings as homeStrings } from "@/components/vl/home/strings";
import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";
import { PhotoViewer } from "./PhotoViewer";
import { strings } from "./strings";

export interface HireSlideshowProps {
	lang: Lang;
	photos: Photo[];
	/** Names the carousel, such as "Photos of the room". */
	label: string;
	className?: string;
}

const arrow = cn(
	"absolute top-1/2 z-[4] grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-[1.5px] border-[rgba(232,207,154,0.65)] bg-[rgba(43,5,12,0.78)] text-[#fdf3e3] hover:bg-[rgba(43,5,12,0.95)] [&>svg]:size-[22px]",
	focus,
);
const chip = "pointer-events-none absolute z-[4] rounded-full bg-[rgba(43,5,12,0.82)] text-[#fdf3e3] font-bold";

// A two-finger swipe on a trackpad pages the photos, the way a finger does on a phone.
const plugins = [WheelGesturesPlugin()];

/**
 * The mockup's photo slideshow of the room: one photo at a time, arrows, a counter and dots. It does not move on
 * its own. Pressing a photo opens it full size in the photo viewer.
 */
export function HireSlideshow({ lang, photos, label, className }: HireSlideshowProps) {
	const s = strings[lang];
	const [api, setApi] = useState<CarouselApi>();
	const [page, setPage] = useState(1);
	const total = photos.length;
	useEffect(() => {
		if (!api) return;
		const follow = () => setPage(api.selectedScrollSnap() + 1);
		follow();
		api.on("select", follow);
		api.on("reInit", follow);
		return () => {
			api.off("select", follow);
			api.off("reInit", follow);
		};
	}, [api]);
	// A photo that starts downloading and decoding as it slides in makes the swipe stutter. The two photos to
	// either side of the current one are fetched ahead, round the ends too; the rest wait.
	const near = (index: number) => {
		const gap = Math.abs(index + 1 - page);
		return Math.min(gap, total - gap) <= 2;
	};
	return (
		<Lightbox.Root awaitImageDecode={false} viewTransition={false} loop>
			<Carousel
				aria-label={label}
				opts={{ loop: true }}
				plugins={plugins}
				setApi={setApi}
				className={cn(
					"border-border relative overflow-hidden rounded-lg border bg-[#160509] shadow-(--shadow-card) select-none",
					className,
				)}
			>
				<div
					data-slot="carousel-viewport"
					// Focusable, so the arrow keys page the photos without first pressing a button.
					tabIndex={0}
					className={cn("w-full overflow-hidden", focus, "focus-visible:-outline-offset-[3px]")}
				>
					<CarouselContent className="ml-0">
						{photos.map((photo, i) => (
							<CarouselItem
								key={photo.id}
								aria-label={s.photoCount(i + 1, total)}
								// Only the photo on show can be reached with Tab or pressed.
								inert={i + 1 !== page}
								className="pl-0"
							>
								<Lightbox.Trigger
									index={i}
									aria-label={`${s.openPhoto}: ${photo.alt[lang]}`}
									// Each photo sets its own 4:3 box and fills it, so the height never depends on the photos beside it:
									// a tall photo used to stretch the whole slideshow.
									className={cn("relative block aspect-[4/3] w-full cursor-zoom-in", focus, "focus-visible:-outline-offset-[3px]")}
								>
									<img
										src={photo.src}
										{...sizedPhoto(photo.src, "(min-width: 1060px) 1020px, 100vw")}
										width={photo.width}
										height={photo.height}
										alt={photo.alt[lang]}
										loading={near(i) ? "eager" : "lazy"}
										decoding="async"
										draggable={false}
										className="absolute inset-0 size-full object-contain"
									/>
								</Lightbox.Trigger>
							</CarouselItem>
						))}
					</CarouselContent>
				</div>

				<span aria-hidden="true" className={cn(enlargeChip, "start-2.5 top-2.5 z-[4]")}>
					{homeStrings[lang].enlarge}
				</span>
				<span
					aria-hidden="true"
					className={cn(chip, "end-2.5 top-2.5 px-3 py-1 text-[13px] tracking-[0.08em] tabular-nums")}
				>
					{page} / {total}
				</span>

				<button type="button" aria-label={s.previous} onClick={() => api?.scrollPrev()} className={cn(arrow, "start-3")}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
						<path d="M15 5l-7 7 7 7" />
					</svg>
				</button>
				<button type="button" aria-label={s.next} onClick={() => api?.scrollNext()} className={cn(arrow, "end-3")}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
						<path d="M9 5l7 7-7 7" />
					</svg>
				</button>

				<div role="tablist" aria-label={label} className="absolute inset-x-0 bottom-2 z-[4] flex flex-wrap justify-center gap-0.5 px-3">
					{photos.map((photo, i) => (
						<button
							key={photo.id}
							type="button"
							role="tab"
							aria-selected={i + 1 === page}
							aria-label={s.photoCount(i + 1, total)}
							onClick={() => api?.scrollTo(i)}
							className={cn(
								"grid h-7 w-6 cursor-pointer place-items-center rounded-full after:size-[11px] after:rounded-full after:border-[1.5px] after:border-[rgba(253,243,227,0.9)] after:bg-[rgba(43,5,12,0.45)] aria-selected:after:border-gold-soft aria-selected:after:bg-gold-soft",
								focus,
							)}
						/>
					))}
				</div>
			</Carousel>
			<PhotoViewer lang={lang} photos={photos} label={label} />
		</Lightbox.Root>
	);
}
