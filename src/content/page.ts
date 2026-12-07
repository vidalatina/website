import { type ContentEntry, type EmDashCollections, getEmDashEntry } from "emdash";
import type { Lang } from "@/data/types";

/**
 * A page's form entry in one language, with its texts (`entry.data`) and their edit attributes (`entry.edit`).
 * Start it in the same `Promise.all` as the page's other reads: EmDash sends reads begun together to the database
 * as one batch, and each trip there costs about 80 ms.
 */
export async function pageEntry<T extends keyof EmDashCollections & string>(
	type: T,
	slug: string,
	lang: Lang,
): Promise<ContentEntry<EmDashCollections[T]>> {
	const { entry, error } = await getEmDashEntry<T, EmDashCollections[T]>(type, slug, { locale: lang });
	if (error) throw error;
	if (!entry) throw new Error(`The ${type} form has no ${lang} entry "${slug}".`);
	return entry;
}
