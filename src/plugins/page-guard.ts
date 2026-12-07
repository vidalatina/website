/**
 * The rule the page forms live by: a page (`page_home` and the rest) has exactly one entry per language,
 * the Japanese one and its English translation.
 *
 * EmDash has no form of that kind yet (a "single entry" collection is proposed upstream: emdash-cms/emdash
 * PR #4904). Until it has, the `page-forms` plugin keeps the rule with these functions: its hooks refuse a
 * second entry and the trashing of a page's entry, the site's middleware refuses "Duplicate"
 * (EmDash runs no plugin hook before a copy), and the plugin's dashboard script opens a page form's entry
 * where EmDash would show its list.
 *
 * Kept apart from the plugin (which imports EmDash) so the tests can run it in a browser.
 */

/** What the rule needs to know of an entry. */
export interface PageEntry {
	id: string;
	locale?: string | null;
}

const defaultLocale = "ja";
const localeOf = (entry: { locale?: string | null }) => (entry.locale ?? defaultLocale).toLowerCase();

export const isPageForm = (collection: string) => /^page_[a-z0-9_]+$/.test(collection);

/**
 * The lists the code picks entries from by their hidden `key`: a price, a photo, a contact detail. An entry
 * made in the dashboard has no key the code reads, so editors only change the ones there are (and add their
 * English from Translations, which is not a new entry's link). A key the code gains is an entry added on each site.
 */
const fixedLists = new Set(["prices", "photos", "details"]);
export const isFixedList = (collection: string) => fixedLists.has(collection);
const noNewEntries = (collection: string) => isPageForm(collection) || isFixedList(collection);

const messages = {
	exists:
		"このページの入力欄はすでにあります。サイドバーの「Pages」から開いてください。英語は日本語の入力欄の Translations から追加します。 / This page already has its entry. Open it from “Pages” in the sidebar; the English one is added from the Japanese entry's Translations.",
	duplicate:
		"ページの入力欄は複製できません。いまの入力欄を書きかえてください。 / A page's entry cannot be duplicated. Edit the entry it already has.",
	duplicateFixed:
		"この一覧の項目は複製できません。サイトは決まった項目だけを読みます。いまの項目を書きかえてください。 / Entries of this list cannot be duplicated: the site reads only the entries it has. Edit the existing one.",
};

const duplicateMessage = (collection: string) =>
	isPageForm(collection) ? messages.duplicate : isFixedList(collection) ? messages.duplicateFixed : undefined;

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
 * Why a request to EmDash's API is refused before EmDash sees it: "Duplicate" on a page form's or a fixed list's entry,
 * from the dashboard (`POST /_emdash/api/content/<form>/<id>/duplicate`) or from an agent (the MCP tool
 * `content_duplicate`). `body` is the request's JSON, read only for the MCP address.
 */
export function refuseRequest(method: string, path: string, body?: unknown): string | undefined {
	if (method !== "POST") return undefined;
	const rest = /^\/_emdash\/api\/content\/([^/]+)\/[^/]+\/duplicate\/?$/.exec(path);
	if (rest?.[1]) return duplicateMessage(rest[1]);
	if (path.replace(/\/$/, "") !== "/_emdash/api/mcp") return undefined;
	const call = body as { method?: unknown; params?: { name?: unknown; arguments?: { collection?: unknown } } } | null;
	const collection = call?.params?.arguments?.collection;
	const duplicates = call?.method === "tools/call" && call.params?.name === "content_duplicate";
	return duplicates && typeof collection === "string" ? duplicateMessage(collection) : undefined;
}

/** In the dashboard: the page form whose list is at `path`, or nothing for any other screen. */
export const listedForm = (path: string) => /^\/_emdash\/admin\/content\/(page_[a-z0-9_]+)\/?$/.exec(path)?.[1];

/** In the dashboard: the page form and language of the entry editor at `path` and `search`. */
export function editedForm(path: string, search: string): { collection: string; locale: string } | undefined {
	const collection = /^\/_emdash\/admin\/content\/(page_[a-z0-9_]+)\/(?!new\/?$)[^/]+\/?$/.exec(path)?.[1];
	if (!collection) return undefined;
	return { collection, locale: (new URLSearchParams(search).get("locale") ?? defaultLocale).toLowerCase() };
}

/** Whether a link in the dashboard is the "Add New" of a page form or of a fixed list. */
export const isNewEntryLink = (path: string) => {
	const collection = /^\/_emdash\/admin\/content\/([a-z0-9_]+)\/new\/?$/.exec(path)?.[1];
	return collection !== undefined && noNewEntries(collection);
};

/** The entry to open for a page form: the one in `locale`, or else the Japanese one, or else any. */
export function entryToOpen(entries: PageEntry[], locale: string | undefined): PageEntry | undefined {
	const wanted = (locale ?? defaultLocale).toLowerCase();
	return (
		entries.find((entry) => localeOf(entry) === wanted) ??
		entries.find((entry) => localeOf(entry) === defaultLocale) ??
		entries[0]
	);
}
