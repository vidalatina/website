import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import {
	CarouselIndicator,
	CarouselIndicatorGroup,
	CarouselNext,
	CarouselPrevious,
	createCarouselController,
} from "@ui-sdk/react/carousel";
import { useEffect, useRef, useState } from "react";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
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
	/** Tests turn the morph off: it crashes headless Chromium inside the Vitest frame. */
	viewTransition?: boolean;
}

const arrow = cn(
	"absolute top-1/2 z-[4] grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-[1.5px] border-[rgba(232,207,154,0.65)] bg-[rgba(43,5,12,0.78)] text-[#fdf3e3] hover:bg-[rgba(43,5,12,0.95)] [&>svg]:size-[22px]",
	focus,
);
const chip = "pointer-events-none absolute z-[4] rounded-full bg-[rgba(43,5,12,0.82)] text-[#fdf3e3] font-bold";

// The focus outline, drawn inside the edge on a layer over the photo: the photos (placed absolutely in their
// buttons) would paint over an outline on the element itself.
const insetFocus = "outline-none after:pointer-events-none after:absolute after:inset-0 after:z-[3] focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-[3px] focus-visible:after:outline-solid focus-visible:after:outline-gold";

/**
 * The mockup's photo slideshow of the room: one photo at a time, arrows, a counter and dots. It does not move on
 * its own. Pressing a photo opens it full size in the photo viewer.
 */
export function HireSlideshow({ lang, photos, label, className, viewTransition = true }: HireSlideshowProps) {
	const s = strings[lang];
	// The photo on show, from 0. The slideshow and the viewer share it, so the viewer opens on the photo that is
	// pressed, and the slideshow is on the photo the viewer was on when it closes.
	const [current, setCurrent] = useState(0);
	const [carousel] = useState(createCarouselController);
	// The page the carousel is moving to on its own (a button, a dot, a key, the viewer), until it comes to rest.
	const heading = useRef<number | null>(null);
	const page = current + 1;
	const total = photos.length;
	const root = useRef<HTMLDivElement>(null);
	// A two-finger swipe on a trackpad pages once, as a finger does on a phone. Left to the browser, a swipe that
	// had not carried the photo halfway sprang back, and the carousel's loop could pull a photo back mid-momentum.
	useEffect(() => {
		const viewport = root.current?.querySelector("[data-slot=carousel-viewport]");
		if (!viewport) return;
		let last = 0;
		let lastSize = 0;
		let peak = 0;
		let moved = 0;
		let paged = false;
		const onWheel = (event: Event) => {
			const { deltaX, deltaY, timeStamp } = event as WheelEvent;
			if (Math.abs(deltaX) <= Math.abs(deltaY)) return;
			event.preventDefault();
			const size = Math.abs(deltaX);
			// A new swipe: after a pause, or deltas rising sharply out of the last swipe's dying momentum.
			const fresh = timeStamp - last > 150 || (paged && size >= 6 && size > lastSize * 1.5 && lastSize <= peak / 3);
			if (fresh) {
				peak = 0;
				moved = 0;
				paged = false;
			}
			last = timeStamp;
			lastSize = size;
			peak = Math.max(peak, size);
			moved += deltaX;
			if (paged || Math.abs(moved) < 30) return;
			paged = true;
			if (moved > 0) carousel.next();
			else carousel.previous();
		};
		viewport.addEventListener("wheel", onWheel, { passive: false });
		return () => viewport.removeEventListener("wheel", onWheel);
	}, [carousel]);
	// A photo that starts downloading and decoding as it slides in makes the swipe stutter. The two photos to
	// either side of the current one are fetched ahead, round the ends too; the rest wait.
	const near = (index: number) => {
		const gap = Math.abs(index + 1 - page);
		return Math.min(gap, total - gap) <= 2;
	};
	return (
		<Lightbox.Root
			awaitImageDecode={false}
			// The photo grows out of its slide and shrinks back into it, as the site's other pictures do. The slideshow
			// follows the viewer, so the slide it shrinks into is always the photo that was on show.
			viewTransition={viewTransition}
			loop
			value={photos[current]?.id}
			onValueChange={(_, { index }) => {
				setCurrent(index);
				carousel.setPage(index + 1);
			}}
			// Brought into view while the viewer covers the page, so nothing moves in sight when it closes.
			scrollTriggerIntoView={[{ type: "onOpenComplete", behavior: "instant", block: "nearest" }]}
		>
			<Carousel
				ref={root}
				aria-label={label}
				loop
				// The carousel keeps its own page: handed back as a controlled value, it scrolled to it again in the
				// middle of a native swipe, and the photo sprang back. The viewer pages it through the controller.
				controller={carousel}
				onPageChange={(next) => {
					heading.current = next;
					setCurrent(next - 1);
				}}
				onPageChangeComplete={() => {
					heading.current = null;
				}}
				// ui-sdk names the page of a native scroll (a trackpad, a finger on a phone) only once it has come to
				// rest. The counter and dots follow the photo mostly in view instead, as the scroll goes.
				onScrollCapture={() =>
					requestAnimationFrame(() => {
						if (heading.current === null) setCurrent(Math.round(carousel.getProgress() * total) % total);
					})
				}
				className={cn(
					"border-border relative overflow-hidden rounded-lg border bg-[#160509] shadow-(--shadow-card) select-none",
					className,
				)}
			>
				<CarouselContent
					viewportClassName={cn("relative w-full [scrollbar-width:none]", insetFocus)}
					className="group-data-horizontal/carousel:ml-0"
				>
					{photos.map((photo, i) => (
						<CarouselItem
							key={photo.id}
							aria-label={s.photoCount(i + 1, total)}
							className="group-data-horizontal/carousel:pl-0"
						>
							<Lightbox.Trigger
								itemId={photo.id}
								aria-label={`${s.openPhoto}: ${photo.alt[lang]}`}
								// Each photo sets its own 4:3 box and fills it, so the height never depends on the photos beside it:
								// a tall photo used to stretch the whole slideshow.
								// The box is cut shorter on a low window, so the whole slideshow, counter and dots too, fits below the
								// header: 12rem are the page's `scroll-padding-top` from 640px (the header) and a margin; 5rem on a phone,
								// where the header scrolls away.
								// The box is a size container, so the photo inside can be sized from it (see the `<img>`).
								className={cn("relative block aspect-[4/3] max-h-[max(16rem,calc(100svh-5rem))] w-full [container-type:size] sm:max-h-[max(18rem,calc(100svh-12rem))]", insetFocus)}
							>
								{({ imageRef, morphRef }) => (
									<img
										// The viewer grows the photo out of this element and shrinks it back into it (`morphRef`). Left
										// to itself it aims at the whole button, which is wider than the photo on a low window.
										ref={(node) => {
											imageRef(node);
											morphRef(node);
										}}
										src={photo.src}
										{...sizedPhoto(photo.src, "(min-width: 1060px) 1020px, 100vw", photo.width)}
										width={photo.width}
										height={photo.height}
										alt={photo.alt[lang]}
										loading={near(i) ? "eager" : "lazy"}
										decoding="async"
										draggable={false}
										// The picture element is exactly as large as the photo that is seen, centred in its box, with
										// no empty bands of its own (as `object-contain` would leave): the viewer grows the photo out
										// of this element and shrinks it back into it, so the two must have the same shape.
										style={{ width: `min(100cqw, calc(100cqh * ${photo.width} / ${photo.height}))` }}
										className="absolute inset-0 m-auto h-auto max-w-none"
									/>
								)}
							</Lightbox.Trigger>
						</CarouselItem>
					))}
				</CarouselContent>

				<span aria-hidden="true" className={cn(enlargeChip, "start-2.5 top-2.5 z-[4]")}>
					{homeStrings[lang].enlarge}
				</span>
				{/* As wide as its widest wording from the start: every count is drawn unseen in the same cell. Sized by the
				    count on show, it widened and narrowed from its right edge as the photos turned, since the site's
				    font has no figures of one width (`tabular-nums` changes nothing in it): "10" is wider than "12". */}
				<span
					aria-hidden="true"
					className={cn(chip, "end-2.5 top-2.5 grid px-3 py-1 text-end text-[13px] tracking-[0.08em] tabular-nums")}
				>
					{photos.map((photo, i) => (
						<span key={photo.id} className="invisible col-start-1 row-start-1">
							{i + 1} / {total}
						</span>
					))}
					<span className="col-start-1 row-start-1">
						{page} / {total}
					</span>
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
								// Twelve dots fit on one row of a phone.
								"grid h-7 w-5 cursor-pointer place-items-center rounded-full after:size-[11px] after:rounded-full after:border-[1.5px] after:border-[rgba(253,243,227,0.9)] after:bg-[rgba(43,5,12,0.45)]",
								// Gold from the counter's page, not ui-sdk's selection, which waits for a scroll to rest.
								i + 1 === page && "after:border-gold-soft after:bg-gold-soft",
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
