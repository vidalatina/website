import { ZoomablePhoto } from "@/components/vl/content/PhotoViewer";
import { strings as cardStrings } from "@/components/vl/home/strings";
import { card, enlargeChip } from "@/components/vl/home/styles";
import type { EditAttrs, Photo } from "@/data/types";
import { cn } from "@/lib/utils";
import { PosterDetails, type PosterDetailsProps } from "./PosterCard";

/**
 * The featured event at the top of the events page, in one card: on the left its heading ("Featured event") and
 * its wide banner, opening full size on a press, and beside it what the event's poster card
 * would show. Under 900px the words go below the banner: narrower,
 * the column beside it is too thin for the prices.
 * The banner is never cropped: it is mostly small print.
 */
export function FeaturedEvent({
	banner,
	heading,
	headingEdit,
	className,
	...details
}: PosterDetailsProps & {
	/** "Featured event", inside the card, above the banner and the words. */
	heading: string;
	/** In edit mode, the heading's dashboard field (`editOf()`). */
	headingEdit?: EditAttrs;
	/** A landscape banner. */
	banner: Photo;
	className?: string;
}) {
	return (
		<article
			className={cn(
				card,
				"grid gap-5 min-[900px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[900px]:gap-6",
				className,
			)}
		>
			{/* The words beside the banner run taller than it: the heading takes the room that leaves above the banner. */}
			<div className="flex h-full min-w-0 flex-col gap-3.5">
				{/* On a phone the banner has no free corner (its title, the prices and the two names fill them), so the
				    "Tap to enlarge" chip sits beside the heading, above the banner. On a desktop it is in the corner. */}
				<div className="flex items-center justify-between gap-3">
					<h3 {...headingEdit} className="font-display text-highlight m-0 text-[clamp(18px,4vw,21px)] leading-[1.4] tracking-[0.06em]">{heading}</h3>
					<span aria-hidden="true" className={cn(enlargeChip, "static flex-none min-[900px]:hidden")}>
						{cardStrings[details.lang].enlarge}
					</span>
				</div>
				<div className="relative min-[900px]:my-auto">
					<ZoomablePhoto
						lang={details.lang}
						photo={banner}
						// Three fifths of the card inside the shell's 1020px column; stacked, the width of the screen.
						sizes="(min-width: 1060px) 570px, (min-width: 900px) 56vw, 100vw"
						className="rounded-[10px] bg-[#111]"
					/>
					<span aria-hidden="true" className={cn(enlargeChip, "end-3 top-3 max-[899px]:hidden")}>
						{cardStrings[details.lang].enlarge}
					</span>
				</div>
			</div>
			<div className="flex h-full min-w-0 flex-col">
				<PosterDetails {...details} />
			</div>
		</article>
	);
}
