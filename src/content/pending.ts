import { getEmDashCollection } from "emdash";
import type { Lang } from "@/data/types";
import { formCollection, pageForms } from "@/site/routes";

/**
 * For an editor in edit mode: the page forms' entries in the page's language and the contact details (one entry for
 * both languages, kept in Japanese) that have an edit not published yet. The toolbar offers to publish those whose
 * texts the page shows (src/lib/edit-mode.js). The lists' own are in `getLists().editing.pending`.
 */
export async function pendingForms(lang: Lang): Promise<{ collection: string; id: string }[]> {
	const reads = [...pageForms.map((page) => ({ collection: formCollection(page), locale: lang })), { collection: "details", locale: "ja" as Lang }];
	const answers = await Promise.all(
		reads.map(async ({ collection, locale }) => ({ collection, answer: await getEmDashCollection(collection as "details", { locale, status: "published" }) })),
	);
	return answers.flatMap(({ collection, answer }) =>
		answer.entries.flatMap((entry) => {
			const data = entry.data as { id: string; draftRevisionId?: string | null; liveRevisionId?: string | null };
			return data.draftRevisionId && data.draftRevisionId !== data.liveRevisionId ? [{ collection, id: data.id }] : [];
		}),
	);
}
