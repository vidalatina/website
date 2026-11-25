import { useEffect, useState } from "react";
import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import type { Lang, Photo, Venue, VenueId, VLEvent } from "@/data/types";
import { formatDay, t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EventCard } from "./EventCard";
import { s } from "./strings";

export interface EventCarouselProps {
	events: VLEvent[];
	lang: Lang;
	venues: Record<VenueId, Venue>;
	photos?: Record<string, Photo>;
	hrefFor: (event: VLEvent) => string;
	/** Names the carousel for screen readers, like the heading above it. */
	label: string;
	className?: string;
}

/** Upcoming events one card at a time, to swipe through on a phone. */
export function EventCarousel({ events, lang, venues, photos = {}, hrefFor, label, className }: EventCarouselProps) {
	const str = s(lang);
	const [api, setApi] = useState<CarouselApi>();
	const [current, setCurrent] = useState(0);
	const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));

	// "select" fires as soon as a swipe is let go, before the slide settles, so the dots keep up with the finger.
	useEffect(() => {
		if (!api) return;
		const sync = () => setCurrent(api.selectedScrollSnap());
		sync();
		api.on("select", sync);
		api.on("reInit", sync);
		return () => {
			api.off("select", sync);
			api.off("reInit", sync);
		};
	}, [api]);

	if (!sorted.length) return null;

	return (
		// Full bleed, so the next card shows at the screen edge; the first card still starts on the page gutter.
		<div lang={lang} className={cn("-mx-5 flex flex-col gap-2", className)}>
			<Carousel setApi={setApi} opts={{ align: "start" }} aria-label={label}>
				<CarouselContent className="ml-2">
					{sorted.map((event) => (
						<CarouselItem key={event.slug} className="basis-[calc(100%-2.25rem)] pl-3 last:mr-5">
							<EventCard
								event={event}
								lang={lang}
								venue={venues[event.venue]}
								photo={event.photoId ? photos[event.photoId] : undefined}
								href={hrefFor(event)}
								className="bg-wine-deep h-full content-start gap-y-4 rounded-[1.5rem] p-6 sm:p-6"
							/>
						</CarouselItem>
					))}
				</CarouselContent>
			</Carousel>
			{sorted.length > 1 ? (
				<ul aria-label={str.chooseEvent} className="flex justify-center">
					{sorted.map((event, index) => (
						<li key={event.slug}>
							<button
								type="button"
								aria-label={`${formatDay(event.date, lang)} ${t(event.title, lang)}`}
								aria-current={index === current ? "true" : undefined}
								onClick={() => api?.scrollTo(index)}
								className="group/dot focus-visible:outline-gold grid h-11 place-items-center rounded-full px-1.5 outline-offset-[-6px] focus-visible:outline-2"
							>
								<span className="bg-cream/30 group-aria-[current]/dot:bg-cream block h-2 w-2 rounded-full transition-[width,background-color] duration-200 group-aria-[current]/dot:w-6" />
							</button>
						</li>
					))}
				</ul>
			) : null}
		</div>
	);
}
