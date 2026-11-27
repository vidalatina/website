import { useId } from "react";
import type { Lang, Photo, Venue, VenueId, VLEvent } from "@/data/types";
import { parseDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EventCard } from "./EventCard";
import { s } from "./strings";

export interface EventListProps {
	events: VLEvent[];
	lang: Lang;
	venues: Venue[] | Record<VenueId, Venue>;
	/** Photos by id, matched against `event.photoId`. */
	photos?: Photo[] | Record<string, Photo>;
	hrefFor: (event: VLEvent) => string;
	emptyText?: string;
	/** Level of the month headings; h2 by default. */
	headingLevel?: "h2" | "h3";
	className?: string;
}

const byId = <T extends { id: string }>(items: T[] | Record<string, T> | undefined) =>
	Array.isArray(items) ? Object.fromEntries(items.map((item) => [item.id, item])) : (items ?? {});

const monthName = (year: number, month: number, lang: Lang) =>
	lang === "ja"
		? `${month}月`
		: new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(
				new Date(Date.UTC(year, month - 1, 1)),
			);

export const groupByMonth = (events: VLEvent[]) => {
	const groups = new Map<string, { year: number; month: number; events: VLEvent[] }>();
	for (const event of [...events].sort((a, b) => a.date.localeCompare(b.date))) {
		const d = parseDay(event.date);
		const key = event.date.slice(0, 7);
		const group = groups.get(key) ?? {
			year: d.getUTCFullYear(),
			month: d.getUTCMonth() + 1,
			events: [],
		};
		group.events.push(event);
		groups.set(key, group);
	}
	return [...groups.entries()].map(([key, group]) => ({ key, ...group }));
};

/** Upcoming events as a season list, one section per month. */
export function EventList({
	events,
	lang,
	venues,
	photos,
	hrefFor,
	emptyText,
	headingLevel: Heading = "h2",
	className,
}: EventListProps) {
	const uid = useId();
	const venueMap = byId(venues);
	const photoMap = byId(photos);
	const groups = groupByMonth(events);

	if (!groups.length) {
		return (
			<div className={cn("bg-wine-deep rounded-lg px-6 py-10 sm:px-10", className)}>
				<p className="max-w-prose text-lg text-pretty">{emptyText ?? s(lang).emptyList}</p>
			</div>
		);
	}

	return (
		<div className={cn("flex flex-col gap-14 sm:gap-20", className)}>
			{groups.map((group) => {
				const headingId = `${uid}-${group.key}`;
				const reserve = group.events.some((e) => e.photoId && photoMap[e.photoId]);
				return (
					<section
						key={group.key}
						aria-labelledby={headingId}
						className="grid gap-4 lg:grid-cols-[13rem_1fr] lg:gap-10"
					>
						<Heading
							id={headingId}
							className="font-display bg-wine flex items-baseline gap-3 self-start rounded-md px-4 py-3 text-4xl leading-none sm:text-5xl lg:sticky lg:top-40 lg:flex-col lg:gap-1 lg:bg-transparent lg:p-0 lg:text-6xl lg:text-wine lg:dark:text-gold-soft"
						>
							{lang === "ja" ? (
								<>
									<span className="text-cream/80 lg:text-current font-sans text-base tabular-nums">
										{group.year}年
									</span>
									<span>{monthName(group.year, group.month, lang)}</span>
								</>
							) : (
								<>
									<span>{monthName(group.year, group.month, lang)}</span>{" "}
									<span className="text-cream/80 lg:text-current font-sans text-base tabular-nums">
										{group.year}
									</span>
								</>
							)}
						</Heading>
						<ul className="divide-border -mx-3 divide-y sm:-mx-5">
							{group.events.map((event) => {
								const venue = venueMap[event.venue];
								if (!venue) return null;
								return (
									<li key={event.slug}>
										<EventCard
											event={event}
											lang={lang}
											venue={venue}
											photo={event.photoId ? photoMap[event.photoId] : undefined}
											href={hrefFor(event)}
											reservePhotoSpace={reserve}
										/>
									</li>
								);
							})}
						</ul>
					</section>
				);
			})}
		</div>
	);
}
