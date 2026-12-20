import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import { ChevronLeftIcon, ChevronRightIcon, XIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import type { Lang, Photo } from "@/data/types";
import { usePhotoInUrl } from "@/lib/photo-in-url";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface PhotoViewerProps {
	lang: Lang;
	/** For small print (a calendar, a flyer): in the viewer, load the original file itself, with no smaller
	 *  copies offered, so pinching in stays sharp. Offered copies, a phone picks a narrower one (3600px of a
	 *  6008px calendar) and zooming only stretches that copy. ZoomablePhoto also waits for that original to
	 *  decode and skips the morph from the small on-page copy: on iPad Safari the morph snapshot (and the
	 *  zoom layer's will-change) is composited once and pinch-zoom stretches that raster instead of
	 *  re-rasterising the original, so the calendar stayed blurred even at full size. */
	smallPrint?: boolean;
	/** Each one opened by the `Lightbox.Trigger` with its `id` as `itemId`. */
	photos: Photo[];
	/** Names the dialog. */
	label: string;
}

const control =
	"text-cream/85 hover:bg-cream/10 hover:text-cream focus-visible:outline-cream/70 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-30 data-disabled:opacity-30";
const edge = "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 md:inline-flex";
// Chrome fades out while the photo is being pulled down to close.
const chrome =
	"transition-opacity duration-200 group-data-pulling/viewer:opacity-0 group-data-pull-dismissing/viewer:opacity-0 group-data-pull-dismissing/viewer:transition-none";
const fade =
	"opacity-0 transition-opacity duration-(--lightbox-vt-duration,360ms) ease-out data-open:opacity-100 starting:data-open:opacity-0 motion-reduce:transition-none";

/** Small print drops the zoom layer's will-change so Safari repaints at the zoom scale. */
const viewerClass = (smallPrint?: boolean) =>
	cn(
		"group/viewer text-cream fixed inset-0 flex flex-col overscroll-contain outline-none",
		smallPrint && "vl-small-print [&_[style*='will-change']]:will-change-auto!",
		fade,
	);

/** The fullscreen viewer. Place it inside a `Lightbox.Root`, next to the triggers. */
export function PhotoViewer({ lang, photos, label, smallPrint }: PhotoViewerProps) {
	const s = strings[lang];
	const total = photos.length;
	const many = total > 1;
	return (
		<Lightbox.Portal className="relative z-50">
			<Lightbox.Backdrop
				className={cn(
					"bg-background fixed inset-0 opacity-0 transition-opacity duration-(--lightbox-pull-snap-duration,var(--lightbox-vt-duration,360ms)) ease-out data-open:opacity-[calc(1-var(--lightbox-pull-progress,0)*0.6)] data-pulling:transition-none starting:data-open:opacity-0 motion-reduce:transition-none",
				)}
			/>
			<Lightbox.Content
				lang={lang}
				aria-label={label}
className={viewerClass(smallPrint)}
			>
				<Lightbox.Slides
					aria-label={s.galleryLabel}
					preload={1}
					className="min-h-0 flex-1 gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				>
					{photos.map((p, i) => (
						<Lightbox.Slide
							key={p.id}
							className="h-full min-w-full flex-[0_0_100%] px-3 pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(7rem+env(safe-area-inset-bottom,0px))] md:px-20"
						>
							<Lightbox.Item
								itemId={p.id}
								index={i}
								aria-label={s.photoCount(i + 1, total)}
								caption={
									<>
										{p.caption ? (
											<span className="text-base leading-snug text-pretty">{p.caption}</span>
										) : (
											<span {...p.alt.edit} className="text-base leading-snug text-pretty">{p.alt[lang]}</span>
										)}
										{p.credit ? <span className="text-cream/60 text-sm">{p.credit}</span> : null}
									</>
								}
							>
								<Lightbox.Zoom>
									<Lightbox.Media width={p.width} height={p.height} className="overflow-hidden rounded-xl">
										<img
											src={p.src}
											{...sizedPhoto(p.src, undefined, p.width, undefined, smallPrint)}
											width={p.width}
											height={p.height}
											alt={p.alt[lang]}
											decoding={smallPrint ? "sync" : undefined}
											draggable={false}
											className="select-none"
										/>
									</Lightbox.Media>
								</Lightbox.Zoom>
							</Lightbox.Item>
						</Lightbox.Slide>
					))}
				</Lightbox.Slides>

				<div
					className={cn(
						chrome,
						"absolute inset-x-0 top-0 z-10 flex items-center gap-1 px-3 pt-[calc(0.625rem+env(safe-area-inset-top,0px))] md:px-5",
					)}
				>
					{many ? (
						<Lightbox.Counter className="font-display text-cream/80 flex-1 ps-2 text-xl tabular-nums">
							{({ current, total: all }) => s.photoCount(current, all)}
						</Lightbox.Counter>
					) : (
						<span className="flex-1" />
					)}
					<Lightbox.ZoomOut aria-label={s.zoomOut} className={control}>
						<ZoomOutIcon aria-hidden="true" className="size-5" />
					</Lightbox.ZoomOut>
					<Lightbox.ZoomIn aria-label={s.zoomIn} className={control}>
						<ZoomInIcon aria-hidden="true" className="size-5" />
					</Lightbox.ZoomIn>
					<Lightbox.Close aria-label={s.close} className={cn(control, "bg-cream/10")}>
						<XIcon aria-hidden="true" className="size-5" />
					</Lightbox.Close>
				</div>

				{many ? (
					<>
						<Lightbox.Previous aria-label={s.previous} className={cn(control, chrome, edge, "start-4")}>
							<ChevronLeftIcon aria-hidden="true" className="size-6" />
						</Lightbox.Previous>
						<Lightbox.Next aria-label={s.next} className={cn(control, chrome, edge, "end-4")}>
							<ChevronRightIcon aria-hidden="true" className="size-6" />
						</Lightbox.Next>
					</>
				) : null}

				<div
					data-vl-caption=""
					className={cn(
						chrome,
						"pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]",
					)}
				>
					<Lightbox.Caption className="pointer-events-auto flex max-w-2xl flex-col gap-1 text-center select-text" />
				</div>
			</Lightbox.Content>
		</Lightbox.Portal>
	);
}

export interface ZoomablePhotoProps {
	lang: Lang;
	photo: Photo;
	/** On the button around the image. */
	className?: string;
	imgClassName?: string;
	loading?: "lazy" | "eager";
	/** The width the photo takes on the page, as an `<img sizes>` value. Without it: the page's column, or the screen on a phone. */
	sizes?: string;
	/** See PhotoViewerProps.smallPrint. */
	smallPrint?: boolean;
	/** Tests turn the morph off: it crashes headless Chromium inside the Vitest frame. */
	viewTransition?: boolean;
}

/** One image that opens full size when pressed, for flyers with small print. */
export function ZoomablePhoto({
	lang,
	photo,
	className,
	imgClassName,
	loading,
	sizes = "(min-width: 1060px) 1020px, 100vw",
	smallPrint,
	viewTransition = true,
}: ZoomablePhotoProps) {
	const s = strings[lang];
	const inUrl = usePhotoInUrl([photo.id]);
	return (
		<Lightbox.Root
			{...inUrl}
			awaitImageDecode={smallPrint}
			viewTransition={smallPrint ? false : viewTransition}
			// As in the photo gallery: a picture that is partly off the screen (or under the top bar) is brought
			// fully into view when it opens and closes, so it grows from and shrinks back to where it is seen.
			scrollTriggerIntoView={[
				{ type: "onOpenComplete", behavior: "instant", block: "nearest" },
				{ type: "onClose", behavior: "instant", block: "nearest" },
			]}
		>
			<Lightbox.Trigger
				itemId={photo.id}
				data-photos={photo.id}
				aria-label={`${s.openPhoto}: ${photo.alt[lang]}`}
				className={cn(
					"focus-visible:ring-ring block w-full scroll-my-4 overflow-hidden rounded-lg focus-visible:ring-[3px] focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
					className,
				)}
			>
				{({ imageRef }) => (
					<img
						ref={imageRef}
						src={photo.src}
						{...sizedPhoto(photo.src, sizes, photo.width)}
						width={photo.width}
						height={photo.height}
						alt={photo.alt[lang]}
						loading={loading}
						draggable={false}
						className={cn("h-auto w-full", imgClassName)}
					/>
				)}
			</Lightbox.Trigger>
			<PhotoViewer lang={lang} photos={[photo]} label={photo.alt[lang]} smallPrint={smallPrint} />
		</Lightbox.Root>
	);
}
