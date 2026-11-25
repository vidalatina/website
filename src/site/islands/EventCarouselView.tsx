import { EventCarousel, type EventCarouselProps } from "@/components/vl/events/EventCarousel";
import { eventHref } from "@/site/shared";

/** EventCarousel hydrated with the event links built in the browser. */
export function EventCarouselView(props: Omit<EventCarouselProps, "hrefFor">) {
	const to = eventHref(props.lang);
	return <EventCarousel {...props} hrefFor={(event) => to(event.slug)} />;
}
