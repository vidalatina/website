/**
 * Edit mode: which entry and field each text on the page comes from.
 *
 * A page puts EmDash's own edit attribute on the element that shows a text, with `editOf()` (content/sync.ts),
 * as `{...entry.edit.field}` does on a page that renders an entry itself. The texts reach the page from the
 * data modules, not from entries, so the field is found from the text's object: a page's text and a detail by
 * where they live in the modules (`leafAt()`), and a text written anew with the drafts (a row of a list, a
 * price's name or note, a question, a month's calendar, an event's text) by the object written, noted here.
 *
 * Apart from sync.ts, which reads the database, so the tests can run it in a browser.
 */
import { leafAt, registry, type Tracker } from "@/content/registry";
import { byKey, eachEntry, oneRowEach, type TranslatedRow } from "@/content/translated";
import type { EditAttrs, L10n, Lang, VLEvent } from "@/data/types";
import { textOf } from "@/lib/format";

/** The entry and the field a text is saved in. */
export interface EditTarget {
	id: string;
	field: string;
}
export type EditTargets = Partial<Record<Lang, EditTarget>>;
interface Found {
	collection: string;
	targets: EditTargets;
}

export interface Edits {
	/** Notes that `text`, written into the content, is the field of these entries. */
	add: (collection: string, targets: EditTargets, text: L10n) => void;
	/** What `applyContent()` calls for the rows of the lists and the prices' names and notes. */
	tracker: Tracker;
	/** The entries and field of a text, by its object, or by the object it is kept in and its name. */
	targetOf: (holder: object, key?: string) => Found | undefined;
}

const formOf = new Map(registry.forms.flatMap((form) => form.fields.map((leaf) => [leaf.key, form] as const)));

/** Where the texts come from, given the rows of the lists that were read with the drafts. */
export function createEdits(lists: Record<string, TranslatedRow[]>): Edits {
	// A text written into the content with the drafts is a new object, so it names its entry by itself.
	const written = new WeakMap<object, Found>();
	const add: Edits["add"] = (collection, targets, text) => void written.set(text, { collection, targets });
	const prices = byKey(lists.prices ?? []);
	const detailIds = new Map(
		oneRowEach(lists.details ?? []).flatMap((row) => (typeof row.id === "string" && textOf(row.key) ? [[textOf(row.key), row.id] as const] : [])),
	);
	/** A page's form has one entry per language, and a text is the same field in both. */
	const inForm = (key: string, field: string): Found | undefined => {
		const form = formOf.get(key);
		if (!form) return undefined;
		const targets: EditTargets = {};
		for (const row of lists[form.collection] ?? []) {
			if ((row.locale === "ja" || row.locale === "en") && typeof row.id === "string") targets[row.locale] = { id: row.id, field };
		}
		return { collection: form.collection, targets };
	};
	return {
		add,
		tracker: (ref, text) => {
			if (ref.kind === "list") {
				const found = inForm(ref.leaf.key, ref.leaf.field);
				if (found) written.set(text, found);
			} else add("prices", eachEntry(prices.get(ref.leaf.key) ?? {}, ref.part), text);
		},
		targetOf: (holder, key) => {
			if (key === undefined && written.has(holder)) return written.get(holder);
			const leaf = leafAt(holder, key);
			if (!leaf) return undefined;
			if ("field" in leaf) return inForm(leaf.key, leaf.field);
			// A detail is one entry, shown in both languages.
			const id = detailIds.get(leaf.key);
			return { collection: "details", targets: id ? { ja: { id, field: "value" }, en: { id, field: "value" } } : {} };
		},
	};
}

/** The entry and field a text is saved in, in the language of the page; nothing for a text from elsewhere. */
export function targetIn(edits: Edits, lang: Lang, text: object, name?: string): (EditTarget & { collection: string }) | undefined {
	const found = edits.targetOf(text, name);
	const target = found?.targets[lang];
	return found && target ? { collection: found.collection, ...target } : undefined;
}

const isText = (value: object): value is L10n =>
	typeof (value as L10n).ja === "string" && typeof (value as L10n).en === "string" && Object.keys(value).length === 2;

/**
 * A copy of `value` in which every text (`{ ja, en }`) that `attrsOf` gives an attribute carries it as `edit`.
 * Only plain objects and arrays are copied; `value` itself is left as it is.
 */
export function withEdits<T>(value: T, attrsOf: (text: L10n) => EditAttrs): T {
	const walk = (item: unknown): unknown => {
		if (Array.isArray(item)) return item.map(walk);
		if (!item || typeof item !== "object" || Object.getPrototypeOf(item) !== Object.prototype) return item;
		const copy = Object.fromEntries(Object.entries(item).map(([key, inner]) => [key, walk(inner)]));
		if (!isText(item)) return copy;
		const attrs = attrsOf(item);
		return attrs["data-emdash-ref"] ? { ...copy, edit: attrs } : copy;
	};
	return walk(value) as T;
}

/** The texts of an event that can be typed over on the page. An event has one entry per language. */
export const eventFields = ["title", "summary", "performer", "organizer", "bring"] as const;

/**
 * Each event's entry id in one language, by slug: that language's own entries only. A page in a language the
 * event is not written in shows the other language's words, and offers them to no one to type over: they
 * would be saved into the other language's entry.
 */
export function ownEntryIds(rows: TranslatedRow[], lang: Lang): Record<string, string> {
	const ids: Record<string, string> = {};
	for (const row of rows) if (row.locale === lang && typeof row.slug === "string" && row.slug && typeof row.id === "string") ids[row.slug] = row.id;
	return ids;
}

/**
 * Notes the entries the texts of these events come from, given each language's own entry ids by slug
 * (`ownEntryIds()`). An event's two entries may have different slugs: the event names the other in `aliases`.
 */
export function addEvents(edits: Edits, events: VLEvent[], idsJa: Record<string, string>, idsEn: Record<string, string>) {
	for (const event of events) {
		const slugs = [event.slug, ...(event.aliases ?? [])];
		const ja = slugs.map((slug) => idsJa[slug]).find(Boolean);
		const en = slugs.map((slug) => idsEn[slug]).find(Boolean);
		for (const field of eventFields) {
			const value = event[field];
			if (value) edits.add("events", { ...(ja ? { ja: { id: ja, field } } : {}), ...(en ? { en: { id: en, field } } : {}) }, value);
		}
	}
}
