import type { CSSProperties, ReactNode } from "react";
import { ZoomablePhoto } from "@/components/vl/content/PhotoViewer";
import type { BookingContact } from "@/components/vl/home/EventNoticeCard";
import { strings as cardStrings } from "@/components/vl/home/strings";
import { card, dateBadge, enlargeChip } from "@/components/vl/home/styles";
import type { Lang, Photo, Venue, VLEvent } from "@/data/types";
import { dayOfMonth, formatYen, parseDay, t, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";
import { timesLine } from "./utils";

export const inlineLink =
	"text-highlight font-bold underline underline-offset-2 outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const titleLink =
	"text-foreground hover:text-highlight underline-offset-4 outline-none hover:underline focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * A flyer that opens full size, with the mockup's "Tap to enlarge" chip in its corner.
 *
 * A tall flyer (9:16) is held to the height of the window below the header and centred, a little narrower
 * than its card. Taller than the window, it could not be scrolled fully into view when it opens and closes,
 * so it grew from and shrank back to a spot that was partly off the screen. The 12rem are the page's
 * `scroll-padding-top` from 640px (the header) plus the picture's own `scroll-my-4`; 3rem on a phone.
 *
 * The frame is given its width from the flyer's shape (`--ratio`): the card's width, the width at which the
 * flyer is as tall as allowed, or 490px from 760px up (the width `sizes` gives it), whichever is least. Its height follows from the picture's `width` and
 * `height`. Sized by the picture itself (`w-auto` in a `w-fit` frame), the frame was nothing until the file
 * came in, then opened to the flyer's full height and pushed the page down, and the chip jumped across. The
 * height limit stays on the picture too, should a flyer's saved size not be its real shape.
 */
export function Poster({ photo, lang, className }: { photo: Photo; lang: Lang; className?: string }) {
	return (
		<div
			style={{ "--ratio": photo.width / photo.height } as CSSProperties}
			className={cn(
				"relative mx-auto mb-3.5 w-[min(100%,calc(max(20rem,100svh-3rem)*var(--ratio)))] sm:w-[min(100%,calc(max(20rem,100svh-12rem)*var(--ratio)))] min-[760px]:w-[min(100%,490px,calc(max(20rem,100svh-12rem)*var(--ratio)))]",
				className,
			)}
		>
			<ZoomablePhoto
				lang={lang}
				photo={photo}
				loading="lazy"
				sizes="(min-width: 760px) 490px, 100vw"
				className="rounded-[10px] bg-[#111]"
				imgClassName="max-h-[max(20rem,calc(100svh-3rem))] object-contain sm:max-h-[max(20rem,calc(100svh-12rem))]"
			/>
			<span aria-hidden="true" className={cn(enlargeChip, "end-3 top-3")}>
				{cardStrings[lang].enlarge}
			</span>
		</div>
	);
}

/** "11/27 (Fri)" in the burgundy badge, as the mockup dates its cards. */
export function DateBadge({ date, lang, edit }: { date: string; lang: Lang; edit?: string }) {
	const month = parseDay(date).getUTCMonth() + 1;
	return (
		<time dateTime={date} data-vl-edit={edit} className={dateBadge}>
			{month}/{dayOfMonth(date)} <span className="text-gold-soft">({weekday(date, lang)})</span>
		</time>
	);
}

/** The dashed line at the foot of a card: how to book or ask. */
export function BookLine({
	lang,
	contact,
	label,
	className,
}: {
	lang: Lang;
	contact: BookingContact;
	label: string;
	className?: string;
}) {
	return (
		<p
			lang={lang}
			className={cn("border-border text-muted-foreground mt-auto border-t border-dashed pt-3 text-[14.5px]", className)}
		>
			<span>{label}</span> Instagram DM{" "}
			<a href={contact.instagramUrl} rel="noopener" className={inlineLink}>
				{contact.instagramHandle}
			</a>
			<span aria-hidden="true"> ／ </span>
			<a {...contact.edit?.phone} href={contact.phoneHref} className={cn(inlineLink, "whitespace-nowrap")}>
				{contact.phone}
			</a>
			<span aria-hidden="true"> ／ </span>
			<a href={`mailto:${contact.email}`} className={cn(inlineLink, "inline-block max-w-full [overflow-wrap:anywhere]")}>
				{contact.email}
			</a>
		</p>
	);
}

/** Every price of an event on one line, in the mockup's bold price colour. */
function PriceLine({ event, lang, className }: { event: VLEvent; lang: Lang; className?: string }) {
	if (!event.prices.length) return null;
	const str = s(lang);
	return (
		<p data-vl-edit={`events:${event.slug}:prices`} className={cn("text-highlight my-1.5 text-[17px] font-black", className)}>
			{event.prices.map((tier, i) => (
				<span key={tier.id}>
					{i ? <span aria-hidden="true"> ・ </span> : null}
					<span className={tier.soldOut ? "line-through" : undefined}>
						{/* A no-break space keeps each amount on the line of its name. */}
						{t(tier.label, lang)}{"\u00a0"}{formatYen(tier.amount)}
					</span>
					{tier.note ? <span className="text-[15px] font-bold">{lang === "ja" ? "" : " "}({t(tier.note, lang)})</span> : null}
					{tier.soldOut ? <span> {str.soldOut}</span> : null}
				</span>
			))}
		</p>
	);
}

export interface PosterDetailsProps {
	event: VLEvent;
	lang: Lang;
	href: string;
	/** Named on the card when the event is away from the studio. */
	venue?: Venue;
	contact: BookingContact;
	children?: ReactNode;
}

/**
 * A special event as the mockup's poster card: the flyer, the date badge, the title (a link to the event's
 * page), the summary, times and prices, and how to book.
 */
export function PosterCard({
	photo,
	className,
	...details
}: PosterDetailsProps & {
	photo?: Photo;
	className?: string;
}) {
	return (
		<article className={cn(card, "flex flex-col", className)}>
			{photo ? <Poster photo={photo} lang={details.lang} className="-mt-1" /> : null}
			<PosterDetails {...details} />
		</article>
	);
}

/**
 * The words of a poster card, below its flyer: the date badge, the title, the summary, times and prices, and
 * how to book. The featured event shows the same, beside its banner. Place it in a flex column: the booking
 * line keeps to the bottom.
 */
export function PosterDetails({ event, lang, href, venue, contact, children }: PosterDetailsProps) {
	const str = s(lang);
	const times = timesLine(event.slots, lang);
	const notes = [
		event.capacity ? str.limited(event.capacity) : undefined,
		event.booking === "required" ? str.bookingRequired : undefined,
	].filter(Boolean);

	return (
		<>
			<p className="m-0">
				<DateBadge date={event.date} lang={lang} edit={`events:${event.slug}:date`} />
			</p>
			<h3 className="font-display m-0 mb-1.5 text-xl leading-[1.45] [word-break:auto-phrase]">
				{t(event.title, lang) ? (
					<a {...event.title.edit} href={href} className={titleLink}>
						{t(event.title, lang)}
					</a>
				) : null}
			</h3>
			{/* Typed over in edit mode; without its entry's id, a click opens the event. */}
			<p {...event.summary.edit} className="my-1.5" data-vl-edit={event.summary.edit ? undefined : `events:${event.slug}:summary`}>
				{t(event.summary, lang)}
			</p>
			{venue && !venue.isHome ? (
				<p data-vl-edit={`events:${event.slug}:venue`} className="text-muted-foreground my-1.5 text-[14.5px] font-bold">
					<span>{str.venue}</span>: {t(venue.name, lang)}
				</p>
			) : null}
			{times ? (
				<p data-vl-edit={`events:${event.slug}:slots`} className="mt-2.5 mb-1.5 tabular-nums">
					{times}
				</p>
			) : null}
			<PriceLine event={event} lang={lang} />
			{notes.length ? <p className="my-1.5 font-bold">{notes.join(lang === "ja" ? "・" : " · ")}</p> : null}
			{children}
			{str.details ? (
				<p className="mt-1.5 mb-3">
					<a href={href} className={inlineLink}>
						{str.details}
						<span className="sr-only">: {t(event.title, lang)}</span>
					</a>
				</p>
			) : null}
			<BookLine lang={lang} contact={contact} label={event.booking === "walk-in" ? str.enquiries : str.bookAndAsk} />
		</>
	);
}
