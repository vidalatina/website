import { s as eventStrings } from "@/components/vl/events/strings";
import { timesLine } from "@/components/vl/events/utils";
import type { ContactEdit, Lang, VLEvent } from "@/data/types";
import { dayOfMonth, formatYen, parseDay, t, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { strings } from "./strings";
import { card, dateBadge } from "./styles";

export interface BookingContact {
	instagramHandle: string;
	instagramUrl: string;
	phone: string;
	phoneHref: string;
	email: string;
	/** In edit mode, the dashboard fields of the phone number and the email address (`contactEdit()`). */
	edit?: ContactEdit;
}

const link =
	"text-highlight font-bold underline underline-offset-2 outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * An event as the mockup's "Coming up" card: the date in a burgundy badge, the title, times, prices and,
 * when the night wants a booking, how to book.
 */
export function EventNoticeCard({
	event,
	lang,
	href,
	contact,
	className,
}: {
	event: VLEvent;
	lang: Lang;
	href: string;
	contact: BookingContact;
	className?: string;
}) {
	const str = eventStrings(lang);
	const own = strings[lang];
	const month = parseDay(event.date).getUTCMonth() + 1;
	const times = timesLine(event.slots, lang);
	const prices = event.prices.filter((tier) => !tier.soldOut);
	const notes = [
		event.capacity ? str.limited(event.capacity) : undefined,
		event.booking === "required" ? str.bookingRequired : undefined,
	].filter(Boolean);

	return (
		<article className={cn(card, "flex flex-col", className)}>
			<p className="m-0">
				<time
					dateTime={event.date}
					data-vl-edit={`events:${event.slug}:date`}
					className={dateBadge}
				>
					{month}/{dayOfMonth(event.date)}{" "}
					<span className="text-gold-soft">({weekday(event.date, lang)})</span>
				</time>
			</p>
			<h3 className="font-display m-0 mb-1.5 text-xl leading-[1.45]">
				<a
					{...event.title.edit}
					href={href}
					className="text-foreground hover:text-highlight underline-offset-4 outline-none hover:underline focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					{t(event.title, lang)}
				</a>
			</h3>
			{times ? (
				<p data-vl-edit={`events:${event.slug}:slots`} className="my-1.5 tabular-nums">
					{times}
				</p>
			) : null}
			{prices.length ? (
				<p data-vl-edit={`events:${event.slug}:prices`} className="text-highlight my-1.5 text-[17px] font-black">
					{prices.map((tier, i) => (
						<span key={tier.id}>
							{i ? <span aria-hidden="true"> ・ </span> : null}
							{t(tier.label, lang)} {formatYen(tier.amount)}
						</span>
					))}
				</p>
			) : null}
			{notes.length ? <p className="my-1.5">{notes.join(lang === "ja" ? "・" : " · ")}</p> : null}
			{event.booking === "walk-in" ? null : (
				<p className="border-border text-muted-foreground mt-auto border-t border-dashed pt-3 text-[14.5px]">
					<span>{own.bookings}</span> Instagram DM{" "}
					<a href={contact.instagramUrl} rel="noopener" className={link}>
						{contact.instagramHandle}
					</a>
					<span aria-hidden="true"> ／ </span>
					<a {...contact.edit?.phone} href={contact.phoneHref} className={cn(link, "whitespace-nowrap")}>
						{contact.phone}
					</a>
					<span aria-hidden="true"> ／ </span>
					<a {...contact.edit?.email} href={`mailto:${contact.email}`} className={cn(link, "inline-block max-w-full [overflow-wrap:anywhere]")}>
						{contact.email}
					</a>
				</p>
			)}
		</article>
	);
}
