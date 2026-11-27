import { MapPinIcon } from "lucide-react";
import { DateMark, Price, StyleDot } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { findVenue, isHotelNight, slotTime } from "./helpers";
import { strings } from "./strings";

export interface NightDetailProps {
	night: Night;
	lang: Lang;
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

	return (
		<article className={cn("flex flex-col gap-6", className)} lang={lang}>
			<header className="flex flex-col gap-2">
				{showDate ? <DateMark date={night.date} lang={lang} size="md" /> : null}
				<Heading
					className={cn(
						"font-display text-3xl leading-tight text-balance",
						!open && "text-muted-foreground",
					)}
				>
					{open ? <span data-vl-edit={night.edit ? `${night.edit}:title` : undefined}>{t(night.title, lang)}</span> : night.status === "closed" ? s.closedOnDay : s.privateOnDay}
				</Heading>
				{night.status === "private" ? (
					<p className="text-muted-foreground text-pretty">{s.privateNote}</p>
				) : null}
				{night.status === "closed" && night.note ? (
					<p className="text-muted-foreground text-pretty">{t(night.note, lang)}</p>
				) : null}
			</header>

			{open ? (
				<>
					{hotel && venue ? (
						<p className="bg-cream text-background rounded-lg px-4 py-3 text-sm font-medium text-pretty">
							{s.hotelNotice(t(venue.name, lang), false)}
						</p>
					) : null}

					{night.slots.length ? (
						<section aria-label={s.times}>
							<ol data-vl-edit={night.edit ? `${night.edit}:slots` : undefined} className="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2.5">
								{night.slots.map((slot) => (
									<li
										key={`${slot.start}-${slot.kind}`}
										className="col-span-2 grid grid-cols-subgrid items-baseline"
									>
										<span className="font-display text-2xl tabular-nums">{slotTime(slot)}</span>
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
							<dl className="flex flex-col gap-2">
								{night.prices.map((tier) => (
									<div key={tier.id} className="flex items-baseline gap-3">
										<dt className="min-w-0">
											{t(tier.label, lang)}
											{tier.note ? (
												<span className="text-muted-foreground block text-sm">{t(tier.note, lang)}</span>
											) : null}
										</dt>
										<span aria-hidden="true" className="border-border mb-1 flex-1 self-end border-b border-dotted" />
										<dd className="shrink-0">
											{tier.soldOut ? (
												<span className="text-muted-foreground text-sm">{s.soldOut}</span>
											) : (
												<Price amount={tier.amount} lang={lang} edit={tier.edit} className="text-2xl" />
											)}
										</dd>
									</div>
								))}
							</dl>
						</section>
					) : null}

					{night.note ? <p className="text-muted-foreground -mt-3 text-pretty">{t(night.note, lang)}</p> : null}

					<p className="font-medium">{s.booking[night.booking]}</p>

					{venue ? (
						<section aria-label={s.where} className="flex flex-col gap-1">
							<p className="font-medium">{t(venue.name, lang)}</p>
							<p className="text-muted-foreground text-sm">{t(venue.address, lang)}</p>
							{venue.access ? <p className="text-muted-foreground text-sm">{t(venue.access, lang)}</p> : null}
							<a
								href={venue.mapUrl}
								target="_blank"
								rel="noreferrer"
								className="text-foreground hover:text-highlight focus-visible:ring-ring mt-1 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-sm text-sm underline underline-offset-4 outline-none focus-visible:ring-2"
							>
								<MapPinIcon aria-hidden="true" className="size-4" />
								{s.openMap}
							</a>
						</section>
					) : null}

					{night.eventSlug && eventHref ? (
						<a
							href={eventHref(night.eventSlug)}
							className="bg-secondary text-secondary-foreground hover:bg-wine-deep focus-visible:ring-ring inline-flex min-h-11 w-fit items-center rounded-full px-5 text-sm font-medium outline-none focus-visible:ring-2"
						>
							{s.eventPage}
						</a>
					) : null}
				</>
			) : null}
		</article>
	);
}
