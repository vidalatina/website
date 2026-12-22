import { sizedPhoto } from "@/lib/photo-sizes";
import * as Lightbox from "@ramka/react/lightbox";
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon, XIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { type ComponentProps, type CSSProperties, useEffect, useRef, useState } from "react";
import type { Clip, Lang, Photo } from "@/data/types";
import { usePhotoInUrl } from "@/lib/photo-in-url";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface PhotoViewerProps {
	lang: Lang;
	/** Keep poster text sharp when zooming by loading the original and skipping the thumbnail morph. */
	smallPrint?: boolean;
	/** Each one opened by the `Lightbox.Trigger` with its `id` as `itemId`. */
	photos: (Photo | Clip)[];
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

export const isClip = (item: Photo | Clip): item is Clip => "video" in item;

// A picture that is partly off the screen (or under the top bar) is brought fully into view when it opens and
// closes, so it grows from and shrinks back to where it is seen.
const keepInView: ComponentProps<typeof Lightbox.Root>["scrollTriggerIntoView"] = [
	{ type: "onOpenComplete", behavior: "instant", block: "nearest" },
	{ type: "onClose", behavior: "instant", block: "nearest" },
];

/** A photo in the viewer, which zooms. */
function PhotoSlide({ photo: p, lang, smallPrint }: { photo: Photo; lang: Lang; smallPrint?: boolean }) {
	return (
		<Lightbox.Zoom className={smallPrint ? "[&>div]:will-change-auto!" : undefined}>
			<Lightbox.Media width={p.width} height={p.height} className="overflow-hidden rounded-xl">
				<img
					src={p.src}
					{...sizedPhoto(smallPrint ? undefined : p.src, undefined, p.width)}
					width={p.width}
					height={p.height}
					alt={p.alt[lang]}
					decoding={smallPrint ? "sync" : undefined}
					draggable={false}
					className="select-none"
				/>
			</Lightbox.Media>
		</Lightbox.Zoom>
	);
}

/**
 * A video in the viewer, in the browser's own player. The one whose tile was pressed starts by itself (a browser that
 * refuses shows its play button). One reached by going through the photos waits for its play button, so no sound comes
 * unasked, and loads nothing before it is shown; leaving a video pauses it. Dragging on it moves its timeline and does not pull the viewer closed.
 */
function ClipSlide({ clip, label, active }: { clip: Clip; label: string; active: boolean }) {
	const video = useRef<HTMLVideoElement>(null);
	const [pressed] = useState(active);
	useEffect(() => {
		if (!active) video.current?.pause();
	}, [active]);
	return (
		// Media measures itself against a size container, which Zoom is for a photo.
		<div className="@container-size grid size-full place-items-center">
			<Lightbox.Media width={clip.width} height={clip.height} className="overflow-hidden rounded-xl">
				<video
					ref={video}
					data-ramka-no-pull=""
					src={clip.video}
					poster={clip.poster}
					width={clip.width}
					height={clip.height}
					aria-label={label}
					// Ramka keeps Tab among the elements it finds by selector, which a player's own controls are not.
					tabIndex={0}
					autoPlay={pressed}
					preload={active ? "metadata" : "none"}
					controls
					playsInline
					className="bg-black object-contain"
				/>
			</Lightbox.Media>
		</div>
	);
}

/** The fullscreen viewer. Place it inside a `Lightbox.Root`, next to the triggers. */
export function PhotoViewer({ lang, photos, label, smallPrint }: PhotoViewerProps) {
	const s = strings[lang];
	const total = photos.length;
	const many = total > 1;
	const mixed = photos.some(isClip);
	const count = mixed ? s.itemCount : s.photoCount;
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
				className={cn("group/viewer text-cream fixed inset-0 flex flex-col overscroll-contain outline-none", fade)}
			>
				<Lightbox.Slides
					aria-label={mixed ? s.mixedLabel : s.galleryLabel}
					preload={1}
					className="min-h-0 flex-1 gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				>
					{photos.map((p, i) => (
						<Lightbox.Slide
							key={p.id}
							className="h-full min-w-full flex-[0_0_100%] px-3 pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(7rem+env(safe-area-inset-bottom,0px))] md:px-20"
						>
							<Lightbox.Item
								// Let Safari repaint the pull and zoom layers at the enlarged scale.
								className={smallPrint ? "will-change-auto!" : undefined}
								itemId={p.id}
								index={i}
								aria-label={count(i + 1, total)}
								caption={
									<>
										{p.caption ? (
											<span className="text-base leading-snug text-pretty">{p.caption}</span>
										) : isClip(p) ? null : (
											<span {...p.alt.edit} className="text-base leading-snug text-pretty">{p.alt[lang]}</span>
										)}
										{!isClip(p) && p.credit ? <span className="text-cream/60 text-sm">{p.credit}</span> : null}
									</>
								}
							>
								{({ active }) =>
									isClip(p) ? (
										<ClipSlide clip={p} label={p.caption ?? s.video} active={active} />
									) : (
										<PhotoSlide photo={p} lang={lang} smallPrint={smallPrint} />
									)
								}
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
							{({ current, total: all }) => count(current, all)}
						</Lightbox.Counter>
					) : (
						<span className="flex-1" />
					)}
					{photos.every(isClip) ? null : (
						<>
							<Lightbox.ZoomOut aria-label={s.zoomOut} className={control}>
								<ZoomOutIcon aria-hidden="true" className="size-5" />
							</Lightbox.ZoomOut>
							<Lightbox.ZoomIn aria-label={s.zoomIn} className={control}>
								<ZoomInIcon aria-hidden="true" className="size-5" />
							</Lightbox.ZoomIn>
						</>
					)}
					<Lightbox.Close aria-label={s.close} className={cn(control, "bg-cream/10")}>
						<XIcon aria-hidden="true" className="size-5" />
					</Lightbox.Close>
				</div>

				{many ? (
					<>
						<Lightbox.Previous aria-label={mixed ? s.previousItem : s.previous} className={cn(control, chrome, edge, "start-4")}>
							<ChevronLeftIcon aria-hidden="true" className="size-6" />
						</Lightbox.Previous>
						<Lightbox.Next aria-label={mixed ? s.nextItem : s.next} className={cn(control, chrome, edge, "end-4")}>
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
			awaitImageDecode={false}
			viewTransition={!smallPrint && viewTransition}
			scrollTriggerIntoView={keepInView}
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

/** The play button drawn over a video's still picture, in a tile that is a `group`. */
export function PlayMark({ className }: { className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"absolute inset-0 m-auto grid bg-black/50 text-white place-items-center rounded-full transition-transform duration-200 group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none",
				className,
			)}
		>
			<PlayIcon className="ms-[6%] size-[44%] fill-current" />
		</span>
	);
}

export interface VideoTileProps {
	lang: Lang;
	clip: Clip;
	/** Tests turn the morph off, as in ZoomablePhoto. */
	viewTransition?: boolean;
}

/** A video's still picture with a play button: pressed, the video opens full screen and plays. */
export function VideoTile({ lang, clip, viewTransition = true }: VideoTileProps) {
	const s = strings[lang];
	const label = clip.caption ?? s.video;
	const inUrl = usePhotoInUrl([clip.id]);
	return (
		<Lightbox.Root {...inUrl} awaitImageDecode={false} viewTransition={viewTransition} scrollTriggerIntoView={keepInView}>
			<Lightbox.Trigger
				itemId={clip.id}
				data-photos={clip.id}
				// The video has moved on from its still picture: closing dissolves one into the other.
				crossfade="close"
				aria-label={clip.caption ? `${s.playVideo}: ${clip.caption}` : s.playVideo}
				style={{ "--ratio": clip.width / clip.height } as CSSProperties}
				// An upright video is no taller than most of the screen.
				className="group focus-visible:ring-ring bg-wine-deep text-cream relative mx-auto block aspect-(--ratio) w-[min(100%,calc(70svh*var(--ratio)))] scroll-my-24 overflow-hidden rounded-lg focus-visible:ring-[3px] focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
			>
				{({ imageRef }) => (
					<>
						{clip.poster ? (
							<img
								ref={imageRef}
								src={clip.poster}
								{...sizedPhoto(clip.poster, "(min-width: 784px) 736px, 100vw", clip.width)}
								width={clip.width}
								height={clip.height}
								alt=""
								loading="lazy"
								draggable={false}
								// Its tile's corners, not the rounding a post's text gives every picture (`.vl-prose img`).
								className="absolute inset-0 size-full rounded-[inherit] object-cover"
							/>
						) : null}
						<PlayMark className="size-16" />
					</>
				)}
			</Lightbox.Trigger>
			<PhotoViewer lang={lang} photos={[clip]} label={label} />
		</Lightbox.Root>
	);
}
