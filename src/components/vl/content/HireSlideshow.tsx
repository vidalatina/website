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
	/** Tests turn the morph off: it crashes headless Chromium inside the Vitest frame. */
	viewTransition?: boolean;
}

const arrow = cn(
	"absolute top-1/2 z-[4] grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-[1.5px] border-[rgba(232,207,154,0.65)] bg-[rgba(43,5,12,0.78)] text-[#fdf3e3] hover:bg-[rgba(43,5,12,0.95)] [&>svg]:size-[22px]",
	focus,
);
const chip = "pointer-events-none absolute z-[4] rounded-full bg-[rgba(43,5,12,0.82)] text-[#fdf3e3] font-bold";

// The focus outline, drawn inside the edge on a layer over the photo: the photos (moved by Embla with transforms,
// and placed absolutely in their buttons) would paint over an outline on the element itself.
const insetFocus = "outline-none after:pointer-events-none after:absolute after:inset-0 after:z-[3] focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-[3px] focus-visible:after:outline-solid focus-visible:after:outline-gold";

// A two-finger swipe on a trackpad pages the photos, the way a finger does on a phone.
const plugins = [WheelGesturesPlugin()];

/**
 * The mockup's photo slideshow of the room: one photo at a time, arrows, a counter and dots. It does not move on
 * its own. Pressing a photo opens it full size in the photo viewer.
 */
export function HireSlideshow({ lang, photos, label, className, viewTransition = true }: HireSlideshowProps) {
	const s = strings[lang];
	const [api, setApi] = useState<CarouselApi>();
	// The photo on show, from 0. The slideshow and the viewer share it, so the viewer opens on the photo that is
	// pressed, and the slideshow is on the photo the viewer was on when it closes.
	const [current, setCurrent] = useState(0);
	const page = current + 1;
	const total = photos.length;
	useEffect(() => {
		if (!api) return;
		const follow = () => setCurrent(api.selectedScrollSnap());
		follow();
		api.on("select", follow);
		api.on("reInit", follow);
		return () => {
			api.off("select", follow);
			api.off("reInit", follow);
		};
	}, [api]);
	// Paging in the viewer moves the slideshow under it at once, with no slide: it is hidden behind the viewer.
	const showInViewer = (index: number) => {
		setCurrent(index);
		if (api && api.selectedScrollSnap() !== index) api.scrollTo(index, true);
	};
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
			onValueChange={(_, { index }) => showInViewer(index)}
			// Brought into view while the viewer covers the page, so nothing moves in sight when it closes.
			scrollTriggerIntoView={[{ type: "onOpenComplete", behavior: "instant", block: "nearest" }]}
		>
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
					className={cn("relative w-full overflow-hidden", insetFocus)}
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
				</div>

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
								// Twelve dots fit on one row of a phone.
								"grid h-7 w-5 cursor-pointer place-items-center rounded-full after:size-[11px] after:rounded-full after:border-[1.5px] after:border-[rgba(253,243,227,0.9)] after:bg-[rgba(43,5,12,0.45)] aria-selected:after:border-gold-soft aria-selected:after:bg-gold-soft",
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
