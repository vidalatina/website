import { MapPinIcon } from "lucide-react";
import { Price, StyleDot } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { button } from "@/components/vl/home/styles";
import { findVenue, isHotelNight, slotTime } from "./helpers";
import { DayBadge } from "./DayBadge";
import { type NightTexts, strings } from "./strings";

export interface NightDetailProps {
	night: Night;
	lang: Lang;
	texts: NightTexts;
	venues: Venue[];
	eventHref?: (slug: string) => string;
	headingLevel?: "h2" | "h3";
	// Hide the date when the surrounding UI already shows it.
	showDate?: boolean;
	className?: string;
}

export function NightDetail({
	night,
	lang,
	texts,
	venues,
	eventHref,
	headingLevel: Heading = "h3",
	showDate = true,
	className,
}: NightDetailProps) {
	const s = strings[lang];
	const venue = findVenue(venues, night);
	const hotel = isHotelNight(venues, night);
	const open = night.status === "open";
	const heading = open ? undefined : night.status === "closed" ? texts.closedOnDay : texts.privateOnDay;

	return (
		<article className={cn("flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere]", className)} lang={lang}>
			<header className="flex flex-col items-start gap-1.5">
				{showDate ? <DayBadge date={night.date} lang={lang} /> : null}
				<Heading
					className={cn(
						"font-display m-0 text-xl leading-[1.45] text-balance",
						!open && "text-muted-foreground",
					)}
				>
					{open ? <span data-vl-edit={night.edit ? `${night.edit}:title` : undefined}>{t(night.title, lang)}</span> : (
						<span {...heading?.edit}>{heading ? t(heading, lang) : null}</span>
					)}
				</Heading>
				{night.status === "private" ? (
					<p {...texts.privateNote.edit} className="text-muted-foreground text-pretty">
						{t(texts.privateNote, lang)}
					</p>
				) : null}
				{night.status === "closed" && night.note ? (
					<p className="text-muted-foreground text-pretty">{t(night.note, lang)}</p>
				) : null}
			</header>

			{open ? (
				<>
					{hotel && venue ? (
						<p className="bg-muted border-gold rounded-[10px] border-[1.5px] border-dashed px-4 py-3 text-[14.5px] font-bold text-pretty">
							{s.hotelNotice(t(venue.name, lang), false)}
						</p>
					) : null}

					{night.slots.length ? (
						<section aria-label={s.times}>
							<ol data-vl-edit={night.edit ? `${night.edit}:slots` : undefined} className="m-0 grid list-none grid-cols-[max-content_minmax(0,1fr)] gap-x-3 p-0">
								{night.slots.map((slot) => (
									<li
										key={`${slot.start}-${slot.kind}`}
										className="border-border col-span-2 grid grid-cols-subgrid items-baseline border-t border-dashed py-[7px]"
									>
										<b className="text-highlight font-black whitespace-nowrap tabular-nums">{slotTime(slot)}</b>
										<span className="flex items-center gap-2">
											{slot.style ? <StyleDot style={slot.style} /> : <span aria-hidden="true" className="size-2 shrink-0" />}
											{t(slot.label, lang)}
										</span>
									</li>
								))}
							</ol>
						</section>
					) : null}

					{night.prices.length ? (
						<section aria-label={s.prices}>
							<dl className="m-0 flex flex-col">
								{night.prices.map((tier) => (
									<div key={tier.id} className="border-border flex items-baseline gap-3 border-t border-dashed py-[7px]">
										<dt className="min-w-0">
											<span {...tier.label.edit}>{t(tier.label, lang)}</span>
											{tier.note ? (
												<span {...tier.note.edit} className="text-muted-foreground block text-[13.5px] font-bold">
													{t(tier.note, lang)}
												</span>
											) : null}
										</dt>
										<span aria-hidden="true" className="flex-1" />
										<dd className="shrink-0">
											{tier.soldOut ? (
												<span className="text-muted-foreground text-sm">{s.soldOut}</span>
											) : (
												<Price amount={tier.amount} lang={lang} edit={tier.edit} className="text-highlight font-sans text-[16.5px] font-black" />
											)}
										</dd>
									</div>
								))}
							</dl>
						</section>
					) : null}

					{night.note ? <p className="text-muted-foreground -mt-2 text-[14.5px] text-pretty">{t(night.note, lang)}</p> : null}

					<p {...texts.booking[night.booking].edit} className="m-0 font-bold">
						{t(texts.booking[night.booking], lang)}
					</p>

					{venue ? (
						<section aria-label={s.where} className="border-border flex flex-col gap-0.5 border-t border-dashed pt-3">
							<p {...venue.name.edit} className="m-0 font-bold">
								{t(venue.name, lang)}
							</p>
							<p {...venue.address.edit} className="text-muted-foreground text-sm">
								{t(venue.address, lang)}
							</p>
							{venue.access ? (
								<p {...venue.access.edit} className="text-muted-foreground text-sm">
									{t(venue.access, lang)}
								</p>
							) : null}
							<a
								href={venue.mapUrl}
								target="_blank"
								rel="noreferrer"
								className="text-highlight mt-1 inline-flex min-h-11 w-fit items-center gap-1.5 text-[14.5px] font-bold underline underline-offset-2 outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
							>
								<MapPinIcon aria-hidden="true" className="size-4" />
								{s.openMap}
							</a>
						</section>
					) : null}

					{night.eventSlug && eventHref ? (
						<a
							href={eventHref(night.eventSlug)}
							className={cn(button, "w-fit")}
						>
							{s.eventPage}
						</a>
					) : null}
				</>
			) : null}
		</article>
	);
}
