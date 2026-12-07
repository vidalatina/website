import { getEmDashEntry } from "emdash";
import type { Lang } from "@/data/types";

// A class-night price saved before December 2026 names the schedule page, which is now the Lessons page's cards.
const pagePaths: Record<string, string> = { schedule: "/lessons", lessons: "/lessons", rental: "/venue-hire" };
const listPaths: Record<string, string> = {
	regular_nights: "/#schedule",
	calendar_changes: "/#schedule",
	photos: "/",
	month_calendars: "/#schedule",
	details: "/access",
};

/**
 * The page an entry of one of the dashboard lists shows on, for the dashboard's "View published" link. These
 * entries have no page of their own. (A page's form links straight to its page.) Nothing for a list or an entry
 * the site does not know.
 */
export async function whereShown(collection: string, slug: string, lang: Lang): Promise<string | undefined> {
	if (listPaths[collection]) return listPaths[collection];
	if (collection !== "prices") return undefined;
	const { entry } = await getEmDashEntry("prices", slug, { locale: lang });
	return entry ? (pagePaths[entry.data.page ?? ""] ?? "/") : undefined;
}
