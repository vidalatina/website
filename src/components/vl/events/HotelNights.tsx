import type { BookingContact } from "@/components/vl/home/EventNoticeCard";
import { card, dateBadge } from "@/components/vl/home/styles";
import type { L10n, Lang, Photo, PriceTier, Slot, Venue } from "@/data/types";
import { formatDay, formatYen, t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BookLine, inlineLink, Poster, titleLink } from "./PosterCard";
import { s } from "./strings";

export interface HotelNightItem {
	id: string;
	title: L10n;
	venue: Venue;
	/** When it repeats, such as "1st Friday of the month". */
	when: L10n;
	slots: Slot[];
	/** The dashboard entry the times come from, as "collection:slug": in edit mode a click on them opens it. */
	edit?: string;
	prices: PriceTier[];
	/** ISO date of the next one. */
	nextDate?: string;
	/** Said in red when the next one is off its usual Friday. */
	moved?: L10n;
	note?: L10n;
	/** That the studio is closed that night, as the events page words it. */
	closed?: L10n;
	/** One line on what the night is. */
	body?: L10n;
	/** The next night's flyer, or a photo of the night. */
	poster?: Photo;
	/** Event page for the next one, when it has its own page. */
	href?: string;
}

export interface HotelNightsProps {
	items: HotelNightItem[];
	lang: Lang;
	/** For the "Enquiries" line at the foot of each card. */
	contact?: BookingContact;
	className?: string;
}

const row = "border-border flex items-baseline gap-3 border-t border-dashed py-[7px] first:border-t-0";

/** The two monthly hotel nights as the mockup's poster cards, side by side on wide screens. */
export function HotelNights({ items, lang, contact, className }: HotelNightsProps) {
	const str = s(lang);
	return (
		<ul className={cn("m-0 grid list-none gap-[18px] p-0 min-[720px]:grid-cols-2", className)}>
			{items.map((item) => (
				<li key={item.id} className={cn(card, "flex min-w-0 flex-col")}>
					{item.poster ? <Poster photo={item.poster} lang={lang} className="-mt-1" /> : null}
					<p className="m-0">
						<span {...item.when.edit} className={dateBadge}>{t(item.when, lang)}</span>
					</p>
					{item.moved ? (
						<p className="mt-0 mb-3 rounded-[10px] bg-[#c8102e] px-3.5 py-[11px] text-center text-[19px] leading-[1.45] font-black tracking-[0.03em] text-white shadow-[0_6px_16px_rgba(200,16,46,0.35)]">
							{t(item.moved, lang)}
						</p>
					) : null}
					<h3 {...(item.href ? {} : item.title.edit)} className="font-display m-0 mb-1.5 text-xl leading-[1.45]">
						{item.href && t(item.title, lang) ? (
							<a {...item.title.edit} href={item.href} className={titleLink}>
								{t(item.title, lang)}
							</a>
						) : (
							t(item.title, lang)
						)}
					</h3>
					{item.body ? <p {...item.body.edit} className="my-1.5">{t(item.body, lang)}</p> : null}
					{item.nextDate ? (
						<p className="my-1.5 font-black">
							<span>{str.nextDate}</span>{" "}
							<time dateTime={item.nextDate}>{formatDay(item.nextDate, lang, true)}</time>
						</p>
					) : null}

					<h4 className="text-muted-foreground mt-3 mb-0 text-sm font-bold">{str.times}</h4>
					<ul data-vl-edit={item.edit ? `${item.edit}:slots` : undefined} className="m-0 list-none p-0">
						{item.slots.map((slot) => (
							<li key={`${slot.start}-${slot.kind}`} className={row}>
								<b className="text-highlight whitespace-nowrap tabular-nums">
									{slot.start}
									{slot.end ? `–${slot.end}` : ""}
								</b>
								<span>{t(slot.label, lang)}</span>
							</li>
						))}
					</ul>

					<h4 className="text-muted-foreground mt-3 mb-0 text-sm font-bold">{str.prices}</h4>
					{/* A hotel night that is an event shows that event's own prices: a click opens the event. */}
					<ul data-vl-edit={item.edit?.startsWith("events:") ? `${item.edit}:prices` : undefined} className="m-0 list-none p-0">
						{item.prices.map((tier) => (
							<li key={tier.id} className={cn(row, "justify-between")}>
								<span {...tier.label.edit}>{t(tier.label, lang)}</span>
								<b
									data-vl-edit={tier.edit ? `${tier.edit}:amount` : undefined}
									className="text-highlight text-[16.5px] whitespace-nowrap tabular-nums"
								>
									{formatYen(tier.amount)}
								</b>
							</li>
						))}
					</ul>
					{item.prices.some((tier) => tier.note) ? (
						<p className="text-muted-foreground mt-2 mb-0 text-[13.5px] font-bold">
							{[...new Set(item.prices.flatMap((tier) => (tier.note ? [t(tier.note, lang)] : [])))].join(" ")}
						</p>
					) : null}

					<div className="mt-3 mb-3">
						<p {...item.venue.name.edit} className="my-1.5 font-bold">{t(item.venue.name, lang)}</p>
						<p {...item.venue.address.edit} className="text-muted-foreground my-1.5 text-[14.5px]">{t(item.venue.address, lang)}</p>
						{item.note ? <p {...item.note.edit} className="my-1.5 text-[14.5px]">{t(item.note, lang)}</p> : null}
						<p {...item.closed?.edit} className="text-muted-foreground my-1.5 text-[14.5px]">{item.closed ? t(item.closed, lang) : str.hotelClosed}</p>
						<p className="mt-2 mb-0 flex flex-wrap gap-x-4 gap-y-1 text-[14.5px]">
							{str.map ? (
								<a href={item.venue.mapUrl} target="_blank" rel="noopener noreferrer" className={inlineLink}>
									{str.map}
									<span className="sr-only"> ({t(item.venue.name, lang)})</span>
								</a>
							) : null}
							{item.href && str.nextDetails ? (
								<a href={item.href} className={inlineLink}>
									{str.nextDetails}
									<span className="sr-only"> ({t(item.title, lang)})</span>
								</a>
							) : null}
						</p>
					</div>
					{contact ? <BookLine lang={lang} contact={contact} label={str.enquiries} /> : null}
				</li>
			))}
		</ul>
	);
}
