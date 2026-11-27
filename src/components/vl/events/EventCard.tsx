import { sizedPhoto } from "@/lib/photo-sizes";
import { useId } from "react";
import { DateMark, Price } from "@/components/vl/common";
import type { Lang, Photo, Venue, VLEvent } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";
import { lowestPrice, timesLine } from "./utils";

export interface EventCardProps {
	event: VLEvent;
	lang: Lang;
	venue: Venue;
	photo?: Photo;
	href: string;
	/** Keep the photo column on wide screens even without a photo, so prices line up in a list. */
	reservePhotoSpace?: boolean;
	className?: string;
}

/** Small flags for the things that stop you just turning up. */
function EventFlags({ event, lang }: { event: VLEvent; lang: Lang }) {
	const str = s(lang);
	const flags: string[] = [];
	if (event.booking === "required") flags.push(str.bookingRequired);
	if (event.capacity) flags.push(str.limited(event.capacity));
	if (!flags.length) return null;
	return (
		<ul className="flex flex-wrap gap-1.5 sm:justify-end">
			{flags.map((flag) => (
				<li
					key={flag}
					className="border-cream/35 text-cream rounded-full border px-2.5 py-0.5 text-xs font-medium"
				>
					{flag}
				</li>
			))}
		</ul>
	);
}

/**
 * One row in the season list: the date leads, like a gig listing. The whole
 * row is one link, named by its date and title.
 */
export function EventCard({
	event,
	lang,
	venue,
	photo,
	href,
	reservePhotoSpace = false,
	className,
}: EventCardProps) {
	const id = useId();
	const price = lowestPrice(event.prices);
	const times = timesLine(event.slots, lang);
	const several = new Set(event.prices.map((p) => p.amount)).size > 1;

	return (
		<a
			href={href}
			aria-labelledby={`${id}-date ${id}-title`}
			aria-describedby={`${id}-meta`}
			className={cn(
				"group/event hover:bg-wine-deep focus-visible:outline-gold relative grid grid-cols-[1fr_auto] gap-x-5 gap-y-3 rounded-md px-3 py-6 outline-offset-2 transition-colors focus-visible:outline-2 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto_auto] sm:gap-x-8 lg:grid-cols-[10rem_minmax(0,1fr)_auto_auto] sm:px-5 sm:py-7",
				className,
			)}
		>
			<span id={`${id}-date`} data-vl-edit={`events:${event.slug}:date`} className="col-start-1 row-start-1 self-start">
				<DateMark
					date={event.date}
					lang={lang}
					size="md"
					className="[&>span:first-child]:sm:text-6xl"
				/>
			</span>

			{photo ? (
				<img
					src={photo.src}
					{...sizedPhoto(photo.src, "(min-width: 640px) 112px, 80px")}
					alt=""
					width={photo.width}
					height={photo.height}
					loading="lazy"
					decoding="async"
					className="col-start-2 row-start-1 size-20 rounded-sm object-cover sm:col-start-4 sm:size-28"
				/>
			) : reservePhotoSpace ? (
				<span aria-hidden="true" className="hidden sm:col-start-4 sm:row-start-1 sm:block sm:w-28" />
			) : null}

			<div className="col-span-2 flex min-w-0 flex-col gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
				<span
					id={`${id}-title`}
					className="font-display text-3xl leading-[1.05] text-balance [word-break:auto-phrase] group-hover/event:underline group-hover/event:decoration-1 group-hover/event:underline-offset-4 sm:text-4xl"
				>
					{t(event.title, lang)}
				</span>
				<span id={`${id}-meta`} className="text-muted-foreground flex flex-col gap-0.5 text-sm">
					<span data-vl-edit={`events:${event.slug}:venue`} className="text-cream">
						{t(venue.name, lang)}
					</span>
					{times ? (
						<span data-vl-edit={`events:${event.slug}:slots`} className="tabular-nums">
							{times}
						</span>
					) : null}
				</span>
			</div>

			<div
				data-vl-edit={`events:${event.slug}:prices`}
				className="col-span-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:flex-col sm:items-end sm:justify-start sm:pt-1 sm:text-right"
			>
				{price !== undefined ? (
					<Price amount={price} lang={lang} from={several} padFrom className="text-2xl sm:text-3xl" />
				) : null}
				<EventFlags event={event} lang={lang} />
			</div>
		</a>
	);
}
