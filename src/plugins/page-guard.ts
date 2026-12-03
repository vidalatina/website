/**
 * The rule the page forms live by: a page (`page_home` and the rest) has exactly one entry per language.
 *
 * EmDash has no form of that kind. Any collection gets a list screen with "Add New", and an editor reaches
 * it from the breadcrumb above a page's editor, however well the form is hidden from the sidebar. So the
 * rule is kept where it cannot be walked around: the `pages-menu` plugin asks these functions before an
 * entry is created, trashed or published, in the dashboard, through the API and through MCP alike.
 *
 * Kept apart from the plugin (which imports EmDash) so the tests can run it in a browser.
 */

/** What the rule needs to know of an entry. */
export interface PageEntry {
	id: string;
	locale?: string | null;
	status: string;
}

const defaultLocale = "ja";
const localeOf = (entry: { locale?: string | null }) => (entry.locale ?? defaultLocale).toLowerCase();

export const isPageForm = (collection: string) => collection.startsWith("page_");

const messages = {
	exists:
		"このページの入力欄はすでにあります。「ページの文章」から開いてください。 / This page already has its entry in this language. Open it from “Page texts”.",
	duplicate:
		"このページはすでに公開されています。こちらはコピーなので、ゴミ箱に入れてください。 / This page is already published. This entry is a copy: move it to the trash.",
};

/** Why a new entry in `locale` is refused, or nothing when the page has none in that language yet. */
export function refuseNew(entries: PageEntry[], locale: string | undefined): string | undefined {
	const wanted = (locale ?? defaultLocale).toLowerCase();
	return entries.some((entry) => localeOf(entry) === wanted) ? messages.exists : undefined;
}

/**
 * Whether an entry may go to the trash. The page's own entry may not; a copy of it may (the editor's
 * "Duplicate" makes one without asking the plugin, and it has to be removable). The copy is the one that
 * is not published, beside another entry in its language.
 */
export function mayTrash(entries: PageEntry[], id: string): boolean {
	const entry = entries.find((found) => found.id === id);
	// Not among the page's entries (already in the trash, being removed for good): nothing to protect.
	if (!entry) return true;
	const others = entries.filter((found) => found.id !== id && localeOf(found) === localeOf(entry));
	// One entry in the language always stays, and it is the published one when there is one.
	return others.length > 0 && (entry.status !== "published" || others.some((other) => other.status === "published"));
}

/** Why publishing an entry is refused: a copy must not go live beside the page's own entry. */
export function refusePublish(entries: PageEntry[], id: string): string | undefined {
	const entry = entries.find((found) => found.id === id);
	if (!entry) return undefined;
	const taken = entries.some((found) => found.id !== id && localeOf(found) === localeOf(entry) && found.status === "published");
	return taken ? messages.duplicate : undefined;
}
