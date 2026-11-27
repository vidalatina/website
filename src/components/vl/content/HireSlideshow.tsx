import * as Lightbox from "@ramka/react/lightbox";
import {
	Carousel,
	CarouselContent,
	CarouselIndicator,
	CarouselIndicatorGroup,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
	CarouselViewport,
} from "@ui-sdk/react/carousel";
import { useState } from "react";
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

/**
 * The mockup's photo slideshow of the room: one photo at a time, arrows, a counter and dots. It does not move on
 * its own. Pressing a photo opens it full size in the photo viewer.
 */
export function HireSlideshow({ lang, photos, label, className }: HireSlideshowProps) {
	const s = strings[lang];
	const [page, setPage] = useState(1);
	const total = photos.length;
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
				loop
				// The carousel keeps its own page. Handing the page back to it after a swipe made it move to
				// that page again once the photo had already settled, which showed as a jump.
				onPageChange={(next) => setPage(next)}
				className={cn(
					"border-border relative overflow-hidden rounded-lg border bg-[#160509] shadow-(--shadow-card) select-none",
					className,
				)}
			>
				<CarouselViewport className={cn("aspect-[4/3] w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", focus, "focus-visible:-outline-offset-[3px]")}>
					<CarouselContent className="flex h-full">
						{photos.map((photo, i) => (
							<CarouselItem key={photo.id} aria-label={s.photoCount(i + 1, total)} className="h-full basis-full">
								<Lightbox.Trigger
									index={i}
									aria-label={`${s.openPhoto}: ${photo.alt[lang]}`}
									className={cn("block size-full cursor-zoom-in", focus, "focus-visible:-outline-offset-[3px]")}
								>
									<img
										src={photo.src}
										width={photo.width}
										height={photo.height}
										alt={photo.alt[lang]}
										loading={near(i) ? "eager" : "lazy"}
										decoding="async"
										draggable={false}
										className="size-full object-contain"
									/>
								</Lightbox.Trigger>
							</CarouselItem>
						))}
					</CarouselContent>
				</CarouselViewport>

				<span aria-hidden="true" className={cn(enlargeChip, "start-2.5 top-2.5 z-[4]")}>
					{homeStrings[lang].enlarge}
				</span>
				<span
					aria-hidden="true"
					className={cn(chip, "end-2.5 top-2.5 px-3 py-1 text-[13px] tracking-[0.08em] tabular-nums")}
				>
					{page} / {total}
				</span>

				<CarouselPrevious aria-label={s.previous} className={cn(arrow, "start-3")}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
						<path d="M15 5l-7 7 7 7" />
					</svg>
				</CarouselPrevious>
				<CarouselNext aria-label={s.next} className={cn(arrow, "end-3")}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
						<path d="M9 5l7 7-7 7" />
					</svg>
				</CarouselNext>

				<CarouselIndicatorGroup aria-label={label} className="absolute inset-x-0 bottom-2 z-[4] flex flex-wrap justify-center gap-0.5 px-3">
					{photos.map((photo, i) => (
						<CarouselIndicator
							key={photo.id}
							page={i + 1}
							aria-label={s.photoCount(i + 1, total)}
							className={cn(
								"grid h-7 w-6 cursor-pointer place-items-center rounded-full after:size-[11px] after:rounded-full after:border-[1.5px] after:border-[rgba(253,243,227,0.9)] after:bg-[rgba(43,5,12,0.45)] aria-selected:after:border-gold-soft aria-selected:after:bg-gold-soft",
								focus,
							)}
						/>
					))}
				</CarouselIndicatorGroup>
			</Carousel>
			<PhotoViewer lang={lang} photos={photos} label={label} />
		</Lightbox.Root>
	);
}
