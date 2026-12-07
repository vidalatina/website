import { getEmDashEntry } from "emdash";
import { getLists } from "@/content/lists";
import { pageEntry } from "@/content/page";
import { getStudio } from "@/content/studio";
import { findEvent } from "@/data/events";
import type { Lang, Photo, VLEvent } from "@/data/types";
import { type EventRecord, toEvents } from "@/lib/event-records";

export interface EventPageData {
	event?: VLEvent;
	photo?: Photo;
	/** True when a preview link from the dashboard is showing an unpublished version. */
	isPreview: boolean;
}

/**
 * What an event's page shows. The route calls this before it renders anything, because the 404 status
 * for an unknown event has to be set before the page starts to stream. The page's other reads start here too,
 * so all of them go to the database in one trip; the page gets them back from EmDash's cache.
 *
 * A preview link from the dashboard shows the entry as it is saved, published or not. EmDash checks the
 * link's signature, and only then does getEmDashEntry() hand over a draft.
 */
export async function loadEventPage(slug: string, lang: Lang, url: URL): Promise<EventPageData> {
	const [{ events, photoFor }, preview] = await Promise.all([
		getLists(lang),
		url.searchParams.has("_preview") ? getEmDashEntry("events", slug, { locale: lang }) : undefined,
		getStudio(lang),
		pageEntry("page_events", "events", lang),
	]);
	const event = findEvent(events, slug);
	const photo = event ? photoFor(event) : undefined;
	if (preview?.entry && preview.isPreview) {
		const draft = toEvents([preview.entry.data as unknown as EventRecord]);
		// Keep the published flyer when the draft does not bring its own.
		if (draft.events[0]) return { event: draft.events[0], photo: draft.photos[0] ?? photo, isPreview: true };
	}
	return { event, photo, isPreview: false };
}
