import { getEmDashCollection, getEmDashEntry } from "emdash";
import { trackEvents } from "@/content/sync";
import { findEvent, startingEvents } from "@/data/events";
import { flyers, photos as sitePhotos } from "@/data/photos";
import type { Lang, Photo, VLEvent } from "@/data/types";
import { type EventRecord, type EventSet, toEvents } from "@/lib/event-records";

// The starting events have no uploaded flyer: their pictures are files in /public.
const startingPhotos = Object.fromEntries(
	startingEvents.flatMap((event) => (event.photoId ? [[event.slug, event.photoId]] : [])),
);

export interface LoadedEvents extends EventSet {
	/** Every photo an event can point to: the site's own, the starting flyers and uploaded flyers. */
	allPhotos: Photo[];
	photoFor: (event: VLEvent) => Photo | undefined;
}

const starting = (): EventSet => ({
	events: [...startingEvents].sort((a, b) => a.date.localeCompare(b.date)),
	photos: [],
});

/**
 * The published events from the dashboard, in both languages, soonest first.
 * A database without an Events collection answers with an empty list, the same as one with no events,
 * so an empty answer shows the starting events. They are all dated 2026 and drop off the pages by date.
 */
export async function loadEvents(): Promise<LoadedEvents> {
	let set: EventSet;
	try {
		const lists = await Promise.all(
			(["ja", "en"] as const).map((locale) =>
				getEmDashCollection("events", { locale, status: "published", orderBy: { date: "desc" }, limit: 100 }),
			),
		);
		const records = lists.flatMap((list) => list.entries.map((entry) => entry.data as unknown as EventRecord));
		set = records.length ? toEvents(records, startingPhotos) : starting();
	} catch (error) {
		console.warn("Events could not be read from the dashboard; showing the starting events.", error);
		set = starting();
	}
	// For an editor in edit mode: which entry each event's texts come from (`editOf()`).
	trackEvents(set.events);
	const allPhotos = [...sitePhotos, ...Object.values(flyers), ...set.photos];
	return {
		...set,
		allPhotos,
		photoFor: (event) => allPhotos.find((photo) => photo.id === event.photoId),
	};
}

export interface EventPageData {
	event?: VLEvent;
	photo?: Photo;
	/** True when a preview link from the dashboard is showing an unpublished version. */
	isPreview: boolean;
}

/**
 * What an event's page shows. The route calls this before it renders anything, because the 404 status
 * for an unknown event has to be set before the page starts to stream.
 *
 * A preview link from the dashboard shows the entry as it is saved, published or not. EmDash checks the
 * link's signature, and only then does getEmDashEntry() hand over a draft.
 */
export async function loadEventPage(slug: string, lang: Lang, url: URL): Promise<EventPageData> {
	const { events, photoFor } = await loadEvents();
	const event = findEvent(events, slug);
	const photo = event ? photoFor(event) : undefined;
	if (url.searchParams.has("_preview")) {
		const { entry, isPreview } = await getEmDashEntry("events", slug, { locale: lang });
		if (entry && isPreview) {
			const draft = toEvents([entry.data as unknown as EventRecord]);
			// Keep the published flyer when the draft does not bring its own.
			if (draft.events[0]) return { event: draft.events[0], photo: draft.photos[0] ?? photo, isPreview: true };
		}
	}
	return { event, photo, isPreview: false };
}
