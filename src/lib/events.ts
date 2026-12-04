import { getEmDashEntry } from "emdash";
import { getEvents } from "@/content/sync";
import { findEvent } from "@/data/events";
import { flyers, photos as sitePhotos } from "@/data/photos";
import type { Lang, Photo, VLEvent } from "@/data/types";
import { type EventRecord, type EventSet, toEvents } from "@/lib/event-records";

export interface LoadedEvents extends EventSet {
	/** Every photo an event can point to: the site's own, the starting flyers and uploaded flyers. */
	allPhotos: Photo[];
	photoFor: (event: VLEvent) => Photo | undefined;
}

/**
 * The published events from the dashboard, in both languages, soonest first. `syncContent()` reads them with
 * the other lists, before each page (the middleware calls it), so this reads nothing itself.
 */
export function loadEvents(): LoadedEvents {
	const set = getEvents();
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
	const { events, photoFor } = loadEvents();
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
