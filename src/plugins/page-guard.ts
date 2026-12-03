/**
 * The rule the page forms live by: a page (`page_home` and the rest) has exactly one entry per language,
 * the Japanese one and its English translation.
 *
 * EmDash has no form of that kind yet (a "single entry" collection is proposed upstream: emdash-cms/emdash
 * PR #4904). Until it has, the `page-forms` plugin keeps the rule with these functions: its save and delete
 * hooks refuse a second entry and the trashing of a page's entry, the site's middleware refuses "Duplicate"
 * (EmDash runs no plugin hook before a copy), and the plugin's dashboard script opens a page form's entry
 * where EmDash would show its list.
 *
 * Kept apart from the plugin (which imports EmDash) so the tests can run it in a browser.
 */

/** What the rule needs to know of an entry. */
export interface PageEntry {
	id: string;
	locale?: string | null;
	status?: string;
}

export const defaultLocale = "ja";
const localeOf = (entry: { locale?: string | null }) => (entry.locale ?? defaultLocale).toLowerCase();

export const isPageForm = (collection: string) => /^page_[a-z0-9_]+$/.test(collection);

const messages = {
	exists:
		"このページの入力欄はすでにあります。サイドバーの「Pages」から開いてください。英語は日本語の入力欄の Translations から追加します。 / This page already has its entry. Open it from “Pages” in the sidebar; the English one is added from the Japanese entry's Translations.",
	duplicate:
		"ページの入力欄は複製できません。いまの入力欄を書きかえてください。 / A page's entry cannot be duplicated. Edit the entry it already has.",
};

/**
 * Why a new entry is refused, or nothing when it may be made. The first entry may be made in any language;
 * after it, only a translation of it (`translationOf`) in a language the page does not have yet. A plain
 * create in the other language would start a second, unrelated page.
 */
export function refuseNew(entries: PageEntry[], locale: string | undefined, translationOf?: string): string | undefined {
	if (entries.length === 0) return undefined;
	const wanted = (locale ?? defaultLocale).toLowerCase();
	if (!translationOf || entries.some((entry) => localeOf(entry) === wanted)) return messages.exists;
	return undefined;
}

/**
 * Whether an entry may go to the trash. The page's own entry may not. An older copy beside it (made before
 * "Duplicate" was refused) may, and one entry in each language always stays.
 */
export function mayTrash(entries: PageEntry[], id: string): boolean {
	const entry = entries.find((found) => found.id === id);
	// Not among the page's entries (already in the trash, being removed for good): nothing to protect.
	if (!entry) return true;
	const others = entries.filter((found) => found.id !== id && localeOf(found) === localeOf(entry));
	return others.length > 0 && (entry.status !== "published" || others.some((other) => other.status === "published"));
}

/**
 * Why a request to EmDash's API is refused before EmDash sees it: "Duplicate" on a page form's entry,
 * from the dashboard (`POST /_emdash/api/content/<form>/<id>/duplicate`) or from an agent (the MCP tool
 * `content_duplicate`). `body` is the request's JSON, read only for the MCP address.
 */
export function refuseRequest(method: string, path: string, body?: unknown): string | undefined {
	if (method !== "POST") return undefined;
	const rest = /^\/_emdash\/api\/content\/([^/]+)\/[^/]+\/duplicate\/?$/.exec(path);
	if (rest) return isPageForm(rest[1]!) ? messages.duplicate : undefined;
	if (path.replace(/\/$/, "") !== "/_emdash/api/mcp") return undefined;
	const call = body as { method?: unknown; params?: { name?: unknown; arguments?: { collection?: unknown } } } | null;
	const collection = call?.params?.arguments?.collection;
	const duplicates = call?.method === "tools/call" && call.params?.name === "content_duplicate";
	return duplicates && typeof collection === "string" && isPageForm(collection) ? messages.duplicate : undefined;
}

/** In the dashboard: the page form whose list is at `path`, or nothing for any other screen. */
export const listedForm = (path: string) => /^\/_emdash\/admin\/content\/(page_[a-z0-9_]+)\/?$/.exec(path)?.[1];

/** In the dashboard: the page form and language of the entry editor at `path` and `search`. */
export function editedForm(path: string, search: string): { collection: string; locale: string } | undefined {
	const collection = /^\/_emdash\/admin\/content\/(page_[a-z0-9_]+)\/(?!new\/?$)[^/]+\/?$/.exec(path)?.[1];
	if (!collection) return undefined;
	return { collection, locale: (new URLSearchParams(search).get("locale") ?? defaultLocale).toLowerCase() };
}

/** Whether a link in the dashboard is a page form's "Add New". */
export const isNewEntryLink = (path: string) => /^\/_emdash\/admin\/content\/page_[a-z0-9_]+\/new\/?$/.test(path);

/** The entry to open for a page form: the one in `locale`, or else the Japanese one, or else any. */
export function entryToOpen(entries: PageEntry[], locale: string | undefined): PageEntry | undefined {
	const wanted = (locale ?? defaultLocale).toLowerCase();
	return (
		entries.find((entry) => localeOf(entry) === wanted) ??
		entries.find((entry) => localeOf(entry) === defaultLocale) ??
		entries[0]
	);
}
