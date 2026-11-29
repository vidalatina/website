import { ZoomablePhoto } from "@/components/vl/content/PhotoViewer";
import { strings as cardStrings } from "@/components/vl/home/strings";
import { card, enlargeChip } from "@/components/vl/home/styles";
import type { Photo } from "@/data/types";
import { cn } from "@/lib/utils";
import { PosterDetails, type PosterDetailsProps } from "./PosterCard";

/**
 * The featured event at the top of the events page: its wide banner on the left, opening full size on a press,
 * and beside it what the event's poster card would show. Under 900px the words go below the banner: narrower,
 * the column beside it is too thin for the prices.
 * The banner is never cropped: it is mostly small print.
 */
export function FeaturedEvent({
	banner,
	className,
	...details
}: PosterDetailsProps & {
	/** A landscape banner. */
	banner: Photo;
	className?: string;
}) {
	return (
		<article
			className={cn(
				card,
				"grid gap-5 min-[900px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[900px]:items-center min-[900px]:gap-6",
				className,
			)}
		>
			<div className="relative">
				<ZoomablePhoto
					lang={details.lang}
					photo={banner}
					// Three fifths of the card inside the shell's 1020px column; stacked, the width of the screen.
					sizes="(min-width: 1060px) 570px, (min-width: 900px) 56vw, 100vw"
					className="rounded-[10px] bg-[#111]"
				/>
				{/* Stacked, the banner's title comes close to its top right corner: the chip sits on the edge, above it. */}
				<span aria-hidden="true" className={cn(enlargeChip, "-top-[18px] end-2 min-[900px]:end-3 min-[900px]:top-3")}>
					{cardStrings[details.lang].enlarge}
				</span>
			</div>
			<div className="flex h-full min-w-0 flex-col">
				<PosterDetails {...details} />
			</div>
		</article>
	);
}
