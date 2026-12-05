/**
 * The page forms' script in the dashboard (the `page-forms` plugin's `adminEntry`; EmDash imports it with
 * the dashboard and it acts as soon as it is loaded).
 *
 * A page form (`page_home` and the rest) holds one entry per language, but EmDash shows any collection as
 * a list with "Add New". So for the page forms:
 * - opening the form (its sidebar item, the command palette, a typed address) opens its entry's editor in
 *   place of the list, in the language last opened in this tab, Japanese at first;
 * - the editor's bar leaves out the way back to the list (the arrow and the form's name before the
 *   title): the form's sidebar item stays lit, and leads back to the entry;
 * - "Add New" is hidden, unless the form has no entry at all.
 * The lists the code picks entries from by key (prices, photos, contact details) lose their "Add New" too:
 * an entry made there has no key the site reads (page-guard.ts).
 *
 * Everything is found by link address, never by wording, so it works in the dashboard's every language.
 * It also shows the forms' "日本語 / English" labels in the dashboard's language (dashboard-language.ts), and
 * in a calendar change's editor hides the fields the chosen kind does not use (change-fields.ts).
 * It leans on EmDash's markup, which is not a public interface: check it after an EmDash update. The rule
 * itself does not depend on it (see page-guard.ts).
 */
import { fieldsByKind, hiddenChangeFields, isChangeEditor } from "./change-fields";
import { followDashboardLanguage } from "./dashboard-language";
import { editedForm, entryToOpen, isNewEntryLink, listedForm, type PageEntry } from "./page-guard";

const remembered = "vl-page-form-locale";
const hide = "data-vl-hidden";

const rememberedLocale = () => {
	try {
		return sessionStorage.getItem(remembered) ?? undefined;
	} catch {
		return undefined;
	}
};
const remember = (locale: string) => {
	try {
		sessionStorage.setItem(remembered, locale);
	} catch {
		// Without storage, the forms open in Japanese.
	}
};

/** Forms found to have no entry: their list stays, with its "Add New". */
const empty = new Set<string>();

async function entriesOf(collection: string): Promise<PageEntry[]> {
	const response = await fetch(`/_emdash/api/content/${collection}?limit=50`, { headers: { Accept: "application/json" } });
	if (!response.ok) throw new Error(`${response.status}`);
	const body = (await response.json()) as { data?: { items?: PageEntry[] } };
	return body.data?.items ?? [];
}

let opening: string | undefined;

/** On a page form's list: open its entry instead, in the address bar's language or the remembered one. */
async function openEntry() {
	const path = location.pathname;
	const collection = listedForm(path);
	if (!collection || empty.has(collection) || opening === path) return;
	opening = path;
	document.documentElement.setAttribute("data-vl-opening", "");
	try {
		const locale = new URLSearchParams(location.search).get("locale") ?? rememberedLocale();
		const entry = entryToOpen(await entriesOf(collection), locale);
		if (!entry) empty.add(collection);
		// The editor may have gone elsewhere while the entries were read.
		else if (location.pathname === path) {
			const target = `/_emdash/admin/content/${collection}/${encodeURIComponent(entry.id)}?locale=${encodeURIComponent(entry.locale ?? "ja")}`;
			// EmDash's router watches `replaceState` and draws the editor; the list leaves the history.
			history.replaceState(history.state, "", target);
		}
	} catch {
		// The list stays, as EmDash draws it.
	} finally {
		opening = undefined;
		document.documentElement.removeAttribute("data-vl-opening");
	}
}

/** Hides "Add New" and, in an editor's bar, the way back to the list. */
function hideListLinks() {
	for (const link of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
		const path = new URL(link.href, location.href).pathname;
		const listed = listedForm(path);
		const isNew = isNewEntryLink(path) && !empty.has(path.split("/")[4] ?? "");
		const backToList = listed !== undefined && link.closest("[data-emdash-editor-bar]") !== null;
		if ((isNew || backToList) && !link.hasAttribute(hide)) {
			link.setAttribute(hide, "");
			// The "/" between the form's name and the entry's title.
			const next = link.nextElementSibling;
			if (backToList && next?.tagName === "SPAN" && next.textContent?.trim() === "/") next.setAttribute(hide, "");
		}
	}
}

/**
 * In a calendar change's editor, hides the rows of the fields the chosen kind does not use. The kind is read
 * from the wording of the "What changes" box (`#field-change`, a select that keeps no value in the page);
 * each field's row is the `fieldset` around its input (`#field-<slug>`).
 */
function showChangeFields() {
	if (!isChangeEditor(location.pathname)) return;
	const hidden = hiddenChangeFields(document.getElementById("field-change")?.textContent);
	for (const field of Object.keys(fieldsByKind)) {
		const row = document.getElementById(`field-${field}`)?.closest("fieldset");
		if (row && hidden.includes(field) !== row.hasAttribute(hide)) row.toggleAttribute(hide, hidden.includes(field));
	}
}

let lastPath = "";

function onChange() {
	const here = location.pathname + location.search;
	if (here !== lastPath) {
		lastPath = here;
		const edited = editedForm(location.pathname, location.search);
		if (edited) remember(edited.locale);
		void openEntry();
	}
	hideListLinks();
	showChangeFields();
}

if (typeof document !== "undefined") {
	const style = document.createElement("style");
	style.textContent = `[${hide}] { display: none !important; } [data-vl-opening] main { visibility: hidden; }`;
	document.head.appendChild(style);
	followDashboardLanguage();
	onChange();
	// The dashboard is one page: its router changes the address and redraws, and each redraw is seen here,
	// once per frame however many changes it made.
	let queued = false;
	const queue = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(() => {
			queued = false;
			onChange();
		});
	};
	new MutationObserver(queue).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
	addEventListener("popstate", queue);
}

/**
 * Field widgets, named `page-forms:<name>` in a field's `widget` (scripts/seed-content.ts).
 * - `hidden` draws nothing: for a value the code keeps and editors have no reason to see, such as the
 *   key a photo, a price or a contact detail is picked by. It is still saved, and the API and agents read it.
 */
export const fields = {
	hidden: () => null,
};
