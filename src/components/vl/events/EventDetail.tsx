import { StyleTag } from "@/components/vl/common";
import { card, ghostButton, tag } from "@/components/vl/home/styles";
import type { L10n, Lang, Photo, Venue, VLEvent } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DateBadge, Poster } from "./PosterCard";
import { s } from "./strings";
import { type TicketContact, TicketPanel, type TicketTexts } from "./TicketPanel";
import { bySlotTime, paragraphs, timesLine } from "./utils";

/** The page's headings and notes, from the Events page's form (`copy.events.event`, through `shown()`). */
export interface EventPageTexts extends TicketTexts {
	programme: L10n;
	bring: L10n;
	performer: L10n;
	organizer: L10n;
	awayFromStudio: L10n;
}

export interface EventDetailProps {
	event: VLEvent;
	lang: Lang;
	texts: EventPageTexts;
	venue: Venue;
	photo?: Photo;
	backHref: string;
	/** Passed to the ticket panel for the reserve-by-message actions. */
	contact: TicketContact;
	className?: string;
}

const cardTitle = "font-display text-wine dark:text-gold-soft m-0 mb-2 text-[21px] leading-[1.45]";

/**
 * The body of a single event page, under the page banner that carries its title. The mockup has no page
 * for one event, so this uses its cards: the flyer, the date badge, times and prices, then the tickets,
 * the story, the running order and the venue.
 */
export function EventDetail({ event, lang, texts, venue, photo, backHref, contact, className }: EventDetailProps) {
	const str = s(lang);
	const slots = bySlotTime(event.slots);
	const times = timesLine(event.slots, lang);
	const notes = [
		event.capacity ? str.limited(event.capacity) : undefined,
		event.booking === "required" ? str.bookingRequired : undefined,
	].filter(Boolean);
	const body = paragraphs(t(event.body, lang));

	return (
		<article className={cn("flex flex-col gap-[18px]", className)}>
			<div className={cn("grid items-start gap-[18px]", photo && "min-[820px]:grid-cols-2")}>
				{photo ? (
					<figure className={cn(card, "m-0")}>
						<Poster photo={photo} lang={lang} className="-mt-1 mb-0" />
						{photo.credit ? (
							<figcaption className="text-muted-foreground mt-2 text-xs">{photo.credit}</figcaption>
						) : null}
					</figure>
				) : null}
				<div className={cn("grid gap-[18px]", !photo && "min-[820px]:grid-cols-2 min-[820px]:items-start")}>
					<section aria-label={t(event.title, lang)} className={card}>
						<p className="m-0">
							<DateBadge date={event.date} lang={lang} edit={`events:${event.slug}:date`} />
						</p>
						<ul className="m-0 mt-1 list-none p-0">
							{event.styles.map((style) => (
								<li key={style} className={tag}>
									<StyleTag style={style} lang={lang} className="text-[13.5px]" />
								</li>
							))}
							<li className={tag} data-vl-edit={`events:${event.slug}:venue`}>
								<span className="sr-only">{str.venue}: </span>
								{t(venue.name, lang)}
							</li>
						</ul>
						<p className="my-1.5 text-[17px]" data-vl-edit={`events:${event.slug}:summary`}>
							{t(event.summary, lang)}
						</p>
						{times ? (
							<p data-vl-edit={`events:${event.slug}:slots`} className="mt-2.5 mb-1.5 font-bold tabular-nums">
								{times}
							</p>
						) : null}
						{notes.length ? <p className="my-1.5 font-bold">{notes.join(lang === "ja" ? "・" : " · ")}</p> : null}
					</section>
					<TicketPanel event={event} lang={lang} texts={texts} contact={contact} />
				</div>
			</div>

			<div className="grid items-start gap-[18px] min-[820px]:grid-cols-[1.05fr_0.95fr]">
				<div className={cn(card, "flex flex-col gap-5")}>
					{body.length ? (
						<div data-vl-edit={`events:${event.slug}:body`} className="flex flex-col gap-2.5">
							{body.map((p) => (
								<p key={p.slice(0, 40)} className="m-0">
									{p}
								</p>
							))}
						</div>
					) : null}

					{slots.length ? (
						<section>
							<h2 {...texts.programme.edit} className={cardTitle}>
								{t(texts.programme, lang)}
							</h2>
							<ol data-vl-edit={`events:${event.slug}:slots`} className="m-0 list-none p-0">
								{slots.map((slot) => (
									<li
										key={`${slot.start}-${slot.kind}`}
										className="border-border flex gap-3 border-t border-dashed py-[7px] first:border-t-0"
									>
										<b className="text-highlight min-w-[6.5em] whitespace-nowrap tabular-nums">
											<time>{slot.start}</time>
											{slot.end ? (
												<>
													–<time>{slot.end}</time>
												</>
											) : null}
										</b>
										<span>{t(slot.label, lang)}</span>
									</li>
								))}
							</ol>
						</section>
					) : null}

					{event.bring ? (
						<section>
							<h2 {...texts.bring.edit} className={cardTitle}>
								{t(texts.bring, lang)}
							</h2>
							<p {...event.bring.edit} className="m-0">
								{t(event.bring, lang)}
							</p>
						</section>
					) : null}

					{event.performer ? (
						<section>
							<h2 {...texts.performer.edit} className={cardTitle}>
								{t(texts.performer, lang)}
							</h2>
							<p {...event.performer.edit} className="m-0">{t(event.performer, lang)}</p>
						</section>
					) : null}

					{event.organizer ? (
						<section>
							<h2 {...texts.organizer.edit} className={cardTitle}>
								{t(texts.organizer, lang)}
							</h2>
							<p {...event.organizer.edit} className="m-0">
								{t(event.organizer, lang)}
							</p>
						</section>
					) : null}
				</div>

				<section className={card}>
					<h2 className={cardTitle}>
						<span className="sr-only">{str.venue}: </span>
						<span {...venue.name.edit}>{t(venue.name, lang)}</span>
					</h2>
					{!venue.isHome ? (
						<p {...texts.awayFromStudio.edit} className="my-1.5 font-bold">
							{t(texts.awayFromStudio, lang)}
						</p>
					) : null}
					<a
						href={venue.mapUrl}
						target="_blank"
						rel="noopener noreferrer"
						className="border-gold bg-muted text-foreground hover:bg-background mt-3 flex flex-col items-center gap-[5px] rounded-[10px] border-[1.5px] px-[18px] pt-[26px] pb-6 text-center leading-[1.55] no-underline outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						<span
							aria-hidden="true"
							className="bg-wine text-on-wine mb-1.5 grid size-[54px] place-items-center rounded-full shadow-[0_6px_16px_rgba(67,11,22,0.25)]"
						>
							<svg viewBox="0 0 24 24" fill="currentColor" className="size-7">
								<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
							</svg>
						</span>
						<span {...venue.address.edit} className="text-[15px] font-bold">
							{t(venue.address, lang)}
						</span>
						{venue.access ? (
							<span {...venue.access.edit} className="text-muted-foreground text-[13.5px] font-bold">
								{t(venue.access, lang)}
							</span>
						) : null}
						<span className="bg-wine text-on-wine mt-3 inline-block rounded-full px-[22px] py-[11px] text-[15px] leading-[1.35] font-black">
							{str.map}
						</span>
					</a>
				</section>
			</div>

			<p className="m-0 mt-2">
				<a href={backHref} className={ghostButton}>
					<span aria-hidden="true">←&nbsp;</span>
					{str.back}
				</a>
			</p>
		</article>
	);
}

