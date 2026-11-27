import { ChevronLeft, MapPin } from "lucide-react";
import { DateMark, StyleTag } from "@/components/vl/common";
import { ZoomablePhoto } from "@/components/vl/content/PhotoViewer";
import type { Lang, Photo, Venue, VLEvent } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";
import { type TicketContact, TicketPanel } from "./TicketPanel";
import { paragraphs } from "./utils";

export interface EventDetailProps {
	event: VLEvent;
	lang: Lang;
	venue: Venue;
	photo?: Photo;
	backHref: string;
	/** Passed to the ticket panel for the reserve-by-message actions. */
	contact: TicketContact;
	className?: string;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section className="flex flex-col gap-4">
			<h2 className="font-display text-3xl leading-none">{title}</h2>
			{children}
		</section>
	);
}

/** The body of a single event page: date as the headline, tickets beside the story. */
export function EventDetail({
	event,
	lang,
	venue,
	photo,
	backHref,
	contact,
	className,
}: EventDetailProps) {
	const str = s(lang);
	const slots = [...event.slots].sort((a, b) => a.start.localeCompare(b.start));

	return (
		<article className={cn("flex flex-col gap-10 sm:gap-14", className)}>
			<header className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_23rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
				<div className="flex min-w-0 flex-col gap-6">
					<a
						href={backHref}
						className="text-muted-foreground hover:text-cream focus-visible:outline-gold -ml-1 inline-flex min-h-11 w-fit items-center gap-1 rounded-sm pr-2 text-sm outline-offset-2 focus-visible:outline-2"
					>
						<ChevronLeft aria-hidden="true" className="size-4" />
						{str.back}
					</a>
					<span data-vl-edit={`events:${event.slug}:date`}>
						<DateMark
							date={event.date}
							lang={lang}
							size="xl"
							className="-ml-[0.04em] [&>span:first-child]:leading-[0.85]"
						/>
					</span>
					<h1 className="font-display max-w-4xl text-5xl leading-[1.02] text-balance sm:text-7xl">
						{t(event.title, lang)}
					</h1>
					<div className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
						{event.styles.map((style) => (
							<StyleTag key={style} style={style} lang={lang} className="text-cream" />
						))}
						<span className="inline-flex items-center gap-1.5">
							<MapPin aria-hidden="true" className="size-4" />
							{t(venue.name, lang)}
						</span>
					</div>
				</div>
				{photo ? (
					<ZoomablePhoto lang={lang} photo={photo} className="hidden self-end lg:block" />
				) : null}
			</header>

			<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-x-16 xl:grid-cols-[minmax(0,1fr)_25rem]">
				<p className="max-w-[38rem] text-xl leading-relaxed text-pretty sm:text-2xl lg:col-start-1">
					{t(event.summary, lang)}
				</p>

				<aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
					<TicketPanel event={event} lang={lang} contact={contact} className="lg:sticky lg:top-40" />
				</aside>

				<div className="flex max-w-[38rem] flex-col gap-12 lg:col-start-1">
					<div
						data-vl-edit={`events:${event.slug}:body`}
						className="text-cream/90 flex flex-col gap-5 text-base leading-relaxed text-pretty sm:text-lg"
					>
						{paragraphs(t(event.body, lang)).map((p) => (
							<p key={p.slice(0, 40)}>{p}</p>
						))}
					</div>

					{slots.length ? (
						<Block title={str.programme}>
							<ol data-vl-edit={`events:${event.slug}:slots`} className="flex flex-col">
								{slots.map((slot) => (
									<li
										key={`${slot.start}-${slot.kind}`}
										className="border-border grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-t py-3 last:border-b sm:grid-cols-[8rem_1fr]"
									>
										<span className="font-display text-3xl tabular-nums">
											<time>{slot.start}</time>
											{slot.end ? (
												<span className="text-muted-foreground text-lg">
													–<time>{slot.end}</time>
												</span>
											) : null}
										</span>
										<span className="text-base">{t(slot.label, lang)}</span>
									</li>
								))}
							</ol>
						</Block>
					) : null}

					{event.bring ? (
						<Block title={str.bring}>
							<p className="text-lg leading-relaxed text-pretty">{t(event.bring, lang)}</p>
						</Block>
					) : null}

					{event.organizer ? (
						<Block title={str.organizer}>
							<p className="text-lg">{t(event.organizer, lang)}</p>
						</Block>
					) : null}

					<section className="bg-cream text-background flex flex-col gap-3 rounded-lg p-6 sm:p-8">
						<h2 className="font-display text-3xl leading-none">
							<span className="sr-only">{str.venue}: </span>
							{t(venue.name, lang)}
						</h2>
						{!venue.isHome ? (
							<p className="text-background/80 text-sm font-medium">{str.awayFromStudio}</p>
						) : null}
						<p className="text-base">{t(venue.address, lang)}</p>
						{venue.access ? (
							<p className="text-background/80 text-sm">{t(venue.access, lang)}</p>
						) : null}
						<a
							href={venue.mapUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="text-background focus-visible:outline-background inline-flex min-h-11 w-fit items-center gap-1.5 rounded-sm font-medium underline decoration-1 underline-offset-4 outline-offset-2 focus-visible:outline-2"
						>
							<MapPin aria-hidden="true" className="size-4" />
							{str.map}
						</a>
					</section>

					{photo ? (
						<figure className="flex flex-col gap-3 lg:hidden">
							<ZoomablePhoto lang={lang} photo={photo} loading="lazy" />
							{photo.credit ? (
								<figcaption className="text-muted-foreground text-xs">{photo.credit}</figcaption>
							) : null}
						</figure>
					) : null}
				</div>
			</div>
		</article>
	);
}
